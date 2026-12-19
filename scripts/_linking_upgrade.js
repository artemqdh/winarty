/* Internal-linking upgrade: category-aware related-tools, breadcrumbs +
   BreadcrumbList JSON-LD, and footer category links on every tool page.
   Run: node _linking_upgrade.js */
const fs = require('fs');
const path = require('path');

/* ---------- Category map ---------- */
const CATS = {
  dev: {
    label: 'Developer Tools',
    members: ['base64-encoder','cron-generator','hash-generator','json-formatter','json-to-csv','qr-code-generator','regex-tester','sql-formatter','timestamp-converter','url-encoder-decoder','uuid-generator']
  },
  text: {
    label: 'Text & Writing',
    members: ['case-converter','character-counter','grammar-tester','keyword-density-checker','lorem-ipsum-generator','nato-alphabet-translator','remove-duplicate-lines','slug-generator','text-cleaner','text-diff-checker','text-reverser','word-counter']
  },
  file: {
    label: 'File & PDF Tools',
    members: ['favicon-generator','image-color-extractor','image-compressor','image-cropper','image-resizer','image-to-base64','pdf-compressor','pdf-merger','pdf-splitter','pdf-to-image','pdf-to-word','webp-converter','word-to-pdf']
  },
  calc: {
    label: 'Calculators',
    members: ['age-calculator','compound-interest-calculator','discount-calculator','inflation-calculator','loan-calculator','percentage-calculator','salary-calculator','tip-calculator','unit-converter']
  },
  crypto: {
    label: 'Crypto Tools',
    members: ['crypto-converter','crypto-dca-calculator','crypto-mining-calculator','crypto-profit-calculator']
  },
  productivity: {
    label: 'Productivity',
    members: ['daily-planner','flashcard-maker','flowstate-pomodoro','habit-tracker']
  },
  utilities: {
    label: 'Utilities',
    members: ['color-picker-converter','password-generator']
  },
  games: {
    label: 'Games',
    members: ['2048-game','celebrity-arena','cozy-farm-pet','decision-wheel','guess-in-5','guess-the-city','guess-the-country','math-blitz','pixelated-planet','reaction-time-test','real-or-ai','typing-speed-test']
  }
};

const NAMES = {
  'base64-encoder':'Base64 Encoder','cron-generator':'Cron Generator','hash-generator':'Hash Generator',
  'json-formatter':'JSON Formatter','json-to-csv':'JSON to CSV Converter','qr-code-generator':'QR Code Generator',
  'regex-tester':'Regex Tester','sql-formatter':'SQL Formatter','timestamp-converter':'Timestamp Converter',
  'url-encoder-decoder':'URL Encoder / Decoder','uuid-generator':'UUID Generator',
  'case-converter':'Case Converter','character-counter':'Character Counter','grammar-tester':'Grammar Tester',
  'keyword-density-checker':'Keyword Density Checker','lorem-ipsum-generator':'Lorem Ipsum Generator',
  'nato-alphabet-translator':'NATO Alphabet Translator','remove-duplicate-lines':'Remove Duplicate Lines',
  'slug-generator':'Slug Generator','text-cleaner':'Text Cleaner','text-diff-checker':'Text Diff Checker',
  'text-reverser':'Text Reverser','word-counter':'Word Counter',
  'favicon-generator':'Favicon Generator','image-color-extractor':'Image Color Extractor','image-compressor':'Image Compressor',
  'image-cropper':'Image Cropper','image-resizer':'Image Resizer','image-to-base64':'Image to Base64',
  'pdf-compressor':'PDF Compressor','pdf-merger':'PDF Merger','pdf-splitter':'PDF Splitter',
  'pdf-to-image':'PDF to Image','pdf-to-word':'PDF to Word','webp-converter':'WebP Converter','word-to-pdf':'Word to PDF',
  'age-calculator':'Age Calculator','compound-interest-calculator':'Compound Interest Calculator',
  'discount-calculator':'Discount Calculator','inflation-calculator':'Inflation Calculator',
  'loan-calculator':'Loan Calculator','percentage-calculator':'Percentage Calculator',
  'salary-calculator':'Salary Calculator','tip-calculator':'Tip Calculator','unit-converter':'Unit Converter',
  'crypto-converter':'Crypto Converter','crypto-dca-calculator':'Crypto DCA Calculator',
  'crypto-mining-calculator':'Crypto Mining Calculator','crypto-profit-calculator':'Crypto Profit Calculator',
  'daily-planner':'Daily Planner','flashcard-maker':'Flashcard Maker','flowstate-pomodoro':'FlowState Pomodoro',
  'habit-tracker':'Habit Tracker','color-picker-converter':'Color Picker & Converter','password-generator':'Password Generator',
  '2048-game':'2048 Game','celebrity-arena':'Celebrity Arena','cozy-farm-pet':'Cozy Farm Pet',
  'decision-wheel':'Decision Wheel','guess-in-5':'Guess in 5','guess-the-city':'Guess the City',
  'guess-the-country':'Guess The Country','math-blitz':'Math Blitz','pixelated-planet':'Pixelated Planet',
  'reaction-time-test':'Reaction Time Test','real-or-ai':'Real or AI?','typing-speed-test':'Typing Speed Test'
};

/* slug -> category key */
const SLUG2CAT = {};
Object.keys(CATS).forEach((k) => CATS[k].members.forEach((m) => { SLUG2CAT[m] = k; }));

