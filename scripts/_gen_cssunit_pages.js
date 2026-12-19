/* Generates the 10 programmatic CSS unit pair pages for developer-tools/css-unit-converter/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'developer-tools', 'css-unit-converter');
const BASEPX = 16;

function toPx(v, u) { switch (u) { case 'px': return v; case 'rem': case 'em': return v * BASEPX; case 'pt': return v / 0.75; case '%': return v / 100 * BASEPX; } }
function fromPx(px, u) { switch (u) { case 'px': return px; case 'rem': case 'em': return px / BASEPX; case 'pt': return px * 0.75; case '%': return px / BASEPX * 100; } }
function fmt(n) { return parseFloat(n.toFixed(4)).toString(); }

// sample input values per unit for the static tables
const SAMPLES = {
  px:  [8, 12, 14, 16, 20, 24, 32],
  rem: [0.5, 0.75, 0.875, 1, 1.25, 1.5, 2],
  em:  [0.5, 0.75, 0.875, 1, 1.25, 1.5, 2],
  pt:  [6, 9, 12, 18, 24, 36],
  '%':  [50, 75, 100, 125, 150, 200]
};

function buildTable(from, to) {
  const rows = SAMPLES[from].map((v) => {
    const r = fromPx(toPx(v, from), to);
    return `          <tr><td>${fmt(v)}${from}</td><td>${fmt(r)}${to}</td></tr>`;
  }).join('\n');
  return `        <p class="conv-table-note">Conversions below assume a <strong>${BASEPX}px</strong> base font size. Change the base in the converter for your project.</p>
        <table class="conv-table">
          <thead><tr><th>${from}</th><th>${to}</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table>`;
}

const PAIRS = [
  {
    slug: 'px-to-rem', from: 'px', to: 'rem', fromLabel: 'PX', toLabel: 'REM',
    p1: 'Converting pixels to rem is the most common CSS unit translation developers make. px is an absolute unit — a pixel is always a pixel — while rem is relative to the root font size (16px by default). The conversion is simple division: divide the px value by your base font size. 16px becomes 1rem, 24px becomes 1.5rem, 8px becomes 0.5rem.',
    p2: 'The reason to bother is accessibility: when users increase their browser\'s default font size for readability, rem-based layouts scale proportionally while px layouts stay frozen. Modern CSS frameworks like Tailwind, Bootstrap 5 and most design systems default to rem for font sizes and spacing for exactly this reason. Keep px for things that must stay fixed — borders, shadows, and precise icon dimensions.',
    faq: [
      ['How do I convert px to rem?', 'Divide the pixel value by your base font size (usually 16). 16px ÷ 16 = 1rem, 32px ÷ 16 = 2rem.'],
      ['Is rem better than px?', 'For font sizes and spacing, yes — rem respects user font-size preferences, improving accessibility. px is better for fixed elements like borders and shadows.'],
      ['What if my base font size isn\'t 16px?', 'Set the base font size in the converter to match your project\'s root font-size — the math adjusts automatically.']
    ]
  },
  {
    slug: 'rem-to-px', from: 'rem', to: 'px', fromLabel: 'REM', toLabel: 'PX',
    p1: 'Converting rem back to px is multiplication: multiply the rem value by your root font size. At the default 16px base, 1rem = 16px, 1.5rem = 24px, 0.5rem = 8px. This is the calculation you\'ll need when translating design mockups (usually in px) into rem-based CSS, or when debugging why a rem value renders at a specific pixel size.',
    p2: 'Remember that rem is relative — if your project sets html { font-size: 20px }, then 1rem = 20px, not 16px. Always check your root font size before converting. The converter above lets you set any base so you can match your project exactly rather than assuming the browser default.',
    faq: [
      ['How many px is 1rem?', '16px at the default browser setting. If your CSS sets a different root font size, 1rem equals that value instead.'],
      ['How do I convert rem to px?', 'Multiply the rem value by your base font size. 2rem × 16 = 32px.'],
      ['Why does my rem value look different than expected?', 'Your root font size probably isn\'t 16px — check html { font-size } in your CSS or the user\'s browser settings.']
    ]
  },
  {
    slug: 'px-to-em', from: 'px', to: 'em', fromLabel: 'PX', toLabel: 'EM',
    p1: 'Converting px to em divides by the parent element\'s font size — but for top-level calculations, most developers treat em like rem and divide by the base font size (16px default). 16px = 1em, 24px = 1.5em, 8px = 0.5em. This approximation works because em and rem coincide when the parent font size equals the root size.',
    p2: 'The danger with em is compounding: nested elements with em font sizes multiply each other (a 1.2em inside a 1.2em becomes 1.44× the root). For predictable layouts, rem is safer. Use em only when you intentionally want sizing relative to a specific parent — like padding inside a component that scales with its own font size.',
    faq: [
      ['How do I convert px to em?', 'Divide by the relevant font size — usually the base (16px) for simple cases: 16px ÷ 16 = 1em.'],
      ['What\'s the difference between em and rem?', 'em is relative to the parent element\'s font size; rem is relative to the root. em can compound in nested layouts, rem cannot.'],
      ['When should I use em over rem?', 'Use em for component-scoped scaling — e.g., padding inside a button that should grow with the button\'s own font size.']
    ]
  },
  {
    slug: 'em-to-px', from: 'em', to: 'px', fromLabel: 'EM', toLabel: 'PX',
    p1: 'Converting em to px means multiplying by the font size the em is relative to. For a simple case with a 16px base: 1em = 16px, 1.5em = 24px, 0.5em = 8px. But unlike rem, em depends on context — the same 1em inside a 20px parent equals 20px, not 16px.',
    p2: 'This context-dependence is why em-to-px conversions in real projects require knowing the parent chain. This converter assumes a 16px base for simplicity — set it to your parent font size for accurate results. If you\'re debugging em sizing issues, remember that every nested em multiplies: three levels of 1.2em produce 1.728× the root size.',
    faq: [
      ['How many px is 1em?', 'It depends on the parent font size — 16px only if the parent is 16px. This converter assumes a 16px base.'],
      ['How do I convert em to px?', 'Multiply the em value by the parent\'s font size in pixels. 2em in a 16px context = 32px.'],
      ['Why is my em sizing inconsistent?', 'em compounds through nested elements — each level multiplies the previous. Check the full parent chain for font-size declarations.']
    ]
  },
  {
    slug: 'px-to-pt', from: 'px', to: 'pt', fromLabel: 'PX', toLabel: 'PT',
    p1: 'Converting px to pt bridges screen and print: CSS pixels are based on 96 DPI (dots per inch), while points are print units at 72 per inch. The conversion is multiply by 0.75 — 16px = 12pt, 32px = 24pt, 12px = 9pt. This matters when writing print stylesheets or translating screen designs into print-ready dimensions.',
    p2: 'The 96/72 relationship comes from CSS defining 1in = 96px and typography defining 1pt = 1/72in. In practice, most web-to-print workflows specify pt values directly in @media print rules or use pt-native design tools. Keep in mind that pt on screen can render slightly differently across browsers, so px remains safer for screen-only styles.',
    faq: [
      ['How do I convert px to pt?', 'Multiply by 0.75: 16px × 0.75 = 12pt. This comes from 96px = 72pt at standard resolution.'],
      ['When do I need pt in CSS?', 'For print stylesheets — pt is the native unit for print typography. Screen designs typically stay in px or rem.'],
      ['Is 12pt the same as 16px?', 'Yes — 12pt = 16px at standard 96 DPI. They\'re the same physical size expressed in different units.']
    ]
  },
  {
    slug: 'pt-to-px', from: 'pt', to: 'px', fromLabel: 'PT', toLabel: 'PX',
    p1: 'Converting pt to px divides by 0.75 — the inverse of px-to-pt. 12pt = 16px, 24pt = 32px, 9pt = 12px. You\'ll need this when translating print specifications (business cards, brochures, book layouts) into screen CSS, or when a designer hands you pt measurements that need to become pixels.',
    p2: 'The conversion assumes standard 96 DPI screen resolution — the CSS reference pixel. On high-DPI displays (Retina, 4K monitors), the physical size differs but the CSS pixel math stays the same. For print work, remember that pt values are absolute physical units: 12pt is always 1/6 inch regardless of screen.',
    faq: [
      ['How do I convert pt to px?', 'Divide by 0.75: 12pt ÷ 0.75 = 16px.'],
      ['What is 1pt in pixels?', '1pt = 1.333px (or 4/3 px) at standard 96 DPI.'],
      ['Why do designers use pt?', 'pt is the standard unit for print — it maps directly to physical inches (72pt = 1in), making print layouts predictable across devices.']
    ]
  },
  {
    slug: 'rem-to-pt', from: 'rem', to: 'pt', fromLabel: 'REM', toLabel: 'PT',
    p1: 'Converting rem to pt is a two-step journey through pixels: rem → px (multiply by base font size) → pt (multiply by 0.75). At a 16px base, 1rem = 16px = 12pt, 1.5rem = 24px = 18pt. This conversion matters for teams bridging web designs and print deliverables — or for developers writing print media queries who think in rem but need pt.',
    p2: 'Because rem is relative and pt is absolute, this conversion only produces fixed values for a given base size. If your root font size changes, the pt equivalent changes too — which is usually what you want (consistent scaling) but worth remembering when print output must match screen exactly.',
    faq: [
      ['How do I convert rem to pt?', 'First convert rem to px (× base font size), then px to pt (× 0.75). At 16px base: 1rem → 16px → 12pt.'],
      ['Is 1rem equal to 12pt?', 'Only at a 16px root font size — 1rem = 16px = 12pt. Change the base and the equivalence shifts.'],
      ['When would I need rem to pt?', 'When translating web-based designs into print specifications, or writing @media print rules in a rem-based codebase.']
    ]
  },
  {
    slug: 'pt-to-rem', from: 'pt', to: 'rem', fromLabel: 'PT', toLabel: 'REM',
    p1: 'Converting pt to rem goes pt → px → rem: divide pt by 0.75 to get px, then divide px by base font size to get rem. At 16px base, 12pt = 16px = 1rem, 18pt = 24px = 1.5rem. This is the conversion print designers need when their pt-based layouts must become responsive web CSS.',
    p2: 'The result is only as stable as your base font size assumption — pt values are absolute while rem floats with user preferences. A 12pt heading becomes 1rem, which renders at 16px for most users but 20px for someone who enlarged their browser font. That\'s usually desirable for accessibility, but verify print-critical dimensions separately.',
    faq: [
      ['How do I convert pt to rem?', 'Divide pt by 0.75 to get px, then divide by base font size. At 16px base: 12pt → 16px → 1rem.'],
      ['What is 12pt in rem?', '1rem at the default 16px base — since 12pt = 16px.'],
      ['Does pt to rem conversion stay fixed?', 'No — pt is absolute, rem is relative. The rem value assumes a base; actual rendering depends on the user\'s font settings.']
    ]
  },
  {
    slug: 'em-to-rem', from: 'em', to: 'rem', fromLabel: 'EM', toLabel: 'REM',
    p1: 'Converting em to rem is technically 1:1 at the same base — 1em = 1rem when the parent font size equals the root font size. This converter treats them as equivalent, which is the standard simplification: 0.5em = 0.5rem, 1.25em = 1.25rem, 2em = 2rem.',
    p2: 'The real difference is contextual: em resolves against the parent element\'s font-size while rem always uses the root. In deeply nested components, em values can drift far from their rem equivalents due to compounding. If you\'re standardizing a codebase, converting em to rem is usually the right move — it eliminates the compounding surprises while keeping the same visual size at the top level.',
    faq: [
      ['Is 1em the same as 1rem?', 'Only when the parent font size equals the root size. In nested layouts they diverge — em compounds, rem doesn\'t.'],
      ['Should I convert em to rem?', 'Generally yes for font sizes and spacing — rem is more predictable. Keep em only for intentional component-relative scaling.'],
      ['What does this converter assume for em to rem?', 'A 1:1 ratio with a consistent base — the standard simplification. Real-world em values depend on their parent context.']
    ]
  },
  {
    slug: 'rem-to-em', from: 'rem', to: 'em', fromLabel: 'REM', toLabel: 'EM',
    p1: 'Converting rem to em is the inverse of em-to-rem — also 1:1 at a consistent base: 1rem = 1em, 1.5rem = 1.5em, 0.75rem = 0.75em. The conversion is trivial because both are font-size-relative units; they only differ in what they\'re relative *to* (root vs parent).',
    p2: 'You\'d convert rem to em when building self-contained components that should scale with their own context rather than the page root — a button whose padding grows with its own font-size, for example. Most design systems prefer rem everywhere for predictability, but em still earns its place in component-scoped typography and spacing.',
    faq: [
      ['Is 1rem the same as 1em?', 'At the top level with matching base sizes, yes — 1:1. In nested contexts, em resolves differently due to parent font sizes.'],
      ['When should I use em instead of rem?', 'For component-internal scaling — padding, margins or font sizes that should respond to the component\'s own font size rather than the page root.'],
      ['Does this converter handle em compounding?', 'No — it uses the standard 1:1 simplification. Real em values depend on the full parent chain, which CSS resolves at render time.']
    ]
  }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const TOOL_MARKUP = (from, to) => `
        <div class="cu-grid">
          <div>
            <label class="result-label" for="cu-value">Value</label>
            <input id="cu-value" class="text-input" type="number" step="any" value="16" aria-label="Value to convert" />
          </div>
          <div>
            <label class="result-label" for="cu-from">From Unit</label>
            <select id="cu-from" class="text-input" aria-label="From unit"></select>
          </div>
          <div>
            <label class="result-label" for="cu-to">To Unit</label>
            <select id="cu-to" class="text-input" aria-label="To unit"></select>
          </div>
          <div>
            <label class="result-label" for="cu-base">Base Font Size (px)</label>
            <input id="cu-base" class="text-input" type="number" min="1" step="any" value="16" aria-label="Base font size in pixels" />
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="cu-btn" class="btn btn-primary" type="button">Convert</button>
          <button id="cu-swap" class="btn btn-secondary" type="button">⇄ Swap Units</button>
        </div>

        <div id="cu-result" class="cu-result" hidden>
          <div class="cu-result-value" id="cu-out">—</div>
          <div class="cu-result-formula" id="cu-formula"></div>
        </div>

        <p class="tool-status" id="cu-status" role="status"></p>`;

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
    "name": "Winarty ${p.fromLabel} to ${p.toLabel} CSS Unit Converter",
    "url": "${url}",
    "applicationCategory": "DeveloperApplication",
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
      { "@type": "ListItem", "position": 2, "name": "Developer Tools", "item": "https://winarty.com/developer-tools/" },
      { "@type": "ListItem", "position": 3, "name": "CSS Unit Converter", "item": "https://winarty.com/developer-tools/css-unit-converter/" },
      { "@type": "ListItem", "position": 4, "name": "${p.fromLabel} to ${p.toLabel}", "item": "${url}" }
    ]
  }
  </script>
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</head>
<body>`,

  header: (from, to) => `
  <div class="page">
    <header class="site-header">
      <a class="brand" href="../../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${from} to ${to}</small>
        </span>
      </a>
      <div class="header-right">
        <a class="back-link" href="../../index.html">&larr; Developer Tools</a>
      </div>
    </header>

    <main>
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="../../index.html">Developer Tools</a>
        <span class="sep">/</span>
        <a href="../index.html">CSS Unit Converter</a>
        <span class="sep">/</span>
        <span class="current">${from} to ${to}</span>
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
      <li><a href="../index.html">CSS Unit Converter</a></li>
      <li><a href="../../json-formatter/index.html">JSON Formatter</a></li>
      <li><a href="../../regex-tester/index.html">Regex Tester</a></li>
      <li><a href="../../base64-encoder/index.html">Base64 Encoder</a></li>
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
        <a href="../../index.html">Developer Tools</a>
        <a href="../../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../../text-tools/index.html">Text Tools</a>
        <a href="../../../calculators/index.html">Calculators</a>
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

  <script>window.CSSU_FROM = '${''}'; window.CSSU_TO = '';</script>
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

for (const p of PAIRS) {
  const url = `https://winarty.com/developer-tools/css-unit-converter/${p.slug}/`;
  const title = `Free ${p.fromLabel} to ${p.toLabel} CSS Converter - Exact Formula | Winarty`;
  const desc = `Convert ${p.from} to ${p.to} instantly. See the exact formula, a conversion table at ${BASEPX}px base, and when to use each CSS unit. Free, private.`;
  const h1 = `${p.fromLabel} to ${p.toLabel} Converter`;
  const table = buildTable(p.from, p.to);

  const html = PAGE_CHROME.head(p, url, title, desc)
    + PAGE_CHROME.header(p.fromLabel, p.toLabel)
    + `
      <h1 class="page-title">${h1}</h1>
      <p class="page-subtitle">Convert CSS ${p.from} values to ${p.to} — set your base font size and see the exact formula.</p>

      <section class="card tool-card" aria-label="${h1}">
${TOOL_MARKUP(p.from, p.to)}
      </section>

      <section class="card market-card" aria-label="${p.from} to ${p.to} conversion table">
        <h2>${p.fromLabel} to ${p.toLabel} conversion table</h2>
${table}
      </section>

      <section class="card market-card" aria-label="About ${p.from} to ${p.to}">
        <h2>Converting ${p.from} to ${p.to}</h2>
        <p>${p.p1}</p>
        <p>${p.p2}</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${p.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>
`
    + PAGE_CHROME.tail.replace(
      "window.CSSU_FROM = ''; window.CSSU_TO = '';",
      `window.CSSU_FROM = '${p.from}'; window.CSSU_TO = '${p.to}';`
    );

  const dir = path.join(BASE, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', p.slug);
}
console.log('done:', PAIRS.length, 'pages');
