/* Generate 30 temperature conversion matrix pages under calculators/unit-converter/ */
const fs = require('fs');
const path = require('path');

const BASE = 'calculators/unit-converter';
const SITE = 'https://winarty.com';

const cToF = [
  -40, -30, -20, -15, -10, -5, 0, 10, 15, 20, 25, 30, 37, 40, 50, 60, 80, 100, 150, 200,
];
const fToC = [-40, -20, -10, 0, 32, 50, 68, 77, 98.6, 100];

const C_LADDER = [-40, -30, -20, -15, -10, -5, 0, 5, 10, 15, 20, 25, 30, 35, 37, 40, 45, 50, 60, 70, 80, 90, 100, 120, 150, 200];
const F_LADDER = [-40, -20, -10, 0, 10, 20, 32, 40, 50, 60, 68, 70, 77, 80, 90, 98.6, 100, 110];

function fmt(n) {
  return (Math.round(n * 10) / 10).toString();
}
function slugFor(dir, val) {
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  return `${sign}${abs}${dir}-to-${dir === 'c' ? 'f' : 'c'}`;
}
function convert(val, dir) {
  return dir === 'c' ? (val * 9 / 5) + 32 : (val - 32) * 5 / 9;
}
function ladderFor(dir) { return dir === 'c' ? C_LADDER : F_LADDER; }

function contextText(val, dir) {
  // value is in source units; describe the result's meaning loosely by source value
  const v = val;
  if (dir === 'c') {
    if (v <= -30) return 'polar-cold conditions — far below anything humans encounter without specialized gear';
    if (v <= -10) return 'deep-freeze territory, the kind of cold that turns exposed skin frostbitten in minutes';
    if (v <= 0) return 'freezing range — ice forms, pipes burst risk rises, and frost appears on surfaces';
    if (v <= 15) return 'cool to mild conditions typical of early spring, autumn evenings, and refrigerated storage';
    if (v <= 25) return 'comfortable room-temperature range — the zone most indoor living happens in';
    if (v <= 37) return 'warm to body-temperature range — summer days, fevers, and hot drinks territory';
    if (v <= 60) return 'hot conditions — oven settings, hot tubs, and heat-wave weather';
    if (v <= 100) return 'very hot — industrial processes, boiling-adjacent temperatures, and extreme weather';
    return 'extreme heat — well above boiling point of water, seen in industrial and scientific contexts';
  }
  if (v <= -20) return 'polar-cold conditions — far below anything humans encounter without specialized gear';
  if (v <= 0) return 'freezing range — ice forms and frost appears on surfaces';
  if (v <= 40) return 'cool to mild conditions typical of spring and autumn';
  if (v <= 70) return 'comfortable room-temperature range — where most indoor living happens';
  if (v <= 90) return 'warm to hot — summer days, fevers, and hot beverages';
  if (v <= 110) return 'very hot — oven settings and heat-wave weather';
  return 'extreme heat — industrial and scientific temperature ranges';
}

function tableRows(val, dir) {
  const ladder = ladderFor(dir);
  const idx = ladder.indexOf(val);
  const start = idx === -1 ? Math.max(0, ladder.findIndex(x => x > val) - 3) : Math.max(0, idx - 2);
  const rows = ladder.slice(start, start + 5);
  return rows.map(v => {
    const r = convert(v, dir);
    return `        <tr><td>${fmt(v)} °${dir.toUpperCase()}</td><td>${fmt(r)} °${dir === 'c' ? 'F' : 'C'}</td></tr>`;
  }).join('\n');
}

