/* Fixes broken relative asset paths on programmatic SEO sub-pages.
   Scans every depth-2 page under crypto-converter/ and unit-converter/,
   resolves each relative href/src, and repairs known-bad patterns.
   Run: node _fix_subpage_paths.js */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const SECTIONS = ['crypto-converter', 'unit-converter'];
const ATTR_RE = /(href|src)=["']([^"']+)["']/g;
const SKIP = /^(https?:|\/\/|#|mailto:|data:|tel:)/i;

let pagesScanned = 0, filesFixed = 0;
const unresolved = [];

for (const section of SECTIONS) {
  const secDir = path.join(ROOT, section);
  if (!fs.existsSync(secDir)) continue;
  for (const d of fs.readdirSync(secDir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const pageDir = path.join(secDir, d.name);
    const htmlPath = path.join(pageDir, 'index.html');
    if (!fs.existsSync(htmlPath)) continue;
    pagesScanned++;

    let html = fs.readFileSync(htmlPath, 'utf8');
    let changed = false;

    html = html.replace(ATTR_RE, (m, attr, url) => {
      if (SKIP.test(url)) return m;
      const clean = url.split(/[?#]/)[0];
      if (!clean) return m;
      const abs = path.resolve(pageDir, clean);
      if (fs.existsSync(abs)) return m;

      /* ---- repair attempts ---- */
      const fixes = [];
      // bare 'styles.css' / 'script.js' on a depth-2 page -> parent section folder
      if (clean === 'styles.css' || clean === 'script.js') fixes.push('../' + clean);
      // single-level '../x' that misses -> try '../../x' (root)
      if (clean.startsWith('../') && !clean.startsWith('../../')) fixes.push('.' + clean);
      // depth-1 style paths that should reach root
      for (const cand of fixes) {
        const candAbs = path.resolve(pageDir, cand);
        if (fs.existsSync(candAbs)) {
          changed = true;
          filesFixed++;
          console.log(`FIX  ${section}/${d.name}/index.html  ${attr}="${url}" -> "${cand}"`);
          return `${attr}="${cand}"`;
        }
      }
      unresolved.push(`${section}/${d.name}/index.html  ${attr}="${url}"`);
      return m;
    });

    if (changed) fs.writeFileSync(htmlPath, html, 'utf8');
  }
}

console.log(`\nScanned ${pagesScanned} sub-pages.`);
if (unresolved.length) {
  console.log('UNRESOLVED refs:');
  unresolved.forEach((u) => console.log('  ' + u));
} else {
  console.log('All relative href/src refs resolve to existing files.');
}
