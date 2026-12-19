/* Hub-and-Spoke restructure: move tool folders into category dirs and rewrite all internal paths.
 * Run from repo root: node _restructure.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const posix = path.posix;

/* ---------- 1. Move map: root tool dir -> category dir ---------- */
const MOVES = {
  'developer-tools': [
    'json-formatter','json-to-csv','regex-tester','sql-formatter','timestamp-converter',
    'cron-generator','base64-encoder','hash-generator','uuid-generator',
    'url-encoder-decoder','image-to-base64','password-generator',
  ],
  'file-tools': [
    'image-compressor','webp-converter','pdf-merger','pdf-to-image','pdf-to-word',
    'word-to-pdf','pdf-splitter','pdf-compressor','image-resizer','image-cropper',
    'image-to-text',
  ],
  'crypto-tools': [
    'crypto-converter','crypto-profit-calculator','crypto-dca-calculator','crypto-mining-calculator',
  ],
  'text-tools': [
    'word-counter','character-counter','text-reverser','nato-alphabet-translator',
    'text-cleaner','lorem-ipsum-generator','slug-generator','text-diff-checker',
    'remove-duplicate-lines','keyword-density-checker','case-converter','grammar-tester',
  ],
  'calculators': [
    'age-calculator','percentage-calculator','unit-converter','loan-calculator',
    'tip-calculator','discount-calculator','inflation-calculator','salary-calculator',
    'compound-interest-calculator',
  ],
  'design-tools': [
    'color-picker-converter','favicon-generator','image-color-extractor',
  ],
  'productivity': [
    'flowstate-pomodoro','habit-tracker','daily-planner','flashcard-maker',
    'decision-wheel','typing-speed-test',
  ],
  'games': [
    '2048-game','guess-in-5','guess-the-city','guess-the-country','real-or-ai',
    'reaction-time-test','math-blitz','celebrity-arena','cozy-farm-pet','pixelated-planet',
  ],
};

const CAT_NAMES = {
  'developer-tools': 'Developer Tools',
  'file-tools': 'File & PDF Tools',
  'crypto-tools': 'Crypto Tools',
  'text-tools': 'Text Tools',
  'calculators': 'Calculators',
  'design-tools': 'Design Tools',
  'productivity': 'Productivity',
  'games': 'Games',
};

/* prefix rules: [oldPrefix, newPrefix] — apply longest first */
const RULES = [];
for (const [cat, tools] of Object.entries(MOVES)) {
  for (const t of tools) RULES.push([t, `${cat}/${t}`]);
}
RULES.sort((a, b) => b[0].length - a[0].length);

function mapPath(sitePath) {
  // sitePath: posix path relative to root, no leading slash
  for (const [from, to] of RULES) {
    if (sitePath === from) return to;
    if (sitePath.startsWith(from + '/')) return to + sitePath.slice(from.length);
  }
  return sitePath;
}

function dirOf(sitePath) { return posix.dirname(sitePath) === '.' ? '' : posix.dirname(sitePath); }
function baseOf(sitePath) { return posix.basename(sitePath); }

/* ---------- 2. Scan all html files BEFORE moving ---------- */
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const htmlFiles = walk(ROOT);

/* ---------- 3. Rewrite links in each html file ---------- */
let filesChanged = 0, linksRewritten = 0, urlsRewritten = 0, crumbsAdded = 0;
const missingTargets = new Set();

