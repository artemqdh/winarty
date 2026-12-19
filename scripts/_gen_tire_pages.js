/* Generates the 10 programmatic tire-size pages for calculators/tire-size-calculator/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'tire-size-calculator');

function specs(width, aspect, rim) {
  const sidewallMm = width * (aspect / 100);
  const sidewallIn = sidewallMm / 25.4;
  const diameterIn = sidewallIn * 2 + rim;
  const diameterMm = diameterIn * 25.4;
  const circumference = diameterIn * Math.PI;
  const revs = 63360 / circumference;
  return { sidewallMm, sidewallIn, diameterIn, diameterMm, circumference, revs };
}
function fmt(n, dp) { return n.toLocaleString('en-US', { minimumFractionDigits: dp || 0, maximumFractionDigits: dp != null ? dp : 1 }); }

const STOCK = specs(205, 55, 16); // comparison baseline 205/55R16

const TIRES = [
  { slug: '225-45r17', w: 225, a: 45, r: 17, note: 'a popular plus-size fitment for sports sedans and coupes' },
  { slug: '205-55r16', w: 205, a: 55, r: 16, note: 'the most common compact-car OEM size' },
  { slug: '215-60r16', w: 215, a: 60, r: 16, note: 'a comfort-oriented size for mid-size sedans and crossovers' },
  { slug: '235-40r18', w: 235, a: 40, r: 18, note: 'a low-profile upgrade for performance cars and luxury sedans' },
  { slug: '265-70r17', w: 265, a: 70, r: 17, note: 'a truck and SUV all-terrain size with tall sidewalls' },
  { slug: '245-40r19', w: 245, a: 40, r: 19, note: 'a big-wheel low-profile fitment for sports cars and EVs' },
  { slug: '275-60r20', w: 275, a: 60, r: 20, note: 'a full-size truck and SUV highway-touring size' },
  { slug: '195-65r15', w: 195, a: 65, r: 15, note: 'a small-car economy size with a tall-ish sidewall' },
  { slug: '225-50r17', w: 225, a: 50, r: 17, note: 'a balanced sport-touring size for sedans and wagons' },
  { slug: '235-75r15', w: 235, a: 75, r: 15, note: 'a classic off-road truck size with maximum sidewall' }
];

function buildTable(t) {
  const s = specs(t.w, t.a, t.r);
  const diaDiff = ((s.diameterIn - STOCK.diameterIn) / STOCK.diameterIn * 100).toFixed(1);
  const rows = `
          <tr><td>Tread Width</td><td>${t.w} mm</td></tr>
          <tr><td>Aspect Ratio</td><td>${t.a}%</td></tr>
          <tr><td>Rim Diameter</td><td>${t.r} in</td></tr>
          <tr><td>Sidewall Height</td><td>${fmt(s.sidewallMm, 0)} mm / ${fmt(s.sidewallIn, 2)} in</td></tr>
          <tr><td>Overall Diameter</td><td>${fmt(s.diameterIn, 2)} in / ${fmt(s.diameterMm, 0)} mm</td></tr>
          <tr><td>Circumference</td><td>${fmt(s.circumference, 2)} in</td></tr>
          <tr><td>Revolutions per Mile</td><td>${fmt(s.revs, 0)}</td></tr>`;
  return `        <table class="conv-table">
          <thead><tr><th>Spec</th><th>${t.w}/${t.a}R${t.r}</th></tr></thead>
          <tbody>${rows}
          </tbody>
        </table>
        <p class="conv-table-note">vs stock 205/55R16 (${fmt(STOCK.diameterIn, 2)} in diameter, ${fmt(STOCK.revs, 0)} revs/mile): this size is <strong>${diaDiff >= 0 ? '+' : ''}${diaDiff}%</strong> diameter.</p>`;
}

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const TOOL_MARKUP = `
        <div class="tz-grid">
          <div>
            <label class="result-label" for="ts-width">Width (mm)</label>
            <input id="ts-width" class="text-input" type="number" min="1" step="any" value="225" aria-label="Tire width in millimeters" />
          </div>
          <div>
            <label class="result-label" for="ts-aspect">Aspect Ratio (%)</label>
            <input id="ts-aspect" class="text-input" type="number" min="1" step="any" value="45" aria-label="Aspect ratio percentage" />
          </div>
          <div>
            <label class="result-label" for="ts-rim">Rim Diameter (inches)</label>
            <input id="ts-rim" class="text-input" type="number" min="1" step="any" value="17" aria-label="Rim diameter in inches" />
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="ts-btn" class="btn btn-primary" type="button">Calculate</button>
          <button id="ts-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <div class="vr-output-grid" id="ts-results" hidden>
          <div class="vr-card">
            <div class="vr-card-label">Sidewall Height</div>
            <div class="vr-card-value" id="ts-sidewall">—</div>
            <div class="vr-card-sub" id="ts-sidewall-sub"></div>
          </div>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Overall Diameter</div>
            <div class="vr-card-value" id="ts-diameter">—</div>
            <div class="vr-card-sub" id="ts-diameter-sub"></div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Circumference</div>
            <div class="vr-card-value" id="ts-circumference">—</div>
            <div class="vr-card-sub">inches</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Revolutions per Mile</div>
            <div class="vr-card-value" id="ts-revs">—</div>
            <div class="vr-card-sub">revs/mile</div>
          </div>
        </div>

        <p class="tool-status" id="ts-status" role="status"></p>`;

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
    "name": "Winarty ${p.size} Tire Size Calculator",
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
      { "@type": "ListItem", "position": 3, "name": "Tire Size Calculator", "item": "https://winarty.com/calculators/tire-size-calculator/" },
      { "@type": "ListItem", "position": 4, "name": "${p.size}", "item": "${url}" }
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
          <small>${p.size} Tire Calculator</small>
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
        <a href="../index.html">Tire Size Calculator</a>
        <span class="sep">/</span>
        <span class="current">${p.size}</span>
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
      <li><a href="../index.html">Tire Size Calculator</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
      <li><a href="../../percentage-calculator/index.html">Percentage Calculator</a></li>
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

  <script>window.TS_WIDTH = null; window.TS_ASPECT = null; window.TS_RIM = null;</script>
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

for (const t of TIRES) {
  const size = `${t.w}/${t.a}R${t.r}`;
  const url = `https://winarty.com/calculators/tire-size-calculator/${t.slug}/`;
  const title = `Free ${size} Tire Size Calculator - Specs & Revs/Mile | Winarty`;
  const desc = `${size} tire calculator: sidewall height, overall diameter, circumference and revolutions per mile, plus comparison to stock 205/55R16. Free and instant.`;
  const s = specs(t.w, t.a, t.r);
  const table = buildTable(t);

  const faq = [
    [`What does ${size} mean?`, `${t.w} is the tread width in millimeters, ${t.a} is the aspect ratio (sidewall = ${t.a}% of width), R is radial construction, and ${t.r} is the rim diameter in inches. Sidewall height is ${fmt(s.sidewallMm, 0)}mm, overall diameter ${fmt(s.diameterIn, 2)} inches.`],
    [`Will a ${size} fit my car?`, `Fitment depends on your vehicle's wheel wells, suspension and manufacturer specs — always check your owner's manual or a fitment guide. The calculator shows whether the diameter stays within the safe ±3% window of stock.`],
    [`How does ${size} compare to a stock 205/55R16?`, `Overall diameter is ${fmt(s.diameterIn, 2)}in vs ${fmt(STOCK.diameterIn, 2)}in (${((s.diameterIn - STOCK.diameterIn) / STOCK.diameterIn * 100).toFixed(1)}%), with ${fmt(s.revs, 0)} vs ${fmt(STOCK.revs, 0)} revolutions per mile.`]
  ];

  const p1 = `The ${size} size decodes as: ${t.w} millimeters of tread width, an aspect ratio of ${t.a}% (sidewall height = ${fmt(s.sidewallMm, 0)}mm), radial construction, and a ${t.r}-inch rim. This is ${t.note} — drivers choose it for the balance of road feel, looks and practicality it offers.`;
  const p2 = `Compared to a common stock size like 205/55R16, the ${size} runs a ${fmt(s.diameterIn, 2)}-inch overall diameter with ${fmt(s.revs, 0)} revolutions per mile. Keeping total diameter within roughly ±3% of stock preserves speedometer accuracy and gearing — the calculator above lets you test any width/aspect/rim combination instantly.`;

  const p = { ...t, size, faq };
  const html = PAGE_CHROME.head(p, url, title, desc)
    + PAGE_CHROME.header(p)
    + `
      <h1 class="page-title">${size} Tire Size Calculator</h1>
      <p class="page-subtitle">${size} specs: ${fmt(s.diameterIn, 2)}″ diameter · ${fmt(s.sidewallMm, 0)}mm sidewall · ${fmt(s.revs, 0)} revs/mile.</p>

      <section class="card tool-card" aria-label="${size} tire calculator">
${TOOL_MARKUP}
      </section>

      <section class="card market-card" aria-label="${size} specifications">
        <h2>${size} specifications</h2>
${table}
      </section>

      <section class="card market-card" aria-label="About ${size}">
        <h2>Understanding ${size}</h2>
        <p>${p1}</p>
        <p>${p2}</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>
`
    + PAGE_CHROME.tail.replace(
      'window.TS_WIDTH = null; window.TS_ASPECT = null; window.TS_RIM = null;',
      `window.TS_WIDTH = ${t.w}; window.TS_ASPECT = ${t.a}; window.TS_RIM = ${t.r};`
    );

  const dir = path.join(BASE, t.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', t.slug);
}
console.log('done:', TIRES.length, 'pages');
