/* Bulk-updates every page with <header class="site-header"> to include the
   global Categories dropdown + mobile hamburger nav. Local only. */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const HUBS = [
  ['developer-tools', 'Developer Tools'],
  ['file-tools', 'File & PDF Tools'],
  ['crypto-tools', 'Crypto Tools'],
  ['text-tools', 'Text & Writing Tools'],
  ['calculators', 'Calculators'],
  ['design-tools', 'Design Tools'],
  ['productivity', 'Productivity'],
  ['games', 'Games']
];

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = walk(ROOT, []);
let updated = 0, skipped = 0, noBrand = [];
let uid = 0;

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes('<header class="site-header">')) { skipped++; continue; }

  const rel = path.relative(ROOT, file);
  const dir = path.dirname(rel).split(path.sep).join('/');
  const depth = dir === '.' ? 0 : dir.split('/').length;
  const prefix = depth === 0 ? './' : '../'.repeat(depth);

  const headerRe = /<header class="site-header">([\s\S]*?)<\/header>/;
  const m = html.match(headerRe);
  if (!m) { skipped++; continue; }
  const inner = m[1];

  const brandMatch = inner.match(/<a class="brand"[\s\S]*?<\/a>/);
  if (!brandMatch) { noBrand.push(rel); continue; }
  const brand = brandMatch[0].trim();

  const menuLinks = HUBS.map(([slug, label]) =>
    `            <a href="${prefix}${slug}/index.html">${label}</a>`
  ).join('\n');
  const mobileLinks = HUBS.map(([slug, label]) =>
    `        <a href="${prefix}${slug}/index.html">${label}</a>`
  ).join('\n');

  uid++;
  const mid = 'ghm-' + uid;
  const newHeader = `<header class="site-header">
      ${brand}
      <div class="gh-nav">
        <div class="gh-drop">
          <button type="button" class="gh-dropbtn" aria-haspopup="true" aria-expanded="false">Categories <span class="gh-caret">▾</span></button>
          <div class="gh-menu">
${menuLinks}
          </div>
        </div>
        <button type="button" class="gh-burger" aria-label="Toggle categories menu" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>
      <nav class="gh-mobile" id="${mid}" aria-label="Categories">
${mobileLinks}
      </nav>
    </header>
    <script>
(function(){
  var m=document.getElementById('${mid}');if(!m)return;
  var h=m.closest('.site-header');
  var b=h.querySelector('.gh-burger'),d=h.querySelector('.gh-dropbtn');
  if(b)b.addEventListener('click',function(){var o=m.classList.toggle('is-open');b.setAttribute('aria-expanded',String(o));});
  if(d)d.addEventListener('click',function(){var p=d.parentElement,o=p.classList.toggle('is-open');d.setAttribute('aria-expanded',String(o));});
  document.addEventListener('click',function(e){if(d&&!e.target.closest('.gh-drop'))d.parentElement.classList.remove('is-open');});
  m.addEventListener('click',function(e){if(e.target.closest('a')){m.classList.remove('is-open');if(b)b.setAttribute('aria-expanded','false');}});
})();
    </script>`;

  const newHtml = html.replace(headerRe, newHeader);
  if (newHtml !== html) {
    fs.writeFileSync(file, newHtml);
    updated++;
  }
}
console.log('updated:', updated, 'skipped:', skipped, 'noBrand:', noBrand.length);
if (noBrand.length) console.log(noBrand.slice(0, 20));