const ATTR_RE = /(href|src)="([^"]*)"/g;
const ABS_URL_RE = /https?:\/\/winarty\.com(\/[^\s"'<>\\)]+)/g;

function resolveTarget(urlPath, fromDir) {
  // returns site path (posix, no leading slash) or null if external/skip
  if (!urlPath || /^(https?:|\/\/|mailto:|tel:|data:|javascript:|#|\?|&)/.test(urlPath)) return null;
  let p = urlPath;
  if (p.startsWith('/')) p = p.slice(1);
  else p = fromDir ? posix.join(fromDir, p) : p;
  // normalize .. and .
  const parts = [];
  for (const seg of p.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  return parts.join('/');
}

function relFrom(fromDir, toPath) {
  let rel = posix.relative(fromDir || '.', toPath);
  if (rel === '') rel = '.';
  return rel;
}

function looksLikeDir(sitePath) {
  return !/\.[a-zA-Z0-9]{1,5}$/.test(posix.basename(sitePath));
}

for (const file of htmlFiles) {
  const relFile = path.relative(ROOT, file).split(path.sep).join('/');
  const oldDir = dirOf(relFile);
  const newDir = dirOf(mapPath(relFile));
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  /* 3a. href/src attributes */
  content = content.replace(ATTR_RE, (m, attr, url) => {
    const hashIdx = url.search(/[#?]/);
    const suffix = hashIdx >= 0 ? url.slice(hashIdx) : '';
    const clean = hashIdx >= 0 ? url.slice(0, hashIdx) : url;
    if (!clean) return m;

    let target = resolveTarget(clean, oldDir);
    if (target === null) return m;
    if (looksLikeDir(target)) target = (target ? target + '/' : '') + 'index.html';
    const mapped = mapPath(target);

    // verify target exists (old location) to avoid mangling weird links
    const oldAbs = path.join(ROOT, target);
    const newAbs = path.join(ROOT, mapped);
    if (!fs.existsSync(oldAbs) && !fs.existsSync(newAbs)) {
      missingTargets.add(`${relFile} -> ${url}`);
      return m;
    }

    let rel = relFrom(newDir, mapped);
    if (rel === '.') rel = './' + baseOf(mapped);
    if (!rel.startsWith('.')) rel = './' + rel; // keep explicit relative form
    const out = rel + suffix;
    if (out !== url) { linksRewritten++; changed = true; }
    return `${attr}="${out}"`;
  });

  /* 3b. absolute winarty.com URLs (canonical, og, JSON-LD) */
  content = content.replace(ABS_URL_RE, (m, urlPath) => {
    const hashIdx = urlPath.search(/[#?]/);
    const suffix = hashIdx >= 0 ? urlPath.slice(hashIdx) : '';
    let p = urlPath.slice(0, hashIdx >= 0 ? hashIdx : undefined);
    if (p.endsWith('/')) p += 'index.html';
    const mapped = mapPath(p.replace(/^\//, ''));
    if (mapped !== p.replace(/^\//, '')) { urlsRewritten++; changed = true; }
    return `https://winarty.com/${mapped}${suffix}`;
  });

  /* 3c. breadcrumb: insert category link if missing */
  const newRelFile = mapPath(relFile);
  const crumbs = newRelFile.split('/');
  // depth-2 tool page: cat/tool/index.html ; depth-3: cat/tool/sub/index.html
  if (crumbs.length >= 3 && crumbs.length <= 4 && CAT_NAMES[crumbs[0]] && crumbs[crumbs.length - 1].endsWith('.html')) {
    const cat = crumbs[0];
    const catName = CAT_NAMES[cat];
    const bcRe = /(<nav class="breadcrumb"[^>]*>)([\s\S]*?)(<\/nav>)/;
    const bcMatch = content.match(bcRe);
    if (bcMatch && !bcMatch[2].includes(catName)) {
      const catHref = relFrom(newDir, `${cat}/index.html`);
      const insert = `<a href="${catHref}">${catName}</a>\n        <span class="sep">/</span>\n        `;
      let inner = bcMatch[2];
      if (inner.includes('<span class="current">')) {
        inner = inner.replace(/<span class="current">/, insert + '<span class="current">');
      } else {
        inner = inner.replace(/(<\/a>)(\s*<span class="sep">\s*\/\s*<\/span>\s*)(?![\s\S]*<\/a>)/, `$1\n        <span class="sep">/</span>\n        ${insert.trim()}\n        `);
      }
      content = content.replace(bcRe, `${bcMatch[1]}${inner}${bcMatch[3]}`);
      crumbsAdded++; changed = true;
    }
  }

  if (changed) { fs.writeFileSync(file, content, 'utf8'); filesChanged++; }
}

/* ---------- 4. sitemap.xml ---------- }
try {
  const smPath = path.join(ROOT, 'sitemap.xml');
  let sm = fs.readFileSync(smPath, 'utf8');
  sm = sm.replace(/<loc>https:\/\/winarty\.com(\/[^<]+)<\/loc>/g, (m, p) => {
    let pp = p;
    if (pp.endsWith('/')) pp += 'index.html';
    const mapped = mapPath(pp.replace(/^\//, ''));
    return `<loc>https://winarty.com/${mapped.replace(/index\.html$/, '')}</loc>`;
  });
  fs.writeFileSync(smPath, sm, 'utf8');
} catch (e) { console.log('sitemap skip:', e.message); }

/* ---------- 5. Move folders ---------- */
let moved = 0, skipped = 0;
for (const [cat, tools] of Object.entries(MOVES)) {
  for (const t of tools) {
    const src = path.join(ROOT, t);
    const dst = path.join(ROOT, cat, t);
    if (!fs.existsSync(src)) { console.log(`  skip (missing): ${t}`); skipped++; continue; }
    if (fs.existsSync(dst)) { console.log(`  CONFLICT (exists): ${cat}/${t}`); skipped++; continue; }
    fs.renameSync(src, dst);
    moved++;
  }
}

console.log(`\nDone. moved=${moved} skipped=${skipped} htmlFiles=${htmlFiles.length} filesChanged=${filesChanged} linksRewritten=${linksRewritten} urlsRewritten=${urlsRewritten} crumbsAdded=${crumbsAdded}`);
if (missingTargets.size) {
  console.log('\nUnresolved link targets (left unchanged):');
  [...missingTargets].slice(0, 30).forEach((x) => console.log('  ' + x));
  if (missingTargets.size > 30) console.log(`  ... and ${missingTargets.size - 30} more`);
}
