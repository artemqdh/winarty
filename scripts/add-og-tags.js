#!/usr/bin/env node
/*
 * One-off: add canonical Open Graph + Twitter card tags to every indexable page.
 * Inserts the tag set right after the meta description tag. Idempotent:
 * managed og:* properties and all twitter:* tags are stripped, then the
 * canonical block is re-inserted, so a second run produces no diff.
 *
 * Usage: node scripts/add-og-tags.js [--dry]
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DRY = process.argv.includes('--dry');
const IMG = 'https://winarty.com/og/default.png';
const IMG_ALT = 'Winarty: free online tools that just work';
const MANAGED = new Set([
  'og:type', 'og:site_name', 'og:title', 'og:description', 'og:url',
  'og:image', 'og:image:width', 'og:image:height', 'og:image:alt'
]);

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}
function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}
function attr(tag, name) {
  const m = tag.match(new RegExp(name + '="([^"]*)"', 'i'));
  return m ? decodeEntities(m[1]) : null;
}
function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== '.git' && e.name !== 'node_modules' && e.name !== 'scripts' && e.name !== 'vendor' && e.name !== 'fonts') walk(p, out);
    } else if (e.name === 'index.html' || e.name === '404.html') out.push(p);
  }
  return out;
}
function pageType(rel) {
  const parts = rel.split(path.sep).filter(Boolean);
  if (parts[0] === 'blog' && parts.length > 2) return 'blog-post';
  if (parts[0] === 'blog') return 'blog';
  return parts.length > 1 ? parts[0] : 'root';
}
function ogType(rel) {
  const parts = rel.split(path.sep).filter(Boolean);
  return parts[0] === 'blog' && parts.length > 2 ? 'article' : 'website';
}

const files = walk(ROOT, []);
const counts = {};
const skipped = {};
const changed = [];
const samples = [];

for (const file of files) {
  const rel = path.relative(ROOT, file);
  if (path.basename(file) === '404.html') { skipped['404.html'] = (skipped['404.html'] || 0) + 1; continue; }
  let html = fs.readFileSync(file, 'utf8');

  const titleM = html.match(/<title>([\s\S]*?)<\/title>/i);
  const descM = html.match(/<meta\b[^>]*\bname="description"[^>]*>/i);
  const canonM = html.match(/<link\b[^>]*\brel="canonical"[^>]*>/i);
  const noindex = /<meta\b[^>]*\bname="robots"[^>]*noindex/i.test(html);

  const title = titleM ? decodeEntities(titleM[1].trim()) : null;
  const desc = descM ? attr(descM[0], 'content') : null;
  const canon = canonM ? attr(canonM[0], 'href') : null;
  const type = pageType(rel);

  if (noindex || !title || !desc || !canon) {
    const why = noindex ? 'noindex' : (!title ? 'no title' : !desc ? 'no description' : 'no canonical');
    skipped[why] = (skipped[why] || 0) + 1;
    continue;
  }

  const orig = html;
  // Strip managed og:* properties and all twitter:* tags, whole lines only
  // (twitter:card is re-added below; non-managed og:* props are kept).
  html = html.replace(/^[ \t]*<meta\b[^>]*>[ \t]*(?:\r?\n|$)/gm, (m) => {
    const prop = (m.match(/property="([^"]*)"/i) || [])[1] || '';
    const name = (m.match(/name="([^"]*)"/i) || [])[1] || '';
    if ((prop && MANAGED.has(prop)) || (name && name.indexOf('twitter:') === 0)) return '';
    return m;
  });

  const vals = {
    'og:type': ogType(rel),
    'og:site_name': 'Winarty',
    'og:title': title,
    'og:description': desc,
    'og:url': canon,
    'og:image': IMG,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': IMG_ALT
  };
  const block = Object.keys(vals).map(k =>
    `  <meta property="${k}" content="${escapeAttr(vals[k])}" />`
  ).join('\n') + '\n  <meta name="twitter:card" content="summary_large_image" />';

  const descTag = html.match(/<meta\b[^>]*\bname="description"[^>]*>/i);
  if (!descTag) { skipped['desc tag lost'] = (skipped['desc tag lost'] || 0) + 1; continue; }
  const idx = html.indexOf(descTag[0]) + descTag[0].length;
  const next = html.slice(0, idx) + '\n' + block + html.slice(idx);

  if (next === orig) { counts[type + ' (unchanged)'] = (counts[type + ' (unchanged)'] || 0) + 1; continue; }

  counts[type] = (counts[type] || 0) + 1;
  if (samples.length < 3) {
    const headEnd = html.indexOf('</head>');
    samples.push({ rel, before: orig.slice(Math.max(0, idx - 200), Math.min(headEnd, idx + 400)), after: next.slice(Math.max(0, idx - 200), Math.min(headEnd, idx + 700)) });
  }
  if (!DRY) fs.writeFileSync(file, next);
  changed.push(rel);
}

console.log((DRY ? 'DRY RUN — ' : '') + 'pages scanned: ' + files.length);
console.log('counts:', JSON.stringify(counts, null, 1));
console.log('skipped:', JSON.stringify(skipped, null, 1));
console.log('changed:', changed.length);
samples.forEach((s, i) => {
  console.log('\n=== SAMPLE ' + (i + 1) + ': ' + s.rel + ' ===');
  console.log('--- BEFORE ---\n' + s.before);
  console.log('--- AFTER ---\n' + s.after);
});
