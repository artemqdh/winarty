/* Pre-deploy audit: DOM/JS alignment, CDN libs, local paths */
const fs = require('fs');
const path = require('path');

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name === 'index.html') out.push(p);
  }
  return out;
}

const LIBS = [
  ['pdf-lib', /PDFLib|pdf-lib/, /pdf-lib/],
  ['pdf.js', /pdfjsLib|getDocument/, /pdf\.min\.js|pdf\.js/],
  ['tesseract', /\bTesseract\b/, /tesseract/i],
  ['cropper', /\bCropper\b|cropper\.min/, /cropper/i],
  ['jszip', /\bJSZip\b/, /jszip/i],
  ['crypto-js', /CryptoJS/, /crypto-js/i],
  ['qrcode', /\bQRCode\b/, /qrcode/i],
  ['confetti', /confetti/i, /confetti/i],
];

const issues = [];
const pages = walk('.');

for (const htmlPath of pages) {
  const dir = path.dirname(htmlPath);
  const html = fs.readFileSync(htmlPath, 'utf8');
  const jsPath = path.join(dir, 'script.js');
  const hasJs = fs.existsSync(jsPath);
  const js = hasJs ? fs.readFileSync(jsPath, 'utf8') : '';

  /* ---- 1. ID/class alignment ---- */
  if (hasJs) {
    const ids = new Set();
    const classes = new Set();
    const grab = (re, set) => { let m; while ((m = re.exec(js))) set.add(m[1]); };
    grab(/getElementById\(\s*['"`]([\w-]+)['"`]/g, ids);
    grab(/querySelector(?:All)?\(\s*['"`]#([\w-]+)['"`]/g, ids);
    grab(/\$\(\s*['"`]([\w-]+)['"`]\s*\)/g, ids); // $('id') helper
    grab(/querySelector(?:All)?\(\s*['"`]\.([\w-]+)['"`]/g, classes);

    // does $ mean getElementById in this file?
    const dollarIsId = /\$\s*=\s*\(?\s*\w+\s*\)?\s*=>?\s*document\.getElementById|function \$\([^)]*\)\s*{[^}]*getElementById/.test(js)
      || /const \$ = \(id\) => document\.getElementById/.test(js);

    const usedIds = new Set([...ids]);
    // remove ids only captured via $ if $ isn't getElementById
    if (!dollarIsId) {
      // can't distinguish; check both anyway below
    }

    for (const id of usedIds) {
      if (id === 'status' || true) {
        const exists = new RegExp(`id=["']${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(html)
          || new RegExp(`createElement|innerHTML[\\s\\S]{0,200}${id}`).test(js); // dynamically created?
        if (!exists) {
          // check if created dynamically in JS
          const dyn = new RegExp(`id\\s*=\\s*['"\`]${id}['"\`]|id=["']${id}["']`, 'g').test(js)
            || js.includes(`'${id}'`) && /innerHTML|insertAdjacentHTML|createElement/.test(js);
          if (!dyn) issues.push({ file: htmlPath, type: 'missing-id', detail: `JS references #${id} but no id="${id}" in HTML` });
        }
      }
    }
    for (const cls of classes) {
      const re = new RegExp(`class=["'][^"']*\\b${cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
      if (!re.test(html)) issues.push({ file: htmlPath, type: 'missing-class', detail: `JS queries .${cls} but class not in HTML` });
    }
  }

  /* ---- 2. CDN libraries ---- */
  for (const [name, useRe, cdnRe] of LIBS) {
    if (useRe.test(js)) {
      const srcs = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(m => m[1]);
      if (!srcs.some(s => cdnRe.test(s))) {
        issues.push({ file: htmlPath, type: 'missing-lib', detail: `script.js uses ${name} but no matching <script src> in HTML` });
      }
    }
  }

  /* ---- 3. Local paths ---- */
  const refRe = /(?:href|src)=["']([^"']+)["']/g;
  let m;
  while ((m = refRe.exec(html))) {
    const u = m[1];
    if (/^(https?:|\/\/|#|data:|mailto:|tel:)/.test(u)) continue;
    const c = u.split(/[?#]/)[0];
    if (!c) continue;
    if (!fs.existsSync(path.resolve(dir, c))) {
      issues.push({ file: htmlPath, type: 'broken-path', detail: `unresolved ${u}` });
    }
  }
}

console.log('Pages scanned:', pages.length);
console.log('Issues:', issues.length);
for (const i of issues) console.log(`[${i.type}] ${i.file}\n    ${i.detail}`);
fs.writeFileSync('_audit_report.json', JSON.stringify(issues, null, 2));
