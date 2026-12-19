const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const htmlFiles = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) htmlFiles.push(p);
  }
})(ROOT);

const rel = (fromDir, toAbs) => {
  // fromDir: '' or 'a/b' (path relative to root), toAbs: '/x/y.css'
  const from = fromDir ? fromDir.split('/') : [];
  const to = toAbs.split('/').filter(Boolean);
  let i = 0;
  while (i < from.length && i < to.length && from[i] === to[i]) i++;
  const ups = from.length - i;
  const parts = [...Array(ups).fill('..'), ...to.slice(i)];
  return parts.length ? parts.join('/') : './' + to.join('/');
};

let themeLinks = 0, localFixed = 0, missing = [];
for (const f of htmlFiles) {
  const dir = path.dirname(f);
  const dirRel = path.relative(ROOT, dir).replace(/\\/g, '/');
  const dirUrl = dirRel ? '/' + dirRel + '/' : '/';
  let h = fs.readFileSync(f, 'utf8');
  const orig = h;

  // 1. theme link -> relative path to root styles.css
  const themeRel = rel(dirRel, '/styles.css');
  h = h.replace(/href=["']\/winarty-theme\.css["']/g, () => { themeLinks++; return 'href="' + themeRel + '"'; });
  // also catch already-broken variants
  h = h.replace(/href=["']\/styles\.css["']/g, () => { themeLinks++; return 'href="' + themeRel + '"'; });

  // 2. every remaining absolute local path (href/src) -> relative if file exists
  h = h.replace(/((?:href|src)=["'])(\/[^"']+)(["'])/g, (m, pre, url, post) => {
    const fp = path.join(ROOT, url);
    if (!fs.existsSync(fp)) { missing.push(path.relative(ROOT, f) + ' -> ' + url); return m; }
    localFixed++;
    return pre + rel(dirRel, url) + post;
  });

  // 3. ensure local styles.css is linked relatively when the folder has one
  const localCss = path.join(dir, 'styles.css');
  if (fs.existsSync(localCss)) {
    const linked = /<link[^>]*rel=["']stylesheet["'][^>]*href=["']styles\.css["'][^>]*>/i.test(h)
      || /href=["']\.\/styles\.css["']/.test(h)
      || /href=["']styles\.css["']/.test(h);
    if (!linked) {
      const tag = '    <link rel="stylesheet" href="styles.css">\n';
      const ti = h.indexOf(themeRel);
      if (ti > -1) {
        // insert before the theme link line
        const lineStart = h.lastIndexOf('\n', ti) + 1;
        h = h.slice(0, lineStart) + tag + h.slice(lineStart);
      } else if (h.includes('</head>')) {
        h = h.replace('</head>', tag + '  </head>');
      }
    }
  }

  if (h !== orig) fs.writeFileSync(f, h);
}

console.log(`theme links rewritten: ${themeLinks}`);
console.log(`absolute paths relativized: ${localFixed}`);
if (missing.length) console.log('MISSING FILES:\n' + [...new Set(missing)].join('\n'));