/* Fallback fillers for small categories */
const FILLERS = ['word-counter','json-formatter','2048-game','pdf-merger','percentage-calculator','habit-tracker'];

/* Footer links: Home + one flagship tool per category */
const FOOTER_LINKS = [
  ['/', 'Home'],
  ['/json-formatter/', 'JSON Formatter'],
  ['/word-counter/', 'Word Counter'],
  ['/pdf-merger/', 'PDF Merger'],
  ['/percentage-calculator/', 'Percentage Calculator'],
  ['/crypto-converter/', 'Crypto Converter'],
  ['/habit-tracker/', 'Habit Tracker'],
  ['/2048-game/', '2048 Game']
];

/* Shared CSS appended to each page's styles.css */
const CSS_BLOCK = `
/* ===== Internal linking: breadcrumb & footer nav ===== */
.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  color: #64748b;
  margin-bottom: 14px;
}
.breadcrumb a { color: #a5b4fc; text-decoration: none; }
.breadcrumb a:hover { color: #c4b5fd; text-decoration: underline; }
.breadcrumb .sep { color: #475569; }
.breadcrumb .current { color: #94a3b8; }
.footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  justify-content: center;
  margin-bottom: 10px;
}
.footer-links a {
  color: #a5b4fc;
  text-decoration: none;
  font-size: 0.82rem;
}
.footer-links a:hover { color: #c4b5fd; text-decoration: underline; }
`;

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function relatedNavHtml(slug) {
  const cat = SLUG2CAT[slug];
  const picks = [];
  if (cat) {
    CATS[cat].members.forEach((m) => { if (m !== slug && picks.length < 4) picks.push(m); });
  }
  FILLERS.forEach((m) => { if (m !== slug && picks.indexOf(m) === -1 && picks.length < 4) picks.push(m); });
  const lis = picks.map((m) => `      <li><a href="/${m}/">${esc(NAMES[m] || m)}</a></li>`).join('\n');
  return `<nav class="related-tools" aria-label="Related tools and back to home">
    <p><a href="/">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
${lis}
    </ul>
  </nav>`;
}

function breadcrumbHtml(slug) {
  const cat = SLUG2CAT[slug];
  const catLabel = cat ? CATS[cat].label : 'Tools';
  const name = NAMES[slug] || slug;
  return `      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span class="sep">/</span>
        <span>${esc(catLabel)}</span>
        <span class="sep">/</span>
        <span class="current">${esc(name)}</span>
      </nav>
`;
}

function breadcrumbJsonLd(slug) {
  const name = NAMES[slug] || slug;
  return `  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "${name.replace(/"/g, '\\"')}", "item": "https://winarty.com/${slug}/" }
    ]
  }
  </script>
`;
}

function footerHtml() {
  const links = FOOTER_LINKS.map(([href, label]) => `      <a href="${href}">${esc(label)}</a>`).join('\n');
  return `    <nav class="footer-links" aria-label="Popular tools">
${links}
    </nav>
`;
}

let processed = 0, skipped = [];

Object.keys(SLUG2CAT).forEach((slug) => {
  const file = path.join(slug, 'index.html');
  if (!fs.existsSync(file)) { skipped.push(slug + ' (no index.html)'); return; }
  let h = fs.readFileSync(file, 'utf8');
  const orig = h;

  /* 1. Rebuild related-tools nav */
  const navRe = /<nav class="related-tools"[\s\S]*?<\/nav>/;
  if (navRe.test(h)) {
    h = h.replace(navRe, relatedNavHtml(slug));
  } else {
    /* inject before footer */
    const footIdx = h.indexOf('<footer');
    if (footIdx > -1) {
      h = h.slice(0, footIdx) + relatedNavHtml(slug) + '\n\n  ' + h.slice(footIdx);
    }
  }

  /* 2. Breadcrumb before first <h1 */
  if (!h.includes('class="breadcrumb"')) {
    const h1Idx = h.indexOf('<h1');
    if (h1Idx > -1) {
      h = h.slice(0, h1Idx) + breadcrumbHtml(slug) + h.slice(h1Idx);
    }
  }

  /* 3. BreadcrumbList JSON-LD before </head> */
  if (!h.includes('BreadcrumbList')) {
    const headIdx = h.lastIndexOf('</head>');
    if (headIdx > -1) {
      h = h.slice(0, headIdx) + breadcrumbJsonLd(slug) + h.slice(headIdx);
    }
  }

  /* 4. Footer links inside site-footer */
  if (!h.includes('footer-links')) {
    const footRe = /<footer class="site-footer">/;
    if (footRe.test(h)) {
      h = h.replace(footRe, (m) => m + '\n' + footerHtml());
    }
  }

  if (h !== orig) {
    fs.writeFileSync(file, h);
    processed++;
  }
});

/* 5. Append shared CSS to each page's styles.css */
Object.keys(SLUG2CAT).forEach((slug) => {
  const cssFile = path.join(slug, 'styles.css');
  if (!fs.existsSync(cssFile)) return;
  let css = fs.readFileSync(cssFile, 'utf8');
  if (!css.includes('.breadcrumb')) {
    fs.writeFileSync(cssFile, css + CSS_BLOCK);
  }
});

console.log('Processed:', processed, 'pages');
if (skipped.length) console.log('Skipped:', skipped.join(', '));
