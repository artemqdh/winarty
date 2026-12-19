const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const GA = 'G-DYTTBC0GEW';

const pages = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === 'index.html') pages.push(p);
  }
}
walk(ROOT);

const dirs = new Set(['/']);
(function collect(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { dirs.add('/' + path.relative(ROOT, p).replace(/\\/g, '/') + '/'); collect(p); }
  }
})(ROOT);

const issues = [];
const pageHtml = {};
for (const f of pages) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const dir = path.posix.dirname(rel);
  const url = dir === '.' ? '/' : '/' + dir + '/';
  pageHtml[url] = fs.readFileSync(f, 'utf8');
}
const idsOf = u => new Set([...(pageHtml[u] || '').matchAll(/id=["']([^"']+)["']/g)].map(m => m[1]));

for (const f of pages) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const dir = path.posix.dirname(rel);
  const url = dir === '.' ? '/' : '/' + dir + '/';
  const html = fs.readFileSync(f, 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const label = url;

  const title = /<title>([^<]*)<\/title>/i.exec(html);
  if (!title || !title[1].trim()) issues.push(`${label}: missing <title>`);

  if (!/<meta\s+name=["']description["']\s+content=["'][^"']+["']/i.test(head))
    issues.push(`${label}: missing meta description`);

  if (!/<h1[\s>]/i.test(html)) issues.push(`${label}: missing <h1>`);

  const canon = /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i.exec(head);
  const expected = 'https://winarty.com' + url;
  if (!canon) issues.push(`${label}: missing canonical`);
  else if (canon[1].replace(/\/$/, '') !== expected.replace(/\/$/, ''))
    issues.push(`${label}: canonical mismatch -> ${canon[1]} (expected ${expected})`);

  if (!html.includes(GA)) issues.push(`${label}: missing GA4 tag ${GA}`);

  // internal links
  const hrefs = [...html.matchAll(/<a\s+[^>]*href=["']([^"']+)["']/gi)].map(m => m[1]);
  for (const h of hrefs) {
    if (/^(https?:|mailto:|tel:|#|javascript:|data:)/i.test(h)) continue;
    if (h.startsWith('//')) continue;
    const clean = h.split('#')[0].split('?')[0];
    if (!clean) continue;
    let target;
    if (clean.startsWith('/')) target = clean;
    else {
      // resolve relative to page dir
      const base = url === '/' ? '/' : url.slice(0, -1);
      target = path.posix.normalize(path.posix.join(base, clean));
      if (!target.startsWith('/')) target = '/' + target;
    }
    if (target.endsWith('/')) {
      if (!dirs.has(target)) issues.push(`${label}: broken internal link -> ${h}`);
    } else {
      // file link: check parent dir exists and file exists
      let fdir = path.posix.dirname(target);
      if (!fdir.endsWith('/')) fdir += '/';
      const fname = path.posix.basename(target);
      if (!dirs.has(fdir) || !fs.existsSync(path.join(ROOT, fdir, fname)))
        issues.push(`${label}: broken internal link -> ${h}`);
    }
    // fragment check (only for links that resolve to an index page)
    const frag = h.includes('#') ? h.split('#')[1] : null;
    if (frag && target.endsWith('/')) {
      const ids = idsOf(target);
      if (ids.size && !ids.has(frag)) issues.push(`${label}: dead anchor -> ${h}`);
    }
  }
}

console.log(`Audited ${pages.length} pages\n`);
if (!issues.length) console.log('NO ISSUES FOUND');
else {
  console.log(`${issues.length} issue(s):`);
  issues.forEach(i => console.log(' - ' + i));
}
