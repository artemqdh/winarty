/* Hub & Spoke restructure:
   1. Creates 8 category hub pages
   2. Rewrites index.html main into hero + category cards + popular tools
   3. Points tool-page breadcrumbs at their category hub + updates BreadcrumbList JSON-LD
   4. Adds hub URLs to sitemap.xml
   Run: node _hubs.js */
const fs = require('fs');
const path = require('path');

/* Reuse NAMES map from _linking_upgrade.js */
const namesSrc = fs.readFileSync(path.join(__dirname, '_linking_upgrade.js'), 'utf8');
eval(namesSrc.match(/const NAMES = \{[\s\S]*?\};/)[0].replace('const NAMES', 'globalThis.NAMES'));

/* ---------- Category definitions ---------- */
const CATS = [
  { slug: 'developer-tools', label: 'Developer Tools', icon: '🛠️',
    desc: 'JSON formatters, regex testers, encoders, generators and other utilities for developers — all running locally in your browser.',
    members: ['base64-encoder','cron-generator','hash-generator','json-formatter','json-to-csv','qr-code-generator','regex-tester','sql-formatter','timestamp-converter','url-encoder-decoder','uuid-generator','password-generator'] },
  { slug: 'file-tools', label: 'File & PDF Tools', icon: '📄',
    desc: 'Compress, merge, split, convert and edit PDFs and images without uploading anything — files never leave your device.',
    members: ['image-color-extractor','image-compressor','image-cropper','image-resizer','image-to-base64','pdf-compressor','pdf-merger','pdf-splitter','pdf-to-image','pdf-to-word','webp-converter','word-to-pdf'] },
  { slug: 'crypto-tools', label: 'Crypto Tools', icon: '₿',
    desc: 'Live cryptocurrency converters, profit calculators, DCA planners and mining estimators for the modern trader.',
    members: ['crypto-converter','crypto-dca-calculator','crypto-mining-calculator','crypto-profit-calculator'] },
  { slug: 'text-tools', label: 'Text & Writing Tools', icon: '✍️',
    desc: 'Word counters, case converters, grammar checkers, diff tools and generators for writers, students and editors.',
    members: ['case-converter','character-counter','grammar-tester','keyword-density-checker','lorem-ipsum-generator','nato-alphabet-translator','remove-duplicate-lines','slug-generator','text-cleaner','text-diff-checker','text-reverser','word-counter'] },
  { slug: 'calculators', label: 'Calculators', icon: '🧮',
    desc: 'Loan, tip, salary, discount, inflation, compound interest and unit calculators with instant client-side math.',
    members: ['age-calculator','compound-interest-calculator','discount-calculator','inflation-calculator','loan-calculator','percentage-calculator','salary-calculator','tip-calculator','unit-converter'] },
  { slug: 'design-tools', label: 'Design Tools', icon: '🎨',
    desc: 'Color pickers, favicon generators and visual utilities for designers and front-end developers.',
    members: ['color-picker-converter','favicon-generator'] },
  { slug: 'productivity', label: 'Productivity', icon: '✅',
    desc: 'Habit trackers, daily planners, flashcards and pomodoro timers to help you stay focused and organized.',
    members: ['daily-planner','flashcard-maker','flowstate-pomodoro','habit-tracker'] },
  { slug: 'games', label: 'Games', icon: '🎮',
    desc: 'Free browser games and brain teasers — from 2048 and reaction tests to geography quizzes and idle pet sims.',
    members: ['2048-game','celebrity-arena','cozy-farm-pet','decision-wheel','guess-in-5','guess-the-city','guess-the-country','math-blitz','pixelated-planet','reaction-time-test','real-or-ai','typing-speed-test'] }
];

const SLUG2CAT = {};
CATS.forEach(c => c.members.forEach(m => { SLUG2CAT[m] = c.slug; }));

/* Old breadcrumb category label -> new hub slug (for the 68 existing tool pages) */
const OLD_LABEL_TO_SLUG = {
  'Developer Tools': 'developer-tools',
  'Text &amp; Writing': 'text-tools',
  'File &amp; PDF Tools': 'file-tools',
  'Calculators': 'calculators',
  'Crypto Tools': 'crypto-tools',
  'Productivity': 'productivity',
  'Games': 'games'
};

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function name(slug){ return NAMES[slug] || slug; }

