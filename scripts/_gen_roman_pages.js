/* Generates the 10 programmatic Roman numeral pages for calculators/roman-numeral-converter/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'roman-numeral-converter');

const MAP = [
  ['M', 1000], ['CM', 900], ['D', 500], ['CD', 400],
  ['C', 100], ['XC', 90], ['L', 50], ['XL', 40],
  ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]
];
const VAL = { M:1000, CM:900, D:500, CD:400, C:100, XC:90, L:50, XL:40, X:10, IX:9, V:5, IV:4, I:1 };

function toRoman(n) {
  let out = '';
  MAP.forEach(p => { while (n >= p[1]) { out += p[0]; n -= p[1]; } });
  return out;
}
function breakdown(n) {
  const parts = [];
  let rem = n;
  MAP.forEach(p => { while (rem >= p[1]) { parts.push(p); rem -= p[1]; } });
  return parts;
}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

const PAGES = [
  { n: 2026, slug: '2026-in-roman-numerals',
    p1: '2026 in Roman numerals is MMXXVI — two thousands (MM), two tens (XX), a five (V) and a one (I). As the current year, MMXXVI appears everywhere from copyright notices and product packaging to official documents, movie credits and sporting event branding.',
    p2: 'The construction follows the additive rule cleanly: MM covers the thousands, XX covers the twenty, and VI handles the final six as V+I. There\'s no subtractive notation needed in this year — a rare and tidy example of pure addition in the Roman system.',
    use: 'copyright pages, product dates, official year stamps and event branding' },
  { n: 2025, slug: '2025-in-roman-numerals',
    p1: '2025 in Roman numerals is MMXXV — MM for two thousand, XX for twenty, and V for five. It was the most-searched Roman numeral of recent years as the year appeared on everything from phones and passports to movie posters and university diplomas.',
    p2: 'Like 2026, this year is built entirely with additive symbols — no subtractive pairs. The breakdown MM + XX + V shows how efficiently the system packs a four-digit year into just five characters.',
    use: 'copyright notices, diplomas, calendars and official year markings' },
  { n: 2024, slug: '2024-in-roman-numerals',
    p1: '2024 in Roman numerals is MMXXIV — MM + XX + IV. The leap year of the Paris Olympics and Euro football championship appears on everything from ticket stubs and medal engravings to product launch dates.',
    p2: 'Notice the subtractive IV at the end: instead of writing IIII for 4, the Romans used IV — a one before a five meaning "one less than five". This is the same subtractive rule that produces IX (9), XL (40) and CM (900).',
    use: 'Olympic branding, product releases, copyright and official stamps' },
  { n: 1999, slug: '1999-in-roman-numerals',
    p1: '1999 in Roman numerals is MCMXCIX — and it\'s one of the most recognizable year conversions because it appears on countless copyright pages, product versions and the famous "2000 problem" discussions leading up to the millennium.',
    p2: 'The construction chains two subtractive pairs: M (1000) + CM (900) + XC (90) + IX (9) = 1999. Each pair uses the smaller-before-larger rule — C before M means 900, X before C means 90, I before X means 9. It\'s a perfect demonstration of why the subtractive system exists.',
    use: 'Y2K-era software, copyright notices, product versions and millennium branding' },
  { n: 1984, slug: '1984-in-roman-numerals',
    p1: '1984 in Roman numerals is MCMLXXXIV — instantly recognizable because of George Orwell\'s dystopian novel *Nineteen Eighty-Four*, one of the most referenced years in literature and film.',
    p2: 'The breakdown is M + CM + L + XXX + IV = 1000 + 900 + 50 + 30 + 4. It combines both techniques: additive runs (XXX for 30) and subtractive pairs (CM for 900, IV for 4). Book covers, film posters and merchandise frequently render the title year in Roman numerals.',
    use: 'Orwell references, book titles, film branding and copyright notices' },
  { n: 50, slug: '50-in-roman-numerals',
    p1: '50 in Roman numerals is simply L — one of the seven core symbols. The letter L comes from the Latin *libra* (pound weight), reflecting how Romans used numerals for measurements and currency as much as counting.',
    p2: 'L anchors the tens system: combined with smaller symbols you get LI (51) through LXXXIX (89), and with subtractive XL you get 40. You\'ll see L on clock faces, in Super Bowl numbering, anniversary celebrations and anywhere a "half-century" needs marking.',
    use: 'clock faces, anniversaries, sports events and centennial markings' },
  { n: 100, slug: '100-in-roman-numerals',
    p1: '100 in Roman numerals is C — short for *centum*, Latin for "hundred". It\'s one of the most common Roman numerals in daily life, appearing on centennial celebrations, score displays, outline numbering and building cornerstones.',
    p2: 'C forms the backbone of the hundreds: CI through CXCIX build 101–199 additively, while CD (400) and CM (900) are its subtractive partners. The letter C itself survives in words like "century" and "percent" — direct descendants of the Roman numeral.',
    use: 'centennial events, outlines, course numbering and architectural inscriptions' },
  { n: 40, slug: '40-in-roman-numerals',
    p1: '40 in Roman numerals is XL — a subtractive pair where X (10) before L (50) means "ten less than fifty". It\'s the same rule behind IV (4), IX (9), XC (90) and CM (900).',
    p2: 'XL appears constantly in real life: the traditional "40 days" periods in religion, XL bikes and cars in cycling culture, and milestone birthdays. It\'s also a perfect teaching example of subtractive notation — one of only six two-letter combinations the system uses.',
    use: 'religious observances, cycling models, milestones and teaching examples' },
  { n: 10, slug: '10-in-roman-numerals',
    p1: '10 in Roman numerals is X — the letter that gives us the word "decimal" indirectly through its role as the base-ten symbol. X appears everywhere from clock faces and Super Bowl numbering to outlines and chapter markers.',
    p2: 'X is the pivot of the system: IX (9) subtracts before it, XI through XIX build on it, and XL/XC extend the subtractive rule to the tens and hundreds. Every Roman numeral containing tens or higher almost always includes X somewhere.',
    use: 'clocks, sports events, outlines, dates and chapter numbering' },
  { n: 9, slug: '9-in-roman-numerals',
    p1: '9 in Roman numerals is IX — I (1) before X (10) means "one less than ten". It\'s the most famous example of Roman subtractive notation and appears on clock faces, chapter lists and anywhere numbers 1–12 matter.',
    p2: 'IX anchors the ones-place pattern: every 9 in a number (19, 29, … 99) uses IX or variations, and IX itself begins the classic countdown of subtractive pairs — IX, XL, XC, CD, CM. Learning IX teaches the whole subtractive rule in one symbol.',
    use: 'clocks, countdowns, chapter numbering and teaching examples' }
];

const TOOL_MARKUP = `
        <div class="rn-grid">
          <div>
            <label class="result-label" for="rn-number">Number (1–3999)</label>
            <input id="rn-number" class="text-input" type="text" inputmode="numeric" placeholder="e.g. 2026" aria-label="Number to convert" />
          </div>
          <div>
            <label class="result-label" for="rn-roman">Roman Numeral</label>
            <input id="rn-roman" class="text-input" type="text" placeholder="e.g. MMXXVI" aria-label="Roman numeral to convert" />
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="rn-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <div class="vr-output-grid" id="rn-results" hidden>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Result</div>
            <div class="vr-card-value" id="rn-result">—</div>
            <div class="vr-card-sub" id="rn-result-sub"></div>
          </div>
          <div class="vr-card" id="rn-breakdown-card">
            <div class="vr-card-label">Breakdown</div>
            <div class="vr-card-value" id="rn-breakdown" style="font-size:1rem;">—</div>
            <div class="vr-card-sub">additive/subtractive parts</div>
          </div>
        </div>

        <p class="tool-status" id="rn-status" role="status"></p>`;

const PAGE_CHROME = {
  head: (p, url, title, desc) => `<!DOCTYPE html>
<html lang="en">
<head>
  <link rel="dns-prefetch" href="//cmp.uniconsent.com" />
  <link rel="preconnect" href="https://cmp.uniconsent.com" crossorigin />
  <script src="https://cmp.uniconsent.com/v2/cmp.js" data-license="7d3658e738"></script>

  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-DYTTBC0GEW"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-DYTTBC0GEW');
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <link rel="icon" type="image/png" href="../../../favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="../../../favicon.svg" />
  <link rel="shortcut icon" href="../../../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../../../apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="../../../site.webmanifest" />
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}">
      <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Winarty ${p.n} in Roman Numerals",
    "url": "${url}",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Any",
    "description": "${esc(desc)}",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": ${JSON.stringify(p.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })))}
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "Calculators", "item": "https://winarty.com/calculators/" },
      { "@type": "ListItem", "position": 3, "name": "Roman Numeral Converter", "item": "https://winarty.com/calculators/roman-numeral-converter/" },
      { "@type": "ListItem", "position": 4, "name": "${p.n}", "item": "${url}" }
    ]
  }
  </script>
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</head>
<body>`,

  header: (p, roman) => `
  <div class="page">
    <header class="site-header">
      <a class="brand" href="../../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${p.n} = ${roman}</small>
        </span>
      </a>
      <div class="header-right">
        <a class="back-link" href="../../index.html">&larr; Calculators</a>
      </div>
    </header>

    <main>
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="../../index.html">Calculators</a>
        <span class="sep">/</span>
        <a href="../index.html">Roman Numeral Converter</a>
        <span class="sep">/</span>
        <span class="current">${p.n}</span>
      </nav>`,

  tail: `
      <div style="display: flex; justify-content: center; margin: 30px 0;">
          <script type="text/plain" class="winarty-ad" data-ad-src="https://bauval.org/22/b76668dfa47f54dfa134580d5c51658d" data-ad-options="{
              'key' : 'b76668dfa47f54dfa134580d5c51658d',
              'format' : 'iframe',
              'height' : 250,
              'width' : 300,
              'params' : {}
            }"></script>
      </div>
    </main>
  </div>

  <nav class="related-tools" aria-label="Related tools and back to home">
    <p><a href="../../../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
      <li><a href="../index.html">Roman Numeral Converter</a></li>
      <li><a href="../../resistor-color-code/index.html">Resistor Color Code</a></li>
      <li><a href="../../number-to-words/index.html">Number to Words</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
    </ul>
  </nav>

  <footer class="site-footer">
    <div class="footer-grid">
      <div class="footer-col footer-brand">
        <strong>Winarty</strong>
        <p>Free browser tools &amp; games — private, fast, and no sign-up required.</p>
      </div>
      <div class="footer-col">
        <h4>Categories</h4>
        <a href="../../../games/index.html">Games</a>
        <a href="../../index.html">Calculators</a>
        <a href="../../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../../text-tools/index.html">Text Tools</a>
        <a href="../../../developer-tools/index.html">Developer Tools</a>
      </div>
      <div class="footer-col">
        <h4>Resources</h4>
        <a href="../../../blog/index.html">Blog</a>
        <a href="../../../resources/index.html">Free Tools Directory</a>
      </div>      <div class="footer-col">
        <h4>Company</h4>
        <a href="../../../about/index.html">About Us</a>
        <a href="../../../faq/index.html">Help Center &amp; FAQ</a>
        <a href="../../../changelog/index.html">Changelog</a>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <a href="../../../privacy-policy/index.html">Privacy Policy</a>
        <a href="../../../terms-of-service/index.html">Terms of Service</a>
        <a href="../../../about/index.html">About</a>
        <a href="../../../contact/index.html">Contact</a>
        <a href="#" class="cookie-settings" onclick="if(window.__unicapi){window.__unicapi('openunic');}return false;">Cookie Settings</a>
      </div>
    </div>
    <p class="footer-copy">&copy; 2026 Winarty — free browser tools &middot; your data never leaves your device</p>
  </footer>

  <script>window.RN_NUMBER = null; window.RN_ROMAN = null;</script>
  <script src="../script.js"></script>
<script>
/* Winarty ad consent gate - third-party ad scripts load only after marketing consent */
(function () {
  var slots = document.querySelectorAll('script.winarty-ad[data-ad-src]');
  if (!slots.length) return;
  var loaded = false;
  function consented(s) {
    return !!(s && (s.UNIC_EP_4 || s.UNIC_P_1 || s.UNIC_P_2 || s.UNIC_P_3 || s.UNIC_P_4));
  }
  function loadAds() {
    if (loaded) return;
    loaded = true;
    slots.forEach(function (el) {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      if (el.dataset.adOptions) {
        try { window.atOptions = eval('(' + el.dataset.adOptions + ')'); } catch (e) {}
      }
      var s = document.createElement('script');
      s.src = el.dataset.adSrc;
      if (el.parentNode) { el.parentNode.insertBefore(s, el); el.parentNode.removeChild(el); }
      else { document.body.appendChild(s); }
    });
  }
  function gate(s) { if (consented(s)) loadAds(); }
  if (window.unicReady && window.unicUpdate) {
    unicReady(gate);
    unicUpdate(gate);
  }
})();
</script>
</body>
</html>`
};

for (const pg of PAGES) {
  const roman = toRoman(pg.n);
  const parts = breakdown(pg.n);
  const url = `https://winarty.com/calculators/roman-numeral-converter/${pg.slug}/`;
  const title = `${pg.n} in Roman Numerals (${roman}) | Winarty`;
  const desc = `${pg.n} in Roman numerals is ${roman}. See the step-by-step breakdown and convert any number 1-3999 instantly. Free converter.`;
  const faqs = [
    [`What is ${pg.n} in Roman numerals?`, `${pg.n} = ${roman}. It breaks down as ${parts.map(p => `${p[0]} (${p[1]})`).join(' + ')}.`],
    [`How do you write ${pg.n} in Roman numerals?`, `Start with the largest symbol and work down: ${parts.map(([s,v]) => `${s}=${v}`).join(', ')}. Add symbols together, using subtractive pairs (IV, IX, XL, XC, CD, CM) where they appear.`],
    [`Where is ${roman} used?`, `${roman} shows up in ${pg.use}. The converter above also works in reverse — type ${roman} into the Roman field to verify it equals ${pg.n}.`]
  ];
  const p = { ...pg, faqs };

  const rows = parts.map(([s, v]) =>
    `          <tr><td><code>${s}</code></td><td>${v.toLocaleString('en-US')}</td></tr>`
  ).join('\n');
  const breakdownText = parts.map(([s]) => s).join(' + ');

  const html = PAGE_CHROME.head(p, url, title, desc)
    + PAGE_CHROME.header(p, roman)
    + `
      <h1 class="page-title">${pg.n} in Roman Numerals (${roman})</h1>
      <p class="page-subtitle">${pg.n} = <strong>${roman}</strong> — ${breakdownText}</p>

      <section class="card tool-card" aria-label="Roman numeral converter">
${TOOL_MARKUP}
      </section>

      <section class="card market-card" aria-label="Breakdown of ${pg.n}">
        <h2>How ${roman} is built</h2>
        <table class="conv-table">
          <thead><tr><th>Symbol</th><th>Value</th></tr></thead>
          <tbody>
${rows}
            <tr><td><strong>Total</strong></td><td><strong>${pg.n.toLocaleString('en-US')}</strong></td></tr>
          </tbody>
        </table>
        <p class="conv-table-note">${roman} = ${parts.map(([s,v]) => `${s} (${v})`).join(' + ')} = ${pg.n}.</p>
      </section>

      <section class="card market-card" aria-label="About ${pg.n} in Roman numerals">
        <h2>About ${pg.n} in Roman numerals</h2>
        <p>${esc(pg.p1)}</p>
        <p>${esc(pg.p2)}</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${faqs.map(([q,a])=>`        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>
`
    + PAGE_CHROME.tail.replace(
      'window.RN_NUMBER = null; window.RN_ROMAN = null;',
      `window.RN_NUMBER = ${pg.n};`
    );

  const dir = path.join(BASE, pg.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', pg.slug, '->', roman);
}
console.log('done:', PAGES.length, 'pages');
