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

let cssAdded = 0, absFixed = 0;
const problems = [];

for (const f of htmlFiles) {
  const dir = path.dirname(f);
  const dirUrl = '/' + path.relative(ROOT, dir).replace(/\\/g, '/') + '/';
  const pageUrl = dirUrl + path.basename(f);
  let h = fs.readFileSync(f, 'utf8');
  const orig = h;

  // 1. ensure local styles.css is linked (absolute path), before theme/other css
  const cssFile = path.join(dir, 'styles.css');
  const cssUrl = dirUrl + 'styles.css';
  const hasCssLink = new RegExp('href=["\']' + cssUrl.replace(/\//g, '\\/') + '["\']').test(h)
    || [...h.matchAll(/<link[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi)]
        .some(m => {
          const href = m[1];
          if (/^https?:/.test(href)) return false;
          const abs = href.startsWith('/') ? href : path.posix.normalize(path.posix.join(dirUrl, href));
          return abs === cssUrl;
        });
  if (fs.existsSync(cssFile) && !hasCssLink) {
    const tag = `    <link rel="stylesheet" href="${cssUrl}">\n`;
    if (h.includes('/winarty-theme.css')) h = h.replace(/(\s*<link rel="stylesheet" href="\/winarty-theme\.css">)/, tag + '$1');
    else if (h.includes('</head>')) h = h.replace('</head>', tag + '  </head>');
    else problems.push(pageUrl + ' (no head)');
    cssAdded++;
  }

  // 2. absolutize local stylesheet links
  h = h.replace(/(<link[^>]*rel=["']stylesheet["'][^>]*href=["'])([^"']+)(["'][^>]*>)/gi, (m, pre, href, post) => {
    if (/^(https?:|data:|\/)/.test(href)) return m;
    absFixed++;
    const abs = path.posix.normalize(path.posix.join(dirUrl, href));
    return pre + abs + post;
  });

  // 3. absolutize local script src
  h = h.replace(/(<script[^>]*src=["'])([^"']+)(["'][^>]*>)/gi, (m, pre, src, post) => {
    if (/^(https?:|data:|\/)/.test(src)) return m;
    absFixed++;
    const abs = path.posix.normalize(path.posix.join(dirUrl, src));
    return pre + abs + post;
  });

  // 4. absolutize local favicon/manifest links (non-stylesheet)
  h = h.replace(/(<link[^>]*href=["'])([^"']+)(["'][^>]*>)/gi, (m, pre, href, post) => {
    if (/^(https?:|data:|\/|#)/.test(href)) return m;
    if (/stylesheet/.test(m)) return m; // already handled
    absFixed++;
    const abs = path.posix.normalize(path.posix.join(dirUrl, href));
    return pre + abs + post;
  });

  if (h !== orig) fs.writeFileSync(f, h);
}

console.log(`html files scanned: ${htmlFiles.length}`);
console.log(`styles.css links added: ${cssAdded}`);
console.log(`local paths absolutized: ${absFixed}`);
if (problems.length) console.log('PROBLEMS:\n' + problems.join('\n'));
