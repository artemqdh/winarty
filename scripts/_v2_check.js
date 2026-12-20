/* v2 rollout content check: for each changed file, the page must be identical
   to /tmp/before-v2/<rel> outside: <html> tag, allowed head additions,
   <header>...</header> region, ghm-* inline script, and <footer>...</footer>.
   Usage: node scripts/_v2_check.js <filelist.txt> [more lists...] */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SNAP = '/tmp/before-v2';

const files = process.argv.slice(2).flatMap(f =>
  fs.readFileSync(f, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean));

function normalize(h) {
  return h
    .replace(/\r\n/g, '\n')
    // allowed head additions (whole lines incl. indent)
    .replace(/[ \t]*<script src="[^"]*theme-init\.js"><\/script>\n?/g, '')
    .replace(/[ \t]*<meta name="theme-color"[^>]*data-v2="[^"]*"[^>]*>\n?/g, '')
    .replace(/[ \t]*<link rel="stylesheet" href="[^"]*theme-v2\.css">\n?/g, '')
    .replace(/[ \t]*<link rel="preload" as="font"[^>]*>\n?/g, '')
    .replace(/[ \t]*<script src="[^"]*theme\.js" defer><\/script>\n?/g, '')
    // html tag -> canonical
    .replace(/<html[^>]*>/, '<html>')
    // header/footer regions (position may move; content is allowed to differ)
    .replace(/<header[\s\S]*?<\/header>/g, '')
    .replace(/<nav class="top-nav"[\s\S]*?<\/nav>/g, '')
    .replace(/<footer[\s\S]*?<\/footer>/g, '')
    // ghm/topnav inline scripts (old header behaviour) — removed with the header
    .replace(/<script>\s*\(function\(\)\{[\s\S]*?ghm-[\s\S]*?<\/script>/g, '')
    .replace(/<script>\s*document\.querySelectorAll\('#primary-menu[\s\S]*?<\/script>/g, '')
    .replace(/<script>\s*const navToggle = document\.querySelector\('\.nav-toggle'\)[\s\S]*?<\/script>/g, '')
    // header comment marker (moved with header)
    .replace(/<!--[ \t]*=====[ \t]*Header[ \t]*=====[ \t]*-->\n?/g, '')
    // collapse all blank/whitespace-only line runs and pre-tag indentation
    .replace(/\n(?:[ \t]*\n)+/g, '\n')
    .replace(/\n[ \t]+</g, '\n<');
}

let bad = 0, missing = 0, checked = 0;
for (const rel of files) {
  const oldP = path.join(SNAP, rel);
  const newP = path.join(ROOT, rel);
  if (!fs.existsSync(oldP)) { console.log('NO-SNAPSHOT', rel); missing++; continue; }
  if (!fs.existsSync(newP)) { console.log('NO-FILE', rel); missing++; continue; }
  const a = normalize(fs.readFileSync(oldP, 'utf8'));
  const b = normalize(fs.readFileSync(newP, 'utf8'));
  checked++;
  if (a !== b) {
    bad++;
    // locate first diff
    let i = 0; while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++;
    console.log('DIFF', rel, 'at char', i);
    console.log('  OLD:', JSON.stringify(a.slice(Math.max(0, i - 60), i + 80)));
    console.log('  NEW:', JSON.stringify(b.slice(Math.max(0, i - 60), i + 80)));
  }
}
console.log(`checked=${checked} diffs=${bad} missing=${missing}`);