/* ---------- 1. Category hub pages ---------- */
const HUB_CSS = `
* { box-sizing: border-box; }
body { margin:0; background:#080b12; color:#e2e8f0; font-family:'Inter',system-ui,sans-serif; }
.page { max-width:1100px; margin:0 auto; padding:24px 20px 60px; }
.site-header { display:flex; align-items:center; justify-content:space-between; padding:14px 0 26px; }
.brand { display:flex; align-items:center; gap:10px; text-decoration:none; color:#f1f5f9; }
.brand-mark { width:36px; height:36px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-weight:800; color:#fff; background:linear-gradient(135deg,#8b5cf6,#22d3ee); }
.brand-text strong { font-family:'Sora',sans-serif; font-size:1.05rem; display:block; }
.brand-text small { color:#64748b; font-size:0.72rem; }
.back-link { color:#a5b4fc; text-decoration:none; font-size:0.85rem; }
.back-link:hover { text-decoration:underline; }
.breadcrumb { display:flex; flex-wrap:wrap; gap:8px; align-items:center; font-size:0.8rem; color:#64748b; margin-bottom:16px; }
.breadcrumb a { color:#a5b4fc; text-decoration:none; } .breadcrumb a:hover { text-decoration:underline; }
.breadcrumb .sep { color:#475569; } .breadcrumb .current { color:#94a3b8; }
.cat-hero { margin-bottom:28px; }
.cat-hero .cat-icon { font-size:2.6rem; }
.cat-hero h1 { font-family:'Sora',sans-serif; font-size:clamp(1.7rem,4vw,2.4rem); margin:6px 0 10px; color:#f8fafc; }
.cat-hero p { color:#94a3b8; max-width:640px; line-height:1.6; margin:0; }
.tool-count { display:inline-block; margin-top:10px; font-size:0.78rem; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#a78bfa; background:rgba(139,92,246,0.12); border:1px solid rgba(139,92,246,0.3); padding:4px 12px; border-radius:999px; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(250px,1fr)); gap:16px; }
.tool-card { display:flex; flex-direction:column; background:linear-gradient(160deg,rgba(15,23,42,0.9),rgba(8,11,18,0.9)); border:1px solid rgba(148,163,184,0.14); border-radius:16px; padding:18px; text-decoration:none; color:inherit; transition:border-color .2s, transform .2s; }
.tool-card:hover { border-color:rgba(139,92,246,0.55); transform:translateY(-2px); }
.tool-card-top { display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; }
.tool-icon { width:36px; height:36px; border-radius:10px; display:flex; align-items:center; justify-content:center; background:rgba(139,92,246,0.14); color:#c4b5fd; }
.tool-icon svg { width:20px; height:20px; }
.tool-category { font-size:0.68rem; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#64748b; }
.tool-card h3 { font-family:'Sora',sans-serif; font-size:1rem; margin:0 0 6px; color:#f1f5f9; }
.tool-card p { font-size:0.82rem; color:#94a3b8; margin:0 0 12px; line-height:1.5; flex:1; }
.tool-card-footer { display:flex; justify-content:space-between; font-size:0.75rem; color:#64748b; border-top:1px solid rgba(148,163,184,0.1); padding-top:10px; }
.site-footer { text-align:center; color:#475569; font-size:0.8rem; padding:30px 0 10px; }
.site-footer .footer-links { display:flex; flex-wrap:wrap; gap:6px 14px; justify-content:center; margin-bottom:10px; }
.site-footer .footer-links a { color:#a5b4fc; text-decoration:none; font-size:0.82rem; }
`;

