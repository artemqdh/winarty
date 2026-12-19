const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

// ---- 1. inject <link> into every index.html ----
const pages = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === 'index.html') pages.push(p);
  }
})(ROOT);

let linked = 0;
for (const f of pages) {
  let h = fs.readFileSync(f, 'utf8');
  if (h.includes('winarty-theme.css')) continue;
  if (!h.includes('</head>')) { console.log('NO </head>:', f); continue; }
  h = h.replace('</head>', '    <link rel="stylesheet" href="/winarty-theme.css">\n  </head>');
  fs.writeFileSync(f, h);
  linked++;
}
console.log('theme linked on', linked, 'pages');

// ---- 2. promote a primary action button on tool pages lacking one ----
const CATS = {
  'developer-tools': ['base64-encoder','cron-generator','hash-generator','json-formatter','json-to-csv','qr-code-generator','regex-tester','sql-formatter','timestamp-converter','url-encoder-decoder','uuid-generator','password-generator'],
  'file-tools': ['image-color-extractor','image-compressor','image-cropper','image-resizer','image-to-base64','pdf-compressor','pdf-merger','pdf-splitter','pdf-to-image','pdf-to-word','webp-converter','word-to-pdf'],
  'crypto-tools': ['crypto-converter','crypto-dca-calculator','crypto-mining-calculator','crypto-profit-calculator'],
  'text-tools': ['case-converter','character-counter','grammar-tester','keyword-density-checker','lorem-ipsum-generator','nato-alphabet-translator','remove-duplicate-lines','slug-generator','text-cleaner','text-diff-checker','text-reverser','word-counter'],
  'calculators': ['age-calculator','compound-interest-calculator','discount-calculator','inflation-calculator','loan-calculator','percentage-calculator','salary-calculator','tip-calculator','unit-converter'],
  'design-tools': ['color-picker-converter','favicon-generator'],
  'productivity': ['daily-planner','flashcard-maker','flowstate-pomodoro','habit-tracker']
};
const ACTION = /copy|download|generate|convert|calculate|format|minify|compress|merge|split|encode|decode|reverse|translate|check|solve|add|create|start|flip|spin|draw|submit|search|scan|extract|convert|calculate|grade|test|run|build|make|save|import|export|upload|optimize|resize|crop|pick|copy/i;
let promoted = [];
const targets = [];
for (const members of Object.values(CATS))
  for (const m of members) {
    const f = path.join(ROOT, m, 'index.html');
    if (fs.existsSync(f)) targets.push(f);
    if (m === 'crypto-converter')
      for (const e of fs.readdirSync(path.join(ROOT, m), { withFileTypes: true }))
        if (e.isDirectory() && fs.existsSync(path.join(ROOT, m, e.name, 'index.html')))
          targets.push(path.join(ROOT, m, e.name, 'index.html'));
  }
for (const f of targets) {
  let h = fs.readFileSync(f, 'utf8');
  if (/btn-primary|button-primary/.test(h)) continue; // already has a primary
  // find best candidate <button>
  const btns = [...h.matchAll(/<button\b[^>]*>/gi)];
  let best = null;
  for (const m of btns) {
    const tag = m[0];
    const idm = /id="([^"]+)"/.exec(tag);
    const cls = /class="([^"]+)"/.exec(tag);
    const hay = ((idm && idm[1]) || '') + ' ' + ((cls && cls[1]) || '');
    if (ACTION.test(hay)) { best = m; break; }
  }
  if (!best) continue;
  let tag = best[0];
  if (/class="/.test(tag)) tag = tag.replace(/class="([^"]*)"/, (s, c) => `class="${c} btn-primary"`);
  else tag = tag.replace(/>$/, ' class="btn-primary">');
  h = h.slice(0, best.index) + tag + h.slice(best.index + best[0].length);
  fs.writeFileSync(f, h);
  promoted.push(path.relative(ROOT, f));
}
console.log('promoted primary buttons on', promoted.length, 'pages:');
promoted.forEach(p => console.log(' -', p));
