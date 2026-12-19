/* Generates the 10 programmatic choose pages for calculators/combination-permutation-calculator/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'combination-permutation-calculator');

function factorial(num) {
  var result = 1;
  for (var i = 2; i <= num; i++) result *= i;
  return result;
}
function nCr(n, r) { return factorial(n) / (factorial(r) * factorial(n - r)); }
function nPr(n, r) { return factorial(n) / factorial(n - r); }
function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

function buildTable(n) {
  const rows = [];
  for (let r = 0; r <= n; r++) {
    rows.push(`          <tr><td>${r}</td><td>${fmt(nCr(n, r))}</td><td>${fmt(nPr(n, r))}</td></tr>`);
  }
  return `        <table class="conv-table">
          <thead><tr><th>r</th><th>${n}C${'r'} (Combinations)</th><th>${n}P${'r'} (Permutations)</th></tr></thead>
          <tbody>
${rows.join('\n')}
          </tbody>
        </table>`;
}

/* pair-specific flavor text */
const CONTEXT = {
  '5-choose-2': 'Picking 2 toppings from 5, or 2 cards from a 5-card hand',
  '10-choose-3': 'Choosing 3 committee members from 10 candidates',
  '6-choose-3': 'Splitting 6 items into two groups of 3, or poker-style hand counts',
  '8-choose-2': 'Picking 2 colors from 8, or 2 friends from a group of 8',
  '4-choose-2': 'The classic coin-flip denominator — 4C2 = 6 outcomes',
  '5-choose-3': 'Choosing 3 desserts from 5 options',
  '10-choose-2': 'Picking 2 numbers from 10, or lottery-style mini draws',
  '7-choose-3': 'Selecting 3 players from a squad of 7',
  '20-choose-5': 'Lottery-style draws — picking 5 numbers from 20',
  '6-choose-2': 'Choosing 2 subjects from 6 electives'
};

const PAGES = [
  { slug: '5-choose-2', n: 5, r: 2 },
  { slug: '10-choose-3', n: 10, r: 3 },
  { slug: '6-choose-3', n: 6, r: 3 },
  { slug: '8-choose-2', n: 8, r: 2 },
  { slug: '4-choose-2', n: 4, r: 2 },
  { slug: '5-choose-3', n: 5, r: 3 },
  { slug: '10-choose-2', n: 10, r: 2 },
  { slug: '7-choose-3', n: 7, r: 3 },
  { slug: '20-choose-5', n: 20, r: 5 },
  { slug: '6-choose-2', n: 6, r: 2 }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const TOOL_MARKUP = `
        <div class="tz-grid">
          <div>
            <label class="result-label" for="cp-n">n (Total Items)</label>
            <input id="cp-n" class="text-input" type="number" min="0" step="1" value="5" aria-label="Total items n" />
          </div>
          <div>
            <label class="result-label" for="cp-r">r (Items Chosen)</label>
            <input id="cp-r" class="text-input" type="number" min="0" step="1" value="2" aria-label="Items chosen r" />
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="cp-btn" class="btn btn-primary" type="button">Calculate</button>
          <button id="cp-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <div class="vr-output-grid" id="cp-results" hidden>
          <div class="vr-card">
            <div class="vr-card-label">Combinations (nCr)</div>
            <div class="vr-card-value" id="cp-ncr">—</div>
            <div class="vr-card-sub" id="cp-ncr-detail"></div>
          </div>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Permutations (nPr)</div>
            <div class="vr-card-value" id="cp-npr">—</div>
            <div class="vr-card-sub" id="cp-npr-detail"></div>
          </div>
          <div class="vr-card vr-card--wide">
            <div class="vr-card-label">Formula</div>
            <div class="vr-formula" id="cp-formula"></div>
          </div>
        </div>

        <p class="tool-status" id="cp-status" role="status"></p>`;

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
    "name": "Winarty ${p.n} Choose ${p.r} Calculator",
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
    "mainEntity": ${JSON.stringify(p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })))}
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "Calculators", "item": "https://winarty.com/calculators/" },
      { "@type": "ListItem", "position": 3, "name": "Combination & Permutation Calculator", "item": "https://winarty.com/calculators/combination-permutation-calculator/" },
      { "@type": "ListItem", "position": 4, "name": "${p.n} Choose ${p.r}", "item": "${url}" }
    ]
  }
  </script>
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</head>
<body>`,

  header: (p) => `
  <div class="page">
    <header class="site-header">
      <a class="brand" href="../../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${p.n} Choose ${p.r}</small>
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
        <a href="../index.html">Combination Calculator</a>
        <span class="sep">/</span>
        <span class="current">${p.n} Choose ${p.r}</span>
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
      <li><a href="../index.html">Combination Calculator</a></li>
      <li><a href="../../percentage-calculator/index.html">Percentage Calculator</a></li>
      <li><a href="../../statistics-calculator/index.html">Statistics Calculator</a></li>
      <li><a href="../../number-to-words/index.html">Number to Words</a></li>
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

  <script>window.CP_N = null; window.CP_R = null;</script>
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

