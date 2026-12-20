/* v2 rollout codemod — bespoke top-nav pages (homepage + info/landing template).
   Usage: node scripts/_v2_apply_topnav.js <filelist.txt> [--dry]
   Always applies data-theme-lock="dark" (these pages have custom dark CSS).
   Replaces <nav class="top-nav"> + its script with the v2 header after <body>,
   adds the allowed head additions. Footer untouched.
*/
const fs = require('fs');
const path = require('path');

const listFile = process.argv[2];
const DRY = process.argv.includes('--dry');
if (!listFile) { console.error('usage: node scripts/_v2_apply_topnav.js <filelist.txt> [--dry]'); process.exit(1); }

const ROOT = path.resolve(__dirname, '..');
const files = fs.readFileSync(listFile, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);

const CATS = [
  ['developer-tools/index.html', 'Developer Tools'],
  ['file-tools/index.html', 'File &amp; PDF Tools'],
  ['crypto-tools/index.html', 'Crypto Tools'],
  ['text-tools/index.html', 'Text &amp; Writing Tools'],
  ['calculators/index.html', 'Calculators'],
  ['design-tools/index.html', 'Design Tools'],
  ['productivity/index.html', 'Productivity'],
  ['games/index.html', 'Games'],
];

function prefixFor(rel) {
  const depth = rel.split('/').length - 1;
  return depth === 0 ? './' : '../'.repeat(depth);
}

function v2Header(p, small) {
  const menu = CATS.map(([h, t]) => `            <a href="${p}${h}">${t}</a>`).join('\n');
  const mob = CATS.map(([h, t]) => `      <a href="${p}${h}">${t}</a>`).join('\n');
  return `  <!-- ===== Header ===== -->
  <header class="v2-header">
    <div class="v2-header-inner">
      <a class="v2-brand" href="${p}index.html">
        <span class="brand-mark" aria-hidden="true">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${small}</small>
        </span>
      </a>
      <div class="v2-nav">
        <div class="v2-drop">
          <button type="button" class="v2-dropbtn" aria-haspopup="true" aria-expanded="false">Categories <span class="v2-caret" aria-hidden="true">&#9662;</span></button>
          <div class="v2-menu">
${menu}
          </div>
        </div>
        <a class="v2-navlink" href="${p}blog/index.html">Blog</a>
        <button type="button" class="theme-toggle" aria-label="Switch to dark theme"></button>
        <button type="button" class="v2-menubtn" aria-expanded="false" aria-controls="v2-mobile">Menu</button>
      </div>
    </div>
    <nav class="v2-mobile" id="v2-mobile" aria-label="Categories">
      <span class="v2-mobile-label">Categories</span>
${mob}
      <a href="${p}blog/index.html">Blog</a>
    </nav>
  </header>`;
}

const report = { ok: [], skip: [], err: [] };
for (const rel of files) {
  const fp = path.join(ROOT, rel);
  let h;
  try { h = fs.readFileSync(fp, 'utf8'); } catch (e) { report.err.push(rel + ' READ ' + e.message); continue; }
  if (!h.includes('top-nav')) { report.skip.push(rel + ' (no top-nav)'); continue; }
  if (h.includes('v2-header')) { report.skip.push(rel + ' (already v2)'); continue; }
  if (!/<html lang="en">/.test(h)) { report.err.push(rel + ' unexpected <html> tag'); continue; }

  const p = prefixFor(rel);
  const ni = h.indexOf('<nav class="top-nav"');
  const ne = h.indexOf('</nav>', ni);
  if (ni < 0 || ne < 0) { report.err.push(rel + ' nav bounds'); continue; }
  const navSeg = h.slice(ni, ne);
  const sm = navSeg.match(/brand-subtitle">([^<]*)<\/span>/) || navSeg.match(/<small>([^<]*)<\/small>/);
  const small = sm ? sm[1].trim() : 'Winarty';

  // block: nav + following <script>...</script> (the gh-drop handler)
  let be = ne + 6;
  const sm2 = h.slice(be).match(/^(\s*<script>[\s\S]*?<\/script>)/);
  if (sm2 && /gh-drop|primary-menu/.test(sm2[1])) be += sm2[0].length;
  // swallow trailing whitespace/newline
  while (be < h.length && (h[be] === ' ' || h[be] === '\t')) be++;
  if (h[be] === '\r') be++;
  if (h[be] === '\n') be++;

  let out = h.slice(0, ni) + h.slice(be);
  const bodyM = out.match(/<body[^>]*>/);
  if (!bodyM) { report.err.push(rel + ' no <body>'); continue; }
  const bodyEnd = out.indexOf(bodyM[0]) + bodyM[0].length;
  out = out.slice(0, bodyEnd) + '\n\n' + v2Header(p, small) + '\n' + out.slice(bodyEnd);

  // drop the old nav-toggle script (dead chrome JS, like the ghm script)
  out = out.replace(/<script>\s*const navToggle = document\.querySelector\('\.nav-toggle'\)[\s\S]*?<\/script>/, '');

  out = out.replace('<html lang="en">', '<html lang="en" class="v2" data-theme-lock="dark">');
  out = out.replace('<head>', `<head>\n  <script src="${p}theme-init.js"></script>`);

  const metas = `  <meta name="theme-color" media="(prefers-color-scheme: light)" content="#0b1220" data-v2="light" />\n  <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#070c17" data-v2="dark" />`;
  const dm = out.match(/<meta name="description"[^>]*\/>/);
  let metasDone = false;
  if (dm) {
    const i = out.indexOf(dm[0]) + dm[0].length;
    out = out.slice(0, i) + '\n' + metas + out.slice(i);
    metasDone = true;
  }

  const tail = (metasDone ? '' : metas + '\n') + `    <link rel="stylesheet" href="${p}theme-v2.css">
    <link rel="preload" as="font" type="font/woff2" href="${p}fonts/inter-var-latin.woff2" crossorigin />
    <link rel="preload" as="font" type="font/woff2" href="${p}fonts/space-grotesk-var-latin.woff2" crossorigin />
    <script src="${p}theme.js" defer></script>
  </head>`;
  if (!out.includes('</head>')) { report.err.push(rel + ' no </head>'); continue; }
  out = out.replace('</head>', tail);

  if (!DRY) fs.writeFileSync(fp, out);
  report.ok.push(rel);
}
console.log('OK:', report.ok.length, 'SKIP:', report.skip.length, 'ERR:', report.err.length);
for (const s of report.skip) console.log('  skip', s);
for (const e of report.err) console.log('  ERR ', e);
if (DRY) console.log('(dry run — no files written)');
