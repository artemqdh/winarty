/* Generates the 10 programmatic shoe-size pair pages for calculators/shoe-size-converter/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'shoe-size-converter');

/* Same tables as script.js (spec data for men/women, half-sizes interpolated) */
const TABLES = {
  men: [
    { us: 7, uk: 6, eu: 40, cm: 25 }, { us: 7.5, uk: 6.5, eu: 41, cm: 25.5 },
    { us: 8, uk: 7, eu: 41, cm: 26 }, { us: 8.5, uk: 7.5, eu: 42, cm: 26.5 },
    { us: 9, uk: 8, eu: 42.5, cm: 27 }, { us: 9.5, uk: 8.5, eu: 43, cm: 27.5 },
    { us: 10, uk: 9, eu: 44, cm: 28 }, { us: 10.5, uk: 9.5, eu: 44.5, cm: 28.5 },
    { us: 11, uk: 10, eu: 45, cm: 29 }, { us: 11.5, uk: 10.5, eu: 45.5, cm: 29.5 },
    { us: 12, uk: 11, eu: 46, cm: 30 }
  ],
  women: [
    { us: 5, uk: 3, eu: 35.5, cm: 22 }, { us: 5.5, uk: 3.5, eu: 36, cm: 22.5 },
    { us: 6, uk: 4, eu: 36.5, cm: 23 }, { us: 6.5, uk: 4.5, eu: 37, cm: 23.5 },
    { us: 7, uk: 5, eu: 37.5, cm: 23.5 }, { us: 7.5, uk: 5.5, eu: 38, cm: 24 },
    { us: 8, uk: 6, eu: 38.5, cm: 24 }, { us: 8.5, uk: 6.5, eu: 39, cm: 24.5 },
    { us: 9, uk: 7, eu: 40, cm: 25 }, { us: 9.5, uk: 7.5, eu: 40.5, cm: 25.5 },
    { us: 10, uk: 8, eu: 41, cm: 26 }
  ]
};

const SYS_LABEL = { us: 'US', uk: 'UK', eu: 'EU', cm: 'CM' };
const GENDER_LABEL = { men: 'Men', women: 'Women' };

function fmt(v) { return (v % 1 === 0) ? String(v) : String(v); }

function buildTable(gender, from, to) {
  const rows = TABLES[gender].map((row) =>
    `          <tr><td>${fmt(row[from])} ${SYS_LABEL[from]}</td><td>${fmt(row[to])} ${SYS_LABEL[to]}</td></tr>`
  ).join('\n');
  return `        <table class="conv-table">
          <thead><tr><th>${GENDER_LABEL[gender]} ${SYS_LABEL[from]}</th><th>${GENDER_LABEL[gender]} ${SYS_LABEL[to]}</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table>`;
}

const SYSTEM_DESC = {
  us: 'The US system counts sizes from a barleycorn base (1/3 inch) and differs between men and women — a women\'s US 9 is roughly a men\'s US 11 in length.',
  uk: 'The UK system historically measured shoe "lasts" in inches and runs about 0.5-1 size below the US number for the same foot.',
  eu: 'The EU system uses centimeter-based numbers standardized across Europe, though men and women tables differ — EU sizes are unisex-ish but not identical across genders.',
  cm: 'CM is simply the foot length in centimeters — the only objective measure, common in Asian markets and the most reliable cross-brand comparison.'
};

