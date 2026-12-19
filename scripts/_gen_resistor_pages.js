/* Generates the 10 programmatic resistor color-code pages for calculators/resistor-color-code/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'resistor-color-code');

/* digit 0-9 color names, multiplier powers -> color */
const DIGIT = ['black','brown','red','orange','yellow','green','blue','violet','gray','white'];
const MULT = { '-2':'silver','-1':'gold','0':'black','1':'brown','2':'red','3':'orange','4':'yellow','5':'green','6':'blue','7':'violet','8':'gray','9':'white' };

function digitsOf(n) { return String(n).split('').map(Number); }
function bands4(value) {
  // 2 sig digits + multiplier power + gold tolerance
  const s = String(Math.round(value * 100) / 100);
  // find sig digits and power: value = sig * 10^pow
  let pow = 0;
  let sig = value;
  while (sig >= 100) { sig /= 10; pow++; }
  while (sig < 10) { sig *= 10; pow--; }
  sig = Math.round(sig);
  const ds = digitsOf(sig); // [d1, d2] (sig is 10..99)
  return [DIGIT[ds[0]], DIGIT[ds[1]], MULT[String(pow)], 'gold'];
}
function bands5(value) {
  let pow = 0, sig = value;
  while (sig >= 1000) { sig /= 10; pow++; }
  while (sig < 100) { sig *= 10; pow--; }
  sig = Math.round(sig);
  const ds = digitsOf(sig); // 3 digits
  return [DIGIT[ds[0]], DIGIT[ds[1]], DIGIT[ds[2]], MULT[String(pow)], 'brown'];
}
const COLOR_LABEL = { black:'Black',brown:'Brown',red:'Red',orange:'Orange',yellow:'Yellow',green:'Green',blue:'Blue',violet:'Violet',gray:'Grey',white:'White',gold:'Gold',silver:'Silver' };

const RES = [
  { slug:'1k-resistor-color-code', value:1000, disp:'1kΩ', name:'1k', use:'pull-ups, voltage dividers, LED current limiting and general-purpose circuits' },
  { slug:'10k-resistor-color-code', value:10000, disp:'10kΩ', name:'10k', use:'pull-ups on logic lines, sensor dividers and biasing networks' },
  { slug:'220-ohm-resistor-color-code', value:220, disp:'220Ω', name:'220', use:'LED series resistors on 5V and current limiting in general' },
  { slug:'4.7k-resistor-color-code', value:4700, disp:'4.7kΩ', name:'4.7k', use:'I2C pull-ups, voltage dividers and feedback networks' },
  { slug:'100-ohm-resistor-color-code', value:100, disp:'100Ω', name:'100', use:'termination resistors, current sensing and low-value current limiting' },
  { slug:'330-ohm-resistor-color-code', value:330, disp:'330Ω', name:'330', use:'LED drivers on 3.3–5V logic and general current limiting' },
  { slug:'470-ohm-resistor-color-code', value:470, disp:'470Ω', name:'470', use:'LED series resistors and pull-down/pull-up networks' },
  { slug:'2.2k-resistor-color-code', value:2200, disp:'2.2kΩ', name:'2.2k', use:'voltage dividers, transistor biasing and sensor interfaces' },
  { slug:'1m-resistor-color-code', value:1e6, disp:'1MΩ', name:'1M', use:'high-impedance pull-ups, bleeder resistors and electrometer circuits' },
  { slug:'10-ohm-resistor-color-code', value:10, disp:'10Ω', name:'10', use:'current sensing shunts, fusible resistors and low-value damping' }
];

function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

const TOOL_MARKUP = `
        <div class="rc-controls">
          <div>
            <label class="result-label" for="rc-bands">Number of Bands</label>
            <select id="rc-bands" class="text-input" aria-label="Number of bands">
              <option value="4">4-Band</option>
              <option value="5">5-Band</option>
              <option value="6">6-Band</option>
            </select>
          </div>
        </div>

        <div id="rc-band-selects" class="rc-band-selects"></div>

        <div class="rc-preview-wrap">
          <div class="rc-resistor" id="rc-resistor" aria-hidden="true"></div>
          <div class="rc-legend" id="rc-legend"></div>
        </div>

        <div class="vr-output-grid" id="rc-results">
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Resistance</div>
            <div class="vr-card-value" id="rc-resistance">—</div>
            <div class="vr-card-sub" id="rc-resistance-sub"></div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Tolerance</div>
            <div class="vr-card-value" id="rc-tolerance">—</div>
            <div class="vr-card-sub">of nominal value</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Temp Coefficient</div>
            <div class="vr-card-value" id="rc-tempcoeff">—</div>
            <div class="vr-card-sub">ppm/°C</div>
          </div>
        </div>

        <p class="tool-status" id="rc-status" role="status"></p>`;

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
    "name": "Winarty ${p.disp} Resistor Color Code",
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
      { "@type": "ListItem", "position": 3, "name": "Resistor Color Code", "item": "https://winarty.com/calculators/resistor-color-code/" },
      { "@type": "ListItem", "position": 4, "name": "${p.disp}", "item": "${url}" }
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
          <small>${p.disp} Color Code</small>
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
        <a href="../index.html">Resistor Color Code</a>
        <span class="sep">/</span>
        <span class="current">${p.disp}</span>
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
      <li><a href="../index.html">Resistor Color Code</a></li>
      <li><a href="../../ohms-law-calculator/index.html">Ohm's Law Calculator</a></li>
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

  <script>window.RC_BANDS = null; window.RC_B1 = null; window.RC_B2 = null; window.RC_B3 = null; window.RC_B4 = null; window.RC_B5 = null; window.RC_B6 = null;</script>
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

