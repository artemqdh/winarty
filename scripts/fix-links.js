#!/usr/bin/env node
/* fix-links.js — clean internal <a href> values site-wide:
   - collapse "//" inside internal paths to "/" (never touches "//host" or "://")
   - "/path/index.html" -> "/path/", "/index.html" -> "/",
     "../x/index.html" -> "../x/", "./index.html" and "index.html" -> "./"
   - keeps any ?query or #fragment that follows
   - only touches <a ... href="..."> attributes; never script src, link href,
     img src, form action, meta content, JSON-LD, canonical or og:url.

   Usage: node scripts/fix-links.js --dry   report only
          node scripts/fix-links.js         apply (idempotent) */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const dry = process.argv.includes('--dry');

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!['.git', 'node_modules', 'scripts', 'fonts', 'og', 'vendor'].includes(e.name)) yield* walk(p);
    } else if (e.name.endsWith('.html')) yield p;
  }
}

const SKIP = /^(https?:|mailto:|tel:|data:|javascript:|ftp:|\\)/i;

function fixHref(u) {
  if (!u || SKIP.test(u) || u.startsWith('//')) return u;
  let suffix = '';
  const si = u.search(/[?#]/);
  let p = u;
  if (si !== -1) { suffix = u.slice(si); p = u.slice(0, si); }
  const before = p;
  p = p.replace(/\/{2,}/g, '/');
  if (/(^|\/)index\.html$/.test(p)) {
    p = p.replace(/index\.html$/, '');
    if (p === '' || p === '.') p = './';
    else if (!p.endsWith('/')) p += '/';
  }
  return p === before ? u : p + suffix;
}

const A_HREF = /(<a\b[^>]*?\bhref\s*=\s*)(["'])([\s\S]*?)\2/gi;

let filesChanged = 0, linksChanged = 0;
const perType = { 'double-slash': 0, 'index.html': 0 };
const samples = [];

for (const f of walk(ROOT)) {
  const src = fs.readFileSync(f, 'utf8');
  let fileLinks = 0;
  const out = src.replace(A_HREF, (whole, pre, q, u) => {
    const nu = fixHref(u);
    if (nu !== u) {
      fileLinks++;
      linksChanged++;
      const hadDbl = /(^|[^:])\/\//.test(u.split(/[?#]/)[0]);
      const hadIdx = /(^|\/)index\.html([?#]|$)/.test(u);
      if (hadDbl) perType['double-slash']++;
      if (hadIdx) perType['index.html']++;
      if (samples.length < 15) samples.push(path.relative(ROOT, f) + '  ' + u + '  ->  ' + nu);
    }
    return pre + q + nu + q;
  });
  if (out !== src) {
    filesChanged++;
    if (!dry) fs.writeFileSync(f, out);
    if (dry) console.log('would change:', path.relative(ROOT, f), '(' + fileLinks + ' links)');
  }
}

console.log('mode:', dry ? 'DRY' : 'APPLY');
console.log('files changed:', filesChanged);
console.log('links changed:', linksChanged, JSON.stringify(perType));
samples.forEach((s) => console.log('  ', s));