const PAGES = [
  { slug: 'us-to-eu-men', gender: 'men', from: 'us', to: 'eu', size: '9' },
  { slug: 'eu-to-us-men', gender: 'men', from: 'eu', to: 'us', size: '42.5' },
  { slug: 'uk-to-us-men', gender: 'men', from: 'uk', to: 'us', size: '8' },
  { slug: 'us-to-cm-men', gender: 'men', from: 'us', to: 'cm', size: '10' },
  { slug: 'us-to-eu-women', gender: 'women', from: 'us', to: 'eu', size: '8' },
  { slug: 'eu-to-us-women', gender: 'women', from: 'eu', to: 'us', size: '38.5' },
  { slug: 'uk-to-us-women', gender: 'women', from: 'uk', to: 'us', size: '6' },
  { slug: 'us-to-cm-women', gender: 'women', from: 'us', to: 'cm', size: '9' },
  { slug: 'us-to-uk-men', gender: 'men', from: 'us', to: 'uk', size: '11' },
  { slug: 'eu-to-uk-women', gender: 'women', from: 'eu', to: 'uk', size: '40' }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const TOOL_MARKUP = `
        <div class="tz-grid">
          <div>
            <label class="result-label" for="ss-gender">Gender</label>
            <select id="ss-gender" class="text-input" aria-label="Gender">
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="kids">Kids</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="ss-from">From Size System</label>
            <select id="ss-from" class="text-input" aria-label="From size system">
              <option value="us">US</option>
              <option value="uk">UK</option>
              <option value="eu">EU</option>
              <option value="cm">CM</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="ss-size">Size</label>
            <input id="ss-size" class="text-input" type="text" inputmode="decimal" value="9" spellcheck="false" autocomplete="off" aria-label="Shoe size to convert" />
          </div>
          <div>
            <label class="result-label" for="ss-to">To Size System</label>
            <select id="ss-to" class="text-input" aria-label="To size system">
              <option value="us">US</option>
              <option value="uk">UK</option>
              <option value="eu">EU</option>
              <option value="cm">CM</option>
            </select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="ss-btn" class="btn btn-primary" type="button">Convert</button>
          <button id="ss-swap" class="btn btn-secondary" type="button">⇄ Swap Systems</button>
        </div>

        <div class="vr-output-grid" id="ss-results" hidden>
          <div class="vr-card vr-card--accent vr-card--wide">
            <div class="vr-card-label">Converted Size</div>
            <div class="vr-card-value" id="ss-out">—</div>
            <div class="vr-card-sub" id="ss-detail"></div>
          </div>
        </div>

        <p class="tool-status" id="ss-status" role="status"></p>`;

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
    "name": "Winarty ${p.h1} Shoe Size Converter",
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
      { "@type": "ListItem", "position": 3, "name": "Shoe Size Converter", "item": "https://winarty.com/calculators/shoe-size-converter/" },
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
        <a href="../index.html">Shoe Size Converter</a>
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
      <li><a href="../index.html">Shoe Size Converter</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
      <li><a href="../../number-to-words/index.html">Number to Words</a></li>
      <li><a href="../../tip-calculator/index.html">Tip Calculator</a></li>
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

  <script>window.SS_GENDER = null; window.SS_FROM = null; window.SS_TO = null; window.SS_SIZE = null;</script>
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
  const url = `https://winarty.com/calculators/shoe-size-converter/${p.slug}/`;
  const gLabel = GENDER_LABEL[gender];
  const h1 = `${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel}'s Shoe Size Converter`;
  const title = `Free ${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel} Shoe Size Converter | Winarty`;
  const desc = `Convert ${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel.toLowerCase()} shoe sizes instantly. Full conversion table, closest-match handling, free and private.`;
  const table = buildTable(gender, from, to);

  const exampleRow = TABLES[gender].find((row) => fmt(row[from]) === size) || TABLES[gender][Math.floor(TABLES[gender].length / 2)];
  const exampleFrom = fmt(exampleRow[from]);
  const exampleTo = fmt(exampleRow[to]);

  const faq = [
    [`How do I convert ${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel.toLowerCase()} shoe sizes?`, `Use the converter above — enter your ${SYS_LABEL[from]} size and it returns the ${SYS_LABEL[to]} equivalent from the standard ${gLabel.toLowerCase()} table. For example, ${SYS_LABEL[from]} ${exampleFrom} ≈ ${SYS_LABEL[to]} ${exampleTo}.`],
    [`Is the ${SYS_LABEL[from]} to ${SYS_LABEL[to]} conversion the same for men and women?`, `No — men's and women's sizing tables differ because the systems offset differently by gender. This page uses the ${gLabel.toLowerCase()} table; check the men's or women's pages for other genders.`],
    [`Why do shoe sizes differ between brands?`, `Sizing systems are voluntary standards, not laws — each brand's lasts (shoe molds) vary slightly. When in doubt, measure your foot in centimeters and compare against the brand's CM column.`]
  ];
  p.faq = faq;

  const p1 = `Converting ${SYS_LABEL[from]} to ${SYS_LABEL[to]} for ${gLabel.toLowerCase()} shoes uses the standard ${gLabel.toLowerCase()} size table: ${SYS_LABEL[from]} sizes map to fixed ${SYS_LABEL[to]} equivalents. ${SYSTEM_DESC[from]} On the ${SYS_LABEL[to]} side, ${SYSTEM_DESC[to].charAt(0).toLowerCase() + SYSTEM_DESC[to].slice(1)}`;
  const p2 = `The table below shows every ${SYS_LABEL[from]} → ${SYS_LABEL[to]} mapping for ${gLabel.toLowerCase()} sizes in the converter's range. Because shoe sizing is not legally standardized, treat these as strong approximations — brands like Nike, Adidas and Clarks each adjust their lasts slightly. For the most reliable online purchase, measure your foot and compare the CM value, which is the only size that measures the actual foot.`;

  const html = PAGE_CHROME.head({ ...p, h1 }, url, title, desc)
    + PAGE_CHROME.header({ ...p, h1 })
    + `
      <h1 class="page-title">${esc(h1)}</h1>
      <p class="page-subtitle">Convert ${SYS_LABEL[from]} to ${SYS_LABEL[to]} ${gLabel.toLowerCase()} shoe sizes — pre-filled with ${size} ${SYS_LABEL[from]}.</p>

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
      "window.SS_GENDER = null; window.SS_FROM = null; window.SS_TO = null; window.SS_SIZE = null;",
      `window.SS_GENDER = '${gender}'; window.SS_FROM = '${from}'; window.SS_TO = '${to}'; window.SS_SIZE = '${size}';`
    );

  const dir = path.join(BASE, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', p.slug);
}
console.log('done:', PAGES.length, 'pages');
