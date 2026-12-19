/* Comprehensive Technical SEO audit — scans all .html files, reports issues. */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = walk(ROOT);
const issues = {
  noCanonical: [], wrongCanonical: [], noTitle: [], noDesc: [], noH1: [],
  dupTitles: {}, imgNoAlt: [], noSoftwareApp: [], noFaqWhereFaq: [],
  brokenLinks: [], multipleH1: [],
};
const titles = {};

for (const f of files) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  const html = fs.readFileSync(f, 'utf8');
  const dir = path.dirname(f);

  // canonical
  const canon = html.match(/<link[^>]+rel="canonical"[^>]*href="([^"]+)"/i)
    || html.match(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/i);
  const relDir = path.posix.dirname(rel);
  const baseName = path.posix.basename(rel);
  const expected = 'https://winarty.com/' + (relDir === '.' ? '' : relDir + '/') + (baseName === 'index.html' ? '' : baseName);
  if (!canon) issues.noCanonical.push(rel);
  else if (canon[1] !== expected) issues.wrongCanonical.push(`${rel} -> ${canon[1]} (expected ${expected})`);

  // title
  const t = html.match(/<title>([^<]*)<\/title>/i);
  if (!t || !t[1].trim()) issues.noTitle.push(rel);
  else {
    const tt = t[1].trim();
    (titles[tt] = titles[tt] || []).push(rel);
  }

  // meta description
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html) &&
      !/<meta[^>]+content="[^"]+"[^>]+name="description"/i.test(html)) issues.noDesc.push(rel);

  // h1 count
  const h1s = html.match(/<h1[\s>]/gi) || [];
  if (!h1s.length) issues.noH1.push(rel);
  if (h1s.length > 1) issues.multipleH1.push(`${rel} (${h1s.length})`);

  // img alt
  const imgRe = /<img\b[^>]*>/gi;
  let im;
  while ((im = imgRe.exec(html))) {
    if (!/\balt\s*=/i.test(im[0])) issues.imgNoAlt.push(`${rel}: ${im[0].slice(0, 90)}`);
  }

  // schemas
  const hasSA = html.includes('"@type":"SoftwareApplication"') || html.includes('"@type": "SoftwareApplication"');
  const hasFAQ = html.includes('"@type":"FAQPage"') || html.includes('"@type": "FAQPage"');
  const hasFaqSection = /<h[23][^>]*>[^<]*Frequently Asked/i.test(html) || /faq-card/i.test(html);
  if (!hasSA) issues.noSoftwareApp.push(rel);
  if (hasFaqSection && !hasFAQ) issues.noFaqWhereFaq.push(rel);

  // broken internal links
  const linkRe = /(?:href|src)="([^"]+)"/g;
  let lm;
  while ((lm = linkRe.exec(html))) {
    const u = lm[1];
    if (/^(https?:|\/\/|#|data:|mailto:|tel:|javascript:)/.test(u)) continue;
    const clean = u.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = path.resolve(dir, clean);
    if (!fs.existsSync(target)) issues.brokenLinks.push(`${rel} -> ${u}`);
  }
}

for (const [t, list] of Object.entries(titles)) {
  if (list.length > 1) issues.dupTitles[t] = list;
}

console.log(`Scanned ${files.length} HTML files\n`);
const report = (name, arr) => {
  console.log(`## ${name}: ${Array.isArray(arr) ? arr.length : Object.keys(arr).length}`);
  const items = Array.isArray(arr) ? arr : Object.entries(arr).map(([k, v]) => `${k} x${v.length}`);
  items.slice(0, 25).forEach((x) => console.log('  ' + x));
  if (items.length > 25) console.log(`  ... +${items.length - 25} more`);
  console.log('');
};
report('Missing canonical', issues.noCanonical);
report('Wrong canonical', issues.wrongCanonical);
report('Missing title', issues.noTitle);
report('Missing meta description', issues.noDesc);
report('Missing H1', issues.noH1);
report('Multiple H1s', issues.multipleH1);
report('Duplicate titles', issues.dupTitles);
report('Images missing alt', issues.imgNoAlt);
report('Missing SoftwareApplication schema', issues.noSoftwareApp);
report('FAQ section without FAQPage schema', issues.noFaqWhereFaq);
report('Broken internal links', issues.brokenLinks);
