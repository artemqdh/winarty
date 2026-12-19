/* Generates the 10 programmatic clothing-size pair pages for calculators/clothing-size-converter/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'clothing-size-converter');

const TABLES = {
  men: [
    { us: 'XS', uk: '34', eu: '44', jp: 'XS' }, { us: 'S', uk: '36', eu: '46', jp: 'S' },
    { us: 'M', uk: '38', eu: '48', jp: 'M' }, { us: 'L', uk: '40', eu: '50', jp: 'L' },
    { us: 'XL', uk: '42', eu: '52', jp: 'XL' }, { us: 'XXL', uk: '44', eu: '54', jp: 'XXL' }
  ],
  women: [
    { us: '2', uk: '6', eu: '34', jp: '5' }, { us: '4', uk: '8', eu: '36', jp: '7' },
    { us: '6', uk: '10', eu: '38', jp: '9' }, { us: '8', uk: '12', eu: '40', jp: '11' },
    { us: '10', uk: '14', eu: '42', jp: '13' }, { us: '12', uk: '16', eu: '44', jp: '15' }
  ]
};

const SYS_LABEL = { us: 'US', uk: 'UK', eu: 'EU', jp: 'JP' };
const GENDER_LABEL = { men: 'Men', women: 'Women' };

function buildTable(gender, from, to) {
  const rows = TABLES[gender].map((row) =>
    `          <tr><td>${row[from]} ${SYS_LABEL[from]}</td><td>${row[to]} ${SYS_LABEL[to]}</td></tr>`
  ).join('\n');
  return `        <table class="conv-table">
          <thead><tr><th>${GENDER_LABEL[gender]} ${SYS_LABEL[from]}</th><th>${GENDER_LABEL[gender]} ${SYS_LABEL[to]}</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table>`;
}

const PAGES = [
  { slug: 'us-to-eu-men', gender: 'men', from: 'us', to: 'eu', size: 'M' },
  { slug: 'eu-to-us-men', gender: 'men', from: 'eu', to: 'us', size: '48' },
  { slug: 'uk-to-us-men', gender: 'men', from: 'uk', to: 'us', size: '40' },
  { slug: 'us-to-uk-men', gender: 'men', from: 'us', to: 'uk', size: 'L' },
  { slug: 'us-to-eu-women', gender: 'women', from: 'us', to: 'eu', size: '8' },
  { slug: 'eu-to-us-women', gender: 'women', from: 'eu', to: 'us', size: '40' },
  { slug: 'uk-to-us-women', gender: 'women', from: 'uk', to: 'us', size: '12' },
  { slug: 'us-to-uk-women', gender: 'women', from: 'us', to: 'uk', size: '8' },
  { slug: 'us-to-jp-women', gender: 'women', from: 'us', to: 'jp', size: '8' },
  { slug: 'eu-to-uk-women', gender: 'women', from: 'eu', to: 'uk', size: '40' }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const TOOL_MARKUP = `
        <div class="tz-grid">
          <div>
            <label class="result-label" for="cs-gender">Gender</label>
            <select id="cs-gender" class="text-input" aria-label="Gender">
              <option value="men">Men</option>
              <option value="women">Women</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="cs-from">From Size System</label>
            <select id="cs-from" class="text-input" aria-label="From size system">
              <option value="us">US</option>
              <option value="uk">UK</option>
              <option value="eu">EU</option>
              <option value="jp">JP</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="cs-size">Size</label>
            <input id="cs-size" class="text-input" type="text" value="M" spellcheck="false" autocomplete="off" placeholder="e.g. M, 8, 38" aria-label="Clothing size to convert" />
          </div>
          <div>
            <label class="result-label" for="cs-to">To Size System</label>
            <select id="cs-to" class="text-input" aria-label="To size system">
              <option value="us">US</option>
              <option value="uk">UK</option>
              <option value="eu">EU</option>
              <option value="jp">JP</option>
            </select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="cs-btn" class="btn btn-primary" type="button">Convert</button>
          <button id="cs-swap" class="btn btn-secondary" type="button">⇄ Swap Systems</button>
        </div>

        <div class="vr-output-grid" id="cs-results" hidden>
          <div class="vr-card vr-card--accent vr-card--wide">
            <div class="vr-card-label">Converted Size</div>
            <div class="vr-card-value" id="cs-out">—</div>
            <div class="vr-card-sub" id="cs-detail"></div>
          </div>
        </div>

        <p class="tool-status" id="cs-status" role="status"></p>
        <p class="conv-table-note" style="margin-top:14px;">Sizing varies by brand. Always check the specific brand's size chart for the best fit.</p>`;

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
    "name": "Winarty ${esc(p.h1)}",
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
      { "@type": "ListItem", "position": 3, "name": "Clothing Size Converter", "item": "https://winarty.com/calculators/clothing-size-converter/" },
      { "@type": "ListItem", "position": 4, "name": "${esc(p.h1)}", "item": "${url}" }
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
          <small>${esc(p.h1)}</small>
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
        <a href="../index.html">Clothing Size Converter</a>
        <span class="sep">/</span>
        <span class="current">${esc(p.h1)}</span>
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
      <li><a href="../index.html">Clothing Size Converter</a></li>
      <li><a href="../../shoe-size-converter/index.html">Shoe Size Converter</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
      <li><a href="../../percentage-calculator/index.html">Percentage Calculator</a></li>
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

  <script>window.CS_GENDER = null; window.CS_FROM = null; window.CS_TO = null; window.CS_SIZE = null;</script>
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
  const { gender, from, to, size } = p;
  const url = `https://winarty.com/calculators/clothing-size-converter/${p.slug}/`;
  const gLabel = GENDER_LABEL[gender];
  const h1 = `${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel}'s Clothing Size Converter`;
  const title = `Free ${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel} Clothing Size Converter | Winarty`;
  const desc = `Convert ${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel.toLowerCase()} clothing sizes instantly. Standard size chart, letter and numeric sizes, free and private.`;
  const table = buildTable(gender, from, to);

  const exampleRow = TABLES[gender][Math.floor(TABLES[gender].length / 2)];

  const faq = [
    [`How do I convert ${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel.toLowerCase()} clothing sizes?`, `Use the converter above — enter your ${SYS_LABEL[from]} size and it returns the ${SYS_LABEL[to]} equivalent from the standard ${gLabel.toLowerCase()} chart. For example, ${SYS_LABEL[from]} ${exampleRow[from]} = ${SYS_LABEL[to]} ${exampleRow[to]}.`],
    [`Are ${SYS_LABEL[from]} and ${SYS_LABEL[to]} sizes the same for men and women?`, `No — men's and women's charts differ (men use letters XS-XXL, women use numbers 2-12). This page uses the ${gLabel.toLowerCase()} table.`],
    [`Why does my ${SYS_LABEL[to]} size vary between brands?`, `Clothing sizes are voluntary standards — each brand cuts its own 'medium'. Always check the specific brand's size chart, especially for fitted items like dresses and jeans.`]
  ];
  p.faq = faq;

  const p1 = `Converting ${SYS_LABEL[from]} to ${SYS_LABEL[to]} for ${gLabel.toLowerCase()} clothing uses the standard size chart: ${SYS_LABEL[from]} sizes map row-by-row to ${SYS_LABEL[to]} equivalents. US sizes generally run larger numerically than EU and UK — a US women's 8 corresponds to roughly UK 12 and EU 40, while men's letter sizes (S/M/L) translate more directly since the letter labels are similar across Western systems.`;
  const p2 = `The table below shows the full ${SYS_LABEL[from]} → ${SYS_LABEL[to]} mapping for ${gLabel.toLowerCase()} sizes. Treat it as a reliable baseline rather than gospel: fast-fashion brands, luxury houses and Asian labels all adjust their sizing blocks. When ordering from a ${SYS_LABEL[to]} retailer, this conversion gets you into the right ballpark — then the brand's own chart gets you the exact fit.`;

  const html = PAGE_CHROME.head({ ...p, h1 }, url, title, desc)
    + PAGE_CHROME.header({ ...p, h1 })
    + `
      <h1 class="page-title">${esc(h1)}</h1>
      <p class="page-subtitle">Convert ${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel.toLowerCase()} clothing sizes — pre-filled with ${size} ${SYS_LABEL[from]}.</p>

      <section class="card tool-card" aria-label="${esc(h1)}">
${TOOL_MARKUP}
      </section>

      <section class="card market-card" aria-label="${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel} size table">
        <h2>${gLabel} ${SYS_LABEL[from]} to ${SYS_LABEL[to]} size chart</h2>
${table}
      </section>

      <section class="card market-card" aria-label="About ${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel.toLowerCase()}">
        <h2>${SYS_LABEL[from]} vs ${SYS_LABEL[to]} ${gLabel.toLowerCase()} sizing</h2>
        <p>${p1}</p>
        <p>${p2}</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>
`
    + PAGE_CHROME.tail.replace(
      'window.CS_GENDER = null; window.CS_FROM = null; window.CS_TO = null; window.CS_SIZE = null;',
      `window.CS_GENDER = '${gender}'; window.CS_FROM = '${from}'; window.CS_TO = '${to}'; window.CS_SIZE = '${size}';`
    );

  const dir = path.join(BASE, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', p.slug);
}
console.log('done:', PAGES.length, 'pages');