function hubPage(c) {
  const cards = c.members.map(m => `
      <a href="/${m}/" class="tool-card">
        <div class="tool-card-top">
          <span class="tool-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/></svg></span>
          <span class="tool-category">${esc(c.label)}</span>
        </div>
        <div>
          <h3>${esc(name(m))}</h3>
          <p>Free ${esc(name(m).toLowerCase())} — fast, private, runs entirely in your browser.</p>
        </div>
        <div class="tool-card-footer"><span>Winarty</span><span>Open →</span></div>
      </a>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Free ${esc(c.label)} — ${c.members.length} Online Tools | Winarty</title>
  <meta name="description" content="${esc(c.desc)} Free, no sign-up, 100% private — ${c.members.length} tools in the ${esc(c.label.toLowerCase())} category." />
  <link rel="canonical" href="https://winarty.com/${c.slug}/">
  <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="/site.webmanifest" />
  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"CollectionPage","name":"${esc(c.label)}","url":"https://winarty.com/${c.slug}/","description":"${esc(c.desc)}"}
  </script>
  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
    {"@type":"ListItem","position":1,"name":"Home","item":"https://winarty.com/"},
    {"@type":"ListItem","position":2,"name":"${esc(c.label)}","item":"https://winarty.com/${c.slug}/"}
  ]}
  </script>
  <style>${HUB_CSS}</style>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap" rel="stylesheet" />
</head>
<body>
  <div class="page">
    <header class="site-header">
      <a class="brand" href="/"><span class="brand-mark">W</span><span class="brand-text"><strong>Winarty</strong><small>${esc(c.label)}</small></span></a>
      <a class="back-link" href="/">&larr; Back to Winarty home</a>
    </header>
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">Home</a><span class="sep">/</span><span class="current">${esc(c.label)}</span>
    </nav>
    <div class="cat-hero">
      <span class="cat-icon">${c.icon}</span>
      <h1>Free ${esc(c.label)}</h1>
      <p>${esc(c.desc)}</p>
      <span class="tool-count">${c.members.length} tools</span>
    </div>
    <div class="grid">
${cards}
    </div>
  </div>
  <footer class="site-footer">
    <nav class="footer-links" aria-label="Categories">
      <a href="/">Home</a>
      ${CATS.map(x => `<a href="/${x.slug}/">${esc(x.label)}</a>`).join('\n      ')}
    </nav>
    Winarty — free browser tools · your data never leaves your device
  </footer>
</body>
</html>
`;
}

CATS.forEach(c => {
  const dir = c.slug;
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'index.html'), hubPage(c));
});
console.log('Created 8 hub pages');

/* ---------- 2. Rewrite index.html main ---------- */
let idx = fs.readFileSync('index.html', 'utf8');

/* Hero copy + button updates */
idx = idx.replace('Tools that feel <span class="gradient-text">effortlessly premium.</span>',
                  'Your free, private hub for <span class="gradient-text">web tools &amp; games.</span>');
idx = idx.replace('A curated collection of fast client-side utilities, interactive games, and focus tools designed for immediate use, clean interfaces, and zero installation overhead.',
                  '70+ free browser tools, calculators, converters and games — no sign-up, no uploads, everything runs locally in your browser.');
idx = idx.replace('<a class="button button-primary" href="#utilities">Explore utilities</a>',
                  '<a class="button button-primary" href="#categories">Explore categories</a>');
idx = idx.replace(/<strong>9<\/strong>\s*<span>Live applications<\/span>/, '<strong>70+</strong>\n                    <span>Free tools &amp; games</span>');

/* Replace all tool sections with category cards + popular tools */
const startMarker = '<section id="utilities"';
const endMarker = '<section class="trust-strip"';
const si = idx.indexOf(startMarker);
const ei = idx.indexOf(endMarker);
if (si === -1 || ei === -1 || ei < si) { console.log('INDEX MARKERS NOT FOUND'); process.exit(1); }

const POPULAR = ['word-counter','image-compressor','crypto-converter','2048-game','pdf-merger','guess-the-city'];
const popularCards = POPULAR.map(m => `
                    <a href="/${m}/" class="tool-card">
                        <div class="tool-card-top">
                            <span class="tool-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/></svg></span>
                            <span class="tool-category">${esc(SLUG2CAT[m] ? CATS.find(c=>c.slug===SLUG2CAT[m]).label : 'Tool')}</span>
                        </div>
                        <div>
                            <h3>${esc(name(m))}</h3>
                            <p>Free ${esc(name(m).toLowerCase())} — fast, private, runs entirely in your browser.</p>
                        </div>
                        <div class="tool-card-footer"><span>Popular</span><span>Open <span aria-hidden="true">→</span></span></div>
                    </a>`).join('\n');