function buildPage(val, dir) {
  const slug = slugFor(dir, val);
  const result = convert(val, dir);
  const fromUnit = dir === 'c' ? 'Celsius' : 'Fahrenheit';
  const toUnit = dir === 'c' ? 'Fahrenheit' : 'Celsius';
  const fromSym = dir === 'c' ? '°C' : '°F';
  const toSym = dir === 'c' ? '°F' : '°C';
  const valStr = fmt(val);
  const resStr = fmt(result);
  const ctx = contextText(val, dir);

  // related: 2 nearest same-dir siblings + reverse generic + generic pair page
  const sameDir = dir === 'c' ? cToF : fToC;
  const nearest = sameDir
    .filter(v => v !== val)
    .sort((a, b) => Math.abs(a - val) - Math.abs(b - val))
    .slice(0, 3)
    .map(v => ({ val: v, slug: slugFor(dir, v) }));
  const relLinks = [
    ...nearest.map(n => `<li><a href="../${n.slug}/index.html">${fmt(n.val)} ${fromSym} to °${toSym === '°F' ? 'F' : 'C'}</a> <span class="rel-desc">= ${fmt(convert(n.val, dir))} °${dir === 'c' ? 'F' : 'C'}</span></li>`),
    `<li><a href="../${dir === 'c' ? 'fahrenheit-to-celsius' : 'celsius-to-fahrenheit'}/index.html">°${toSym === '°F' ? 'F' : 'C'} to °${fromSym === '°C' ? 'C' : 'F'}</a> <span class="rel-desc">reverse conversion</span></li>`,
  ].join('\n      ');

  const title = `${valStr} °${fromSym === '°C' ? 'C' : 'F'} to °${toSym === '°F' ? 'F' : 'C'} = ${resStr}° - Instant Converter | Winarty`;
  const desc = `Convert ${valStr} degrees ${fromUnit} to ${toUnit}: ${valStr}${fromSym} = ${resStr}${toSym}. Instant, accurate, and free — works right in your browser.`;
  const h1 = `Convert ${valStr} Celsius to Fahrenheit`;
  // fix H1 for F->C pages
  const h1final = dir === 'c' ? h1 : `Convert ${valStr} Fahrenheit to Celsius`;
  const crumbName = `${valStr} °${fromSym === '°C' ? 'C' : 'F'} to °${toSym === 'F' ? 'F' : 'C'}`;

  const url = `${SITE}${BASE}/${slug}/`;

  const page = `<!DOCTYPE html>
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
  <title>${title}</title>
  <link rel="icon" type="image/png" href="../../../favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="../../../favicon.svg" />
  <link rel="shortcut icon" href="../../../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../../../apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="../../../site.webmanifest" />
  <meta name="description" content="${desc}" />
  <link rel="canonical" href="${url}" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Winarty ${valStr} °${fromSym === '°C' ? 'C' : 'F'} to °${toSym === 'F' ? 'F' : 'C'} Converter",
    "url": "${url}",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Any",
    "description": "${desc}",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "Calculators", "item": "https://winarty.com/calculators/" },
      { "@type": "ListItem", "position": 3, "name": "Unit Converter", "item": "https://winarty.com/calculators/unit-converter/" },
      { "@type": "ListItem", "position": 4, "name": "${crumbName}", "item": "${url}" }
    ]
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is ${valStr} degrees ${fromUnit} in ${toUnit}?",
        "acceptedAnswer": { "@type": "Answer", "text": "${valStr} degrees ${fromUnit} equals ${resStr} degrees ${toUnit}. The conversion uses the standard formula ${dir === 'c' ? '°F = (°C × 9/5) + 32' : '°C = (°F − 32) × 5/9'} and updates instantly in your browser." }
      },
      {
        "@type": "Question",
        "name": "Is this ${fromSym} to ${toSym} conversion accurate?",
        "acceptedAnswer": { "@type": "Answer", "text": "Yes — the result is computed with the exact mathematical conversion formula, so ${valStr}${fromSym} is precisely ${resStr}${toSym} with no rounding error beyond standard decimal display." }
      },
      {
        "@type": "Question",
        "name": "Is this temperature converter free?",
        "acceptedAnswer": { "@type": "Answer", "text": "Yes — Winarty's converter is completely free, requires no sign-up, and runs entirely in your browser so nothing you enter ever leaves your device." }
      }
    ]
  }
  </script>
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../../../styles.css">
</head>
<body>

  <div class="page">

    <!-- ===== Header ===== -->
    <header class="site-header">
      <a class="brand" href="../../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${valStr}°${fromSym === '°C' ? 'C' : 'F'} to °${toSym === 'F' ? 'F' : 'C'}</small>
        </span>
      </a>
      <div class="header-right">
        <a class="back-link" href="../index.html">&larr; All converters</a>
      </div>
    </header>

    <main>

      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="../../index.html">Calculators</a>
        <span class="sep">/</span>
        <a href="../index.html">Unit Converter</a>
        <span class="sep">/</span>
        <span class="current">${crumbName}</span>
      </nav>

      <h1 class="page-title">${h1final}</h1>
      <p class="page-subtitle">${valStr}${fromSym} equals <strong>${resStr}${toSym}</strong> — instant, accurate, and free.</p>

      <!-- ===== Converter ===== -->
      <section class="card tool-card" aria-label="${valStr} degrees ${fromUnit} to ${toUnit} converter">

        <label class="result-label" for="category-select">Category</label>
        <select id="category-select" class="text-input uc-category">
          <option value="length">Length</option>
          <option value="weight">Weight</option>
          <option value="temperature">Temperature</option>
          <option value="volume">Volume</option>
          <option value="storage">Digital Storage</option>
        </select>

        <div class="uc-row">
          <label class="result-label uc-label" for="input-value">From</label>
          <div class="uc-fields">
            <input id="input-value" class="text-input" type="number" step="any" placeholder="Enter value" aria-label="Value to convert" />
            <select id="from-unit" class="text-input uc-unit" aria-label="From unit"></select>
          </div>
        </div>

        <div class="uc-swap-row">
          <button id="btn-swap" class="uc-swap" type="button" aria-label="Swap units">⇄</button>
        </div>

        <div class="uc-row">
          <label class="result-label uc-label" for="output-value">To</label>
          <div class="uc-fields">
            <input id="output-value" class="text-input uc-result" type="text" readonly placeholder="Result" aria-label="Conversion result" />
            <select id="to-unit" class="text-input uc-unit" aria-label="To unit"></select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:10px;">
          <button id="btn-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <p class="tool-status" id="status" role="status"></p>
      </section>

      <!-- ===== Quick reference table ===== -->
      <section class="card market-card" aria-label="Conversion table">
        <h2>${valStr}${fromSym} to ${toSym} conversion table</h2>
        <table class="uc-table">
          <thead>
            <tr><th>Degrees ${fromUnit}</th><th>Degrees ${toUnit}</th></tr>
          </thead>
          <tbody>
${tableRows(val, dir)}
          </tbody>
        </table>
      </section>

      <!-- ===== SEO text ===== -->
      <section class="card market-card" aria-label="About this conversion">
        <h2>Converting ${valStr} degrees ${fromUnit} to ${toUnit}</h2>
        <p>${valStr} degrees ${fromUnit} is equal to <strong>${resStr} degrees ${toUnit}</strong>. That temperature represents ${ctx}. Whether you are checking weather reports, setting an oven, calibrating a thermostat, or doing a science assignment, this page gives you the exact answer instantly — no sign-up, no downloads, and your data never leaves your browser.</p>
        <p>The conversion uses the standard formula ${dir === 'c' ? '°F = (°C × 9/5) + 32' : '°C = (°F − 32) × 5/9'}. The °C and °F scales share the same increment size but different zero points and different sized degrees, which is why the formula has both a multiplier and an offset rather than a single ratio. For ${valStr}${fromSym}, the result is exactly ${resStr}${toSym} — try nearby values in the table above or type any number into the converter.</p>
      </section>

      <!-- ===== Related converters ===== -->
      <section class="card market-card" aria-label="Related converters">
        <h2>Related temperature conversions</h2>
        <ul class="uc-rel-list">
      ${relLinks}
        </ul>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>What is ${valStr} degrees ${fromUnit} in ${toUnit}?</h3>
        <p>${valStr} degrees ${fromUnit} equals ${resStr} degrees ${toUnit}. The conversion uses the standard formula ${dir === 'c' ? '°F = (°C × 9/5) + 32' : '°C = (°F − 32) × 5/9'} and updates instantly in your browser.</p>
        <h3>Is this ${fromSym} to ${toSym} conversion accurate?</h3>
        <p>Yes — the result is computed with the exact mathematical conversion formula, so ${valStr}${fromSym} is precisely ${resStr}${toSym} with no rounding error beyond standard decimal display.</p>
        <h3>Is this temperature converter free?</h3>
        <p>Yes — Winarty's converter is completely free, requires no sign-up, and runs entirely in your browser so nothing you enter ever leaves your device.</p>
      </section>

      <!-- ===== AD BANNER BOTTOM ===== -->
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

  <footer class="site-footer">
    <div class="footer-grid">
      <div class="footer-col footer-brand">
        <strong>Winarty</strong>
        <p>Free browser tools &amp; games — private, fast, and no sign-up required.</p>
      </div>
      <div class="footer-col">
        <h4>Categories</h4>
        <a href="../../../games/index.html">Games</a>
        <a href="../../../developer-tools/index.html">Developer Tools</a>
        <a href="../../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../../text-tools/index.html">Text Tools</a>
        <a href="../../index.html">Calculators</a>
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

  <script src="../script.js"></script>
  <script>
  /* Pre-configure this page's conversion pair */
  (function () {
    var cat = document.getElementById('category-select');
    cat.value = 'temperature';
    cat.dispatchEvent(new Event('change'));
    var f = document.getElementById('from-unit');
    var t = document.getElementById('to-unit');
    var i = document.getElementById('input-value');
    f.value = '${fromUnit}';
    t.value = '${toUnit}';
    i.value = '${valStr}';
    i.dispatchEvent(new Event('input'));
  })();
  </script>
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
</html>
`;

  const outDir = path.join(BASE, slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), page);
  return slug;
}

let count = 0;
for (const v of cToF) { buildPage(v, 'c'); count++; }
for (const v of fToC) { buildPage(v, 'f'); count++; }
console.log('generated', count, 'temperature matrix pages');