const GENERIC_FAQ = (disp, value) => [
  [`What color bands make a ${disp} resistor?`, `A standard 4-band ${disp} uses ${bands4(value).map(c=>COLOR_LABEL[c]).join(', ')}. The 5-band precision version uses ${bands5(value).map(c=>COLOR_LABEL[c]).join(', ')}.`],
  [`What is a ${disp} resistor used for?`, `The ${disp} value appears constantly in electronics — pull-ups, LED current limiting, voltage dividers and biasing. Its tolerance band tells you the actual value can vary by that percentage.`],
  [`How do I identify a ${disp} resistor in a circuit?`, `Read the bands left to right (the tolerance band is usually slightly separated). Match each color to its digit, apply the multiplier, then read the tolerance band — this calculator renders the exact band layout for you.`]
];

for (const r of RES) {
  const url = `https://winarty.com/calculators/resistor-color-code/${r.slug}/`;
  const title = `${r.disp} Resistor Color Code Calculator | Winarty`;
  const desc = `${r.disp} resistor color code: 4-band and 5-band band sequences, interactive decoder with visual preview. Free and instant.`;
  const b4 = bands4(r.value), b5 = bands5(r.value);
  const b4names = b4.map(c => COLOR_LABEL[c]).join(', ');
  const b5names = b5.map(c => COLOR_LABEL[c]).join(', ');
  const faqs = GENERIC_FAQ(r.disp, r.value);
  const p = { ...r, faqs };

  const preset = `window.RC_BANDS = 4; ${b4.map((c,i)=>`window.RC_B${i+1} = '${c}';`).join(' ')}`;

  const html = PAGE_CHROME.head(p, url, title, desc)
    + PAGE_CHROME.header(p)
    + `
      <h1 class="page-title">${r.disp} Resistor Color Code Calculator</h1>
      <p class="page-subtitle">${r.disp} bands: ${b4names}. Switch to 5-band for the precision version.</p>

      <section class="card tool-card" aria-label="${r.disp} resistor color code calculator">
${TOOL_MARKUP}
      </section>

      <section class="card market-card" aria-label="${r.disp} color code bands">
        <h2>${r.disp} color code bands</h2>
        <table class="conv-table">
          <thead><tr><th>Type</th><th>Band 1</th><th>Band 2</th><th>Band 3</th><th>Band 4</th><th>Band 5</th></tr></thead>
          <tbody>
            <tr><td><strong>4-Band</strong> (±5%)</td><td>${COLOR_LABEL[b4[0]]}</td><td>${COLOR_LABEL[b4[1]]}</td><td>${COLOR_LABEL[b4[2]]}</td><td>${COLOR_LABEL[b4[3]]}</td><td>—</td></tr>
            <tr><td><strong>5-Band</strong> (±1%)</td><td>${COLOR_LABEL[b5[0]]}</td><td>${COLOR_LABEL[b5[1]]}</td><td>${COLOR_LABEL[b5[2]]}</td><td>${COLOR_LABEL[b5[3]]}</td><td>${COLOR_LABEL[b5[4]]}</td></tr>
          </tbody>
        </table>
        <p class="conv-table-note">4-band: ${b4names}. 5-band: ${b5names}.</p>
      </section>

      <section class="card market-card" aria-label="About ${r.disp} resistors">
        <h2>What is a ${r.disp} resistor used for?</h2>
        <p>A ${r.disp} resistor is one of the most common values in electronics, appearing in ${r.use}. In a typical 4-band part the bands are ${b4names} — the last band (gold) marks ±5% tolerance, meaning the actual resistance can vary by 50Ω either way at 1kΩ. The calculator above renders the physical resistor so you can verify band order at a glance.</p>
        <p>When precision matters — say in a voltage divider or analog sensor circuit — the 5-band version (${b5names}) gives you three significant digits at ±1% tolerance. The temp coefficient band on 6-band parts adds stability data for precision references. Always check the band spacing: the tolerance band is usually slightly wider-separated from the others.</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${faqs.map(([q,a])=>`        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>
`
    + PAGE_CHROME.tail.replace(
      'window.RC_BANDS = null; window.RC_B1 = null; window.RC_B2 = null; window.RC_B3 = null; window.RC_B4 = null; window.RC_B5 = null; window.RC_B6 = null;',
      preset
    );

  const dir = path.join(BASE, r.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', r.slug, '| 4b:', b4names, '| 5b:', b5names);
}
console.log('done:', RES.length, 'pages');