const catCards = CATS.map(c => `
                    <a href="/${c.slug}/" class="tool-card">
                        <div class="tool-card-top">
                            <span class="tool-icon" aria-hidden="true" style="font-size:1.3rem;">${c.icon}</span>
                            <span class="tool-category">${c.members.length} tools</span>
                        </div>
                        <div>
                            <h3>${esc(c.label)}</h3>
                            <p>${esc(c.desc.split('—')[0].split('.')[0])}.</p>
                        </div>
                        <div class="tool-card-footer"><span>Category</span><span>Browse <span aria-hidden="true">→</span></span></div>
                    </a>`).join('\n');

const newMain = `            <section id="categories" aria-labelledby="categories-title">
                <div class="section-heading section-heading--featured">
                    <div>
                        <span class="section-kicker">Categories</span>
                        <h2 id="categories-title">Pick a category, find your tool.</h2>
                        <p>Every tool is free, private and runs entirely in your browser — no accounts, no uploads.</p>
                    </div>
                </div>

                <div class="grid-container">
${catCards}
                </div>
            </section>

            <section id="popular" aria-labelledby="popular-title">
                <div class="section-heading">
                    <div>
                        <span class="section-kicker">Popular</span>
                        <h2 id="popular-title">Most-used tools.</h2>
                        <p>The tools people reach for most — start here.</p>
                    </div>
                </div>

                <div class="grid-container">
${popularCards}
                </div>
            </section>

            `;

idx = idx.slice(0, si) + newMain + idx.slice(ei);
fs.writeFileSync('index.html', idx);
console.log('Rewrote index.html main');

/* ---------- 3. Breadcrumbs -> category hubs ---------- */
let bcUpdated = 0;
fs.readdirSync('.').filter(d => fs.existsSync(path.join(d, 'index.html'))).forEach(d => {
  if (CATS.some(c => c.slug === d)) return; // skip hub pages
  const f = path.join(d, 'index.html');
  let h = fs.readFileSync(f, 'utf8');
  const orig = h;
  const catSlug = SLUG2CAT[d];
  if (!catSlug) return;
  const cat = CATS.find(c => c.slug === catSlug);

  /* visible breadcrumb: make category label a link */
  const labelEsc = esc(cat.label);
  // replace the plain <span>LABEL</span> inside breadcrumb (only the one after first sep)
  const bcRe = /(<nav class="breadcrumb"[\s\S]*?<span class="sep">\/ <\/span>\s*)<span>([^<]+)<\/span>/;
  // simpler: find breadcrumb block and replace its middle span
  h = h.replace(/(<nav class="breadcrumb"[\s\S]*?<span class="sep">\s*\/\s*<\/span>\s*)<span>[\s\S]*?<\/span>(\s*<span class="sep">)/,
    (m, p1, p2) => p1 + '<a href="/' + catSlug + '/">' + labelEsc + '</a>' + p2);

  /* BreadcrumbList JSON-LD: rebuild with 3 items */
  const name_ = name(d);
  const jsonLd = `  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "${cat.label}", "item": "https://winarty.com/${catSlug}/" },
      { "@type": "ListItem", "position": 3, "name": "${name_.replace(/"/g, '\\"')}", "item": "https://winarty.com/${d}/" }
    ]
  }
  </script>`;
  h = h.replace(/<script type="application\/ld\+json">\s*\{[\s\S]*?"@type":\s*"BreadcrumbList"[\s\S]*?<\/script>/, jsonLd);

  if (h !== orig) { fs.writeFileSync(f, h); bcUpdated++; }
});
console.log('Breadcrumbs updated:', bcUpdated, 'pages');

/* ---------- 4. Sitemap ---------- */
let sm = fs.readFileSync('sitemap.xml', 'utf8');
let added = 0;
CATS.forEach(c => {
  const loc = 'https://winarty.com/' + c.slug + '/';
  if (!sm.includes(loc)) {
    sm = sm.replace('</urlset>', `  <url>\n    <loc>${loc}</loc>\n    <lastmod>2026-12-02</lastmod>\n  </url>\n</urlset>`);
    added++;
  }
});
fs.writeFileSync('sitemap.xml', sm);
console.log('Sitemap: added', added, 'hub URLs');
