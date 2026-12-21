/* One-off build: emits search-index.json at repo root for the homepage search.
   One entry per canonical tool page (depth-2 index.html under a category dir),
   names taken from each page's <h1>. Variant pages (depth 3+) and non-tool
   pages are excluded. Run: node scripts/build-search-index.js */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CATS = {
  'developer-tools': 'Developer Tools',
  'file-tools': 'File & PDF Tools',
  'crypto-tools': 'Crypto Tools',
  'text-tools': 'Text & Writing Tools',
  'calculators': 'Calculators',
  'design-tools': 'Design Tools',
  'productivity': 'Productivity',
  'games': 'Games'
};

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", nbsp: ' ' };
function decode(s) {
  return s.replace(/&(#?\w+);/g, (m, e) => ENT[e] !== undefined ? ENT[e] : String.fromCodePoint(e[0] === '#' ? +e.slice(1) : 0) || m);
}

const out = [];
for (const [dir, cat] of Object.entries(CATS)) {
  const base = path.join(ROOT, dir);
  if (!fs.existsSync(base)) continue;
  for (const sub of fs.readdirSync(base)) {
    const f = path.join(base, sub, 'index.html');
    if (!fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, 'utf8');
    const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    if (!m) { console.error('NO H1:', dir + '/' + sub); continue; }
    const name = decode(m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    out.push({ n: name, u: './' + dir + '/' + sub + '/index.html', c: cat });
  }
}

fs.writeFileSync(path.join(ROOT, 'search-index.json'), JSON.stringify(out));
console.log('entries:', out.length);