for (const p of PAGES) {
  const { n, r } = p;
  const url = `https://winarty.com/calculators/combination-permutation-calculator/${p.slug}/`;
  const title = `Free ${n} Choose ${r} Calculator (${n}C${r}) - Combinations & Permutations | Winarty`;
  const desc = `Calculate ${n} choose ${r} (${n}C${r} = ${fmt(nCr(n, r))}) and ${n}P${r} = ${fmt(nPr(n, r))} instantly. See the formula, a full r-value table, and probability context. Free.`;
  const h1 = `${n} Choose ${r} Calculator (${n}C${r})`;
  const table = buildTable(n);
  const context = CONTEXT[p.slug];

  const faq = [
    [`What is ${n} choose ${r}?`, `${n}C${r} counts the ways to choose ${r} items from ${n} when order does not matter — there are ${fmt(nCr(n, r))} such combinations. Real-world example: ${context}.`],
    [`How do you calculate ${n}C${r}?`, `Use the formula ${n}! / (${r}! × (${n}−${r})!) = ${fmt(nCr(n, r))}. The calculator on this page computes it instantly and also shows the permutation ${n}P${r} = ${fmt(nPr(n, r))}.`],
    [`What is ${n}P${r}?`, `${n}P${r} counts ordered arrangements — ${fmt(nPr(n, r))} ways to pick and arrange ${r} items from ${n}. It equals ${n}C${r} × ${r}! because each combination has ${fmt(factorial(r))} orderings.`]
  ];
  p.faq = faq;

  const p1 = `${n} choose ${r} — written ${n}C${r} or "${n} choose ${r}" — asks: how many ways can you pick ${r} items from a set of ${n} when the order does not matter? The answer is ${fmt(nCr(n, r))}. Think of it as ${context}: every distinct group of ${r} counts once, no matter the sequence you picked them in.`;
  const p2 = `The calculation uses the combination formula ${n}! ÷ (${r}! × (${n}−${r})!). The numerator counts every possible ordering of all ${n} items; dividing by ${r}! removes duplicate orderings within each chosen group, and dividing by (${n}−${r})! removes orderings of the items left behind. If order *did* matter, the answer would be the permutation ${n}P${r} = ${fmt(nPr(n, r))} — exactly ${r}! (${fmt(factorial(r))}) times larger. The table below shows every r value for n = ${n} so you can compare.`;

  const html = PAGE_CHROME.head(p, url, title, desc)
    + PAGE_CHROME.header(p)
    + `
      <h1 class="page-title">${h1}</h1>
      <p class="page-subtitle">${n}C${r} = ${fmt(nCr(n, r))} combinations · ${n}P${r} = ${fmt(nPr(n, r))} permutations</p>

      <section class="card tool-card" aria-label="${h1}">
${TOOL_MARKUP}
      </section>

      <section class="card market-card" aria-label="All r values for n = ${n}">
        <h2>${n}C(r) and ${n}P(r) for every r</h2>
${table}
      </section>

      <section class="card market-card" aria-label="About ${n} choose ${r}">
        <h2>What does ${n} choose ${r} mean?</h2>
        <p>${p1}</p>
        <p>${p2}</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>
`
    + PAGE_CHROME.tail.replace(
      'window.CP_N = null; window.CP_R = null;',
      `window.CP_N = ${n}; window.CP_R = ${r};`
    );

  const dir = path.join(BASE, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', p.slug);
}
console.log('done:', PAGES.length, 'pages');
