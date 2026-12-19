/* Generates 42 VAT/GST country sub-pages under calculators/vat-calculator/ */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'calculators', 'vat-calculator');

/* name, slug, rate, gstFlag, region, note */
const COUNTRIES = [
  ['Austria','austria-vat-calculator',20,false,'EU_WEST','Austria\'s standard VAT rate is 20%, with reduced rates of 10% and 13% for food, books, cultural events and public transport.'],
  ['Belgium','belgium-vat-calculator',21,false,'EU_WEST','Belgium\'s standard VAT is 21% — the second-highest in the EU — with reduced rates of 6% and 12% for food, books and hospitality.'],
  ['Bulgaria','bulgaria-vat-calculator',20,false,'EU_EAST','Bulgaria\'s standard VAT rate is 20%, with a reduced 9% rate for tourism services and books.'],
  ['Croatia','croatia-vat-calculator',25,false,'EU_SOUTH','Croatia has the EU\'s second-highest standard VAT rate at 25%, with reduced rates of 5% and 13% for food and hospitality.'],
  ['Cyprus','cyprus-vat-calculator',19,false,'EU_SOUTH','Cyprus charges a standard VAT rate of 19%, with reduced rates of 5% and 9% for food, books and tourism services.'],
  ['Czech Republic','czech-republic-vat-calculator',21,false,'EU_EAST','The Czech Republic\'s standard VAT rate is 21%, with a reduced 12% rate for food and certain services.'],
  ['Denmark','denmark-vat-calculator',25,false,'EU_NORTH','Denmark\'s standard VAT rate is 25% — among the highest in Europe — and it applies to nearly all goods and services with few exemptions.'],
  ['Estonia','estonia-vat-calculator',22,false,'EU_NORTH','Estonia\'s standard VAT rate is 22%, with reduced rates of 9% and 13% for food, books and accommodation.'],
  ['Finland','finland-vat-calculator',25.5,false,'EU_NORTH','Finland raised its standard VAT rate to 25.5% in 2024 — the highest in the EU — with reduced rates of 10% and 14% for food and culture.'],
  ['France','france-vat-calculator',20,false,'EU_WEST','France\'s standard VAT (TVA) is 20%. Reduced rates of 5.5% and 10% apply to specific categories.'],
  ['Germany','germany-vat-calculator',19,false,'EU_WEST','Germany\'s standard VAT (Mehrwertsteuer) is 19%. A reduced rate of 7% applies to food, books, and newspapers.'],
  ['Greece','greece-vat-calculator',24,false,'EU_SOUTH','Greece\'s standard VAT rate is 24%, with reduced rates of 6% and 13% for food, books and tourism.'],
  ['Hungary','hungary-vat-calculator',27,false,'EU_EAST','Hungary has the highest standard VAT rate in the EU at 27%, though reduced rates of 5% and 18% apply to food and other essentials.'],
  ['Ireland','ireland-vat-calculator',23,false,'ISLANDS','Ireland\'s standard VAT rate is 23%, with a reduced 13.5% rate for restaurants and a 9% rate for accommodation.'],
  ['Italy','italy-vat-calculator',22,false,'EU_SOUTH','Italy\'s standard VAT (IVA) rate is 22%, with reduced rates of 4% and 10% for food, books and medical supplies.'],
  ['Latvia','latvia-vat-calculator',21,false,'EU_NORTH','Latvia\'s standard VAT rate is 21%, with a reduced 12% rate for food, medicine and books.'],
  ['Lithuania','lithuania-vat-calculator',21,false,'EU_NORTH','Lithuania\'s standard VAT rate is 21%, with reduced rates of 5%, 9% and 21% depending on the product category.'],
  ['Luxembourg','luxembourg-vat-calculator',17,false,'EU_WEST','Luxembourg has the EU\'s lowest standard VAT rate at 17%, with reduced rates of 3% and 7% for food and books.'],
  ['Malta','malta-vat-calculator',18,false,'EU_SOUTH','Malta\'s standard VAT rate is 18%, with reduced rates of 5% and 7% for food, hospitality and printed matter.'],
  ['Netherlands','netherlands-vat-calculator',21,false,'EU_WEST','The Netherlands\' standard VAT rate is 21%, with a reduced 9% rate for food, books and cultural events.'],
  ['Poland','poland-vat-calculator',23,false,'EU_EAST','Poland\'s standard VAT rate is 23%, with reduced rates of 5% and 8% for food and children\'s products.'],
  ['Portugal','portugal-vat-calculator',23,false,'EU_SOUTH','Portugal\'s standard VAT rate is 23%, with reduced rates of 6% and 13% for food and hospitality.'],
  ['Romania','romania-vat-calculator',19,false,'EU_EAST','Romania\'s standard VAT rate is 19%, with reduced rates of 5% and 9% for food and medicines.'],
  ['Slovakia','slovakia-vat-calculator',23,false,'EU_EAST','Slovakia\'s standard VAT rate is 23%, with reduced rates of 10% and 20% for food and hospitality.'],
  ['Slovenia','slovenia-vat-calculator',22,false,'EU_SOUTH','Slovenia\'s standard VAT rate is 22%, with a reduced 9.5% rate for food, books and cultural services.'],
  ['Spain','spain-vat-calculator',21,false,'EU_SOUTH','Spain\'s standard VAT (IVA) rate is 21%, with reduced rates of 10% and 4% for food, books and medicines.'],
  ['Sweden','sweden-vat-calculator',25,false,'EU_NORTH','Sweden\'s standard VAT rate is 25%, with reduced rates of 6% and 12% for food, books and passenger transport.'],
  ['United Kingdom','uk-vat-calculator',20,false,'ISLANDS','The UK\'s standard VAT is 20%, with a reduced 5% rate for home energy and a zero rate for most food.'],
  ['Switzerland','switzerland-vat-calculator',8.1,false,'EURASIA','Switzerland\'s standard VAT rate is 8.1%, with a reduced 2.6% rate for food, books and medicines.'],
  ['Norway','norway-vat-calculator',25,false,'EU_NORTH','Norway\'s standard VAT rate is 25% — matching the EU\'s highest — with a reduced 15% rate for food and a 12% rate for transport.'],
  ['Australia','australia-gst-calculator',10,true,'OCEANIA','Australia\'s Goods and Services Tax is 10%. Most basic food, health and education items are GST-free.'],
  ['New Zealand','new-zealand-gst-calculator',15,true,'OCEANIA','New Zealand\'s GST is 15%, applied broadly to most goods and services with limited exemptions.'],
  ['Canada','canada-gst-calculator',5,true,'AMERICAS','Canada\'s GST is 5% federally, but most provinces add their own HST or PST — combined rates range from 5% to 15%.'],
  ['Japan','japan-consumption-tax-calculator',10,false,'EAST_ASIA','Japan\'s consumption tax is 10% on most goods, with a reduced 8% rate for food and non-alcoholic beverages.'],
  ['South Korea','south-korea-vat-calculator',10,false,'EAST_ASIA','South Korea\'s VAT rate is 10%, applied uniformly to most goods and services.'],
  ['Singapore','singapore-gst-calculator',9,true,'EAST_ASIA','Singapore\'s GST is 9%, with no reduced rates — it applies broadly to most goods and services.'],
  ['UAE','uae-vat-calculator',5,false,'MIDDLE_EAST','The UAE introduced a 5% VAT in 2018, with exemptions for essentials like food, healthcare and education.'],
  ['Saudi Arabia','saudi-arabia-vat-calculator',15,false,'MIDDLE_EAST','Saudi Arabia\'s VAT rate is 15% — tripled from 5% in 2020 — with exemptions for essentials.'],
  ['South Africa','south-africa-vat-calculator',15,false,'AFRICA','South Africa\'s VAT rate is 15%, recently raised from 14%, with zero-rating for basic food staples.'],
  ['Mexico','mexico-vat-calculator',16,false,'AMERICAS','Mexico\'s VAT rate is 16%, one of the highest in Latin America, applied to most goods and services.'],
  ['Turkey','turkey-vat-calculator',20,false,'EURASIA','Turkey\'s standard VAT rate is 20%, with reduced rates of 1% and 10% applied to essentials like food and medicine.'],
  ['India','india-gst-calculator',18,true,'SOUTH_ASIA','India\'s GST is 18% for most goods, with reduced slabs of 5%, 12% and 28% for different categories.']
];

const REGIONS = {
  EU_WEST: ['germany-vat-calculator','france-vat-calculator','netherlands-vat-calculator','belgium-vat-calculator','luxembourg-vat-calculator','austria-vat-calculator'],
  EU_NORTH: ['denmark-vat-calculator','sweden-vat-calculator','finland-vat-calculator','norway-vat-calculator','estonia-vat-calculator','latvia-vat-calculator','lithuania-vat-calculator'],
  EU_SOUTH: ['italy-vat-calculator','spain-vat-calculator','portugal-vat-calculator','greece-vat-calculator','cyprus-vat-calculator','malta-vat-calculator','croatia-vat-calculator','slovenia-vat-calculator'],
  EU_EAST: ['poland-vat-calculator','czech-republic-vat-calculator','slovakia-vat-calculator','hungary-vat-calculator','romania-vat-calculator','bulgaria-vat-calculator'],
  ISLANDS: ['ireland-vat-calculator','uk-vat-calculator'],
  OCEANIA: ['australia-gst-calculator','new-zealand-gst-calculator'],
  AMERICAS: ['canada-gst-calculator','mexico-vat-calculator'],
  EAST_ASIA: ['japan-consumption-tax-calculator','south-korea-vat-calculator','singapore-gst-calculator'],
  SOUTH_ASIA: ['india-gst-calculator'],
  MIDDLE_EAST: ['uae-vat-calculator','saudi-arabia-vat-calculator'],
  AFRICA: ['south-africa-vat-calculator'],
  EURASIA: ['turkey-vat-calculator','switzerland-vat-calculator']
};
const SLUG_REGION = {};
Object.keys(REGIONS).forEach(r => REGIONS[r].forEach(s => SLUG_REGION[s] = r));
const MAJORS = ['germany-vat-calculator','france-vat-calculator','uk-vat-calculator','italy-vat-calculator','spain-vat-calculator'];
const BIGS = ['canada-gst-calculator','australia-gst-calculator','japan-consumption-tax-calculator','netherlands-vat-calculator'];

const PRICES = [10, 50, 100, 250, 500, 1000];
const fmtE = n => '€' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtRate = r => (Math.round(r * 1000) / 1000) + '%';
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

function labelFor(c) {
  if (c[1] === 'japan-consumption-tax-calculator') return 'Japan Consumption Tax Calculator';
  return c[0] + (c[3] ? ' GST Calculator' : ' VAT Calculator');
}

function linksFor(slug) {
  const region = REGIONS[SLUG_REGION[slug]] || [];
  const picked = region.filter(s => s !== slug).slice(0, 4);
  for (const pool of [MAJORS, BIGS]) {
    for (const m of pool) {
      if (picked.length >= 6) break;
      if (!picked.includes(m) && m !== slug) picked.push(m);
    }
    if (picked.length >= 5) break;
  }
  return picked.slice(0, 6);
}

const adSlot = `<div style="display: flex; justify-content: center; margin: 30px 0;">
          <script type="text/plain" class="winarty-ad" data-ad-src="https://bauval.org/22/b76668dfa47f54dfa134580d5c51658d" data-ad-options="{
              'key' : 'b76668dfa47f54dfa134580d5c51658d',
              'format' : 'iframe',
              'height' : 250,
              'width' : 300,
              'params' : {}
            }"></script>
      </div>`;

const adGate = `<script>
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
</script>`;

let count = 0;
for (const [name, slug, rate, gst, region, note] of COUNTRIES) {
  const dir = path.join(ROOT, slug);
  fs.mkdirSync(dir, { recursive: true });
  const taxWord = gst ? 'GST' : 'VAT';
  const rateTxt = fmtRate(rate) + ' ' + taxWord;
  const title = `${name} ${gst ? 'GST' : slug === 'japan-consumption-tax-calculator' ? 'Consumption Tax' : 'VAT'} Calculator - ${rate}% Rate | Winarty`;
  const desc = `Calculate ${name} ${taxWord} instantly. ${name} standard rate is ${rate}%. Add VAT to net prices or remove it from gross prices. Free and private.`;
  const url = `https://winarty.com/calculators/vat-calculator/${slug}/`;
  const h1label = labelFor([name, slug, rate, gst]);

  const tableRows = PRICES.map(p => {
    const vat = p * rate / 100;
    return `          <tr><td>${fmtE(p)}</td><td>${fmtE(vat)}</td><td>${fmtE(p + vat)}</td></tr>`;
  }).join('\n');

  const faq = [
    { q: `What is the ${taxWord} rate in ${name}?`,
      a: `${name}'s standard ${taxWord} rate is ${fmtRate(rate)}. Reduced rates may apply to specific categories such as food, books, hospitality or medical supplies — check your local tax authority for details.` },
    { q: `How do I remove ${taxWord} from a price in ${name}?`,
      a: `Divide the ${taxWord}-inclusive price by 1 + the rate. For example, a €119 price at ${fmtRate(rate)} means net = 119 / ${1 + rate / 100} = €${(119 / (1 + rate / 100)).toFixed(2)}, and ${taxWord} = €${(119 - 119 / (1 + rate / 100)).toFixed(2)}. The Remove ${taxWord} mode does this automatically.` },
    { q: `Does ${name} have a reduced ${taxWord} rate?`,
      a: `Yes — most countries apply reduced rates to essentials like food, books, children's products and medical supplies. Use the reduced-rate option in the calculator to apply a specific percentage.` }
  ];

  const linkItems = linksFor(slug).map(s => {
    const st = COUNTRIES.find(x => x[1] === s);
    return `      <li><a href="../${s}/index.html">${labelFor(st)}</a></li>`;
  }).join('\n');

  const faqJson = faq.map(f => `{"@type":"Question","name":${JSON.stringify(f.q)},"acceptedAnswer":{"@type":"Answer","text":${JSON.stringify(f.a)}}}`).join(',');

  const html = `<!DOCTYPE html>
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
    "name": "Winarty ${esc(h1label)}",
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
    "mainEntity": [${faqJson}]
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "Calculators", "item": "https://winarty.com/calculators/" },
      { "@type": "ListItem", "position": 3, "name": "VAT Calculator", "item": "https://winarty.com/calculators/vat-calculator/" },
      { "@type": "ListItem", "position": 4, "name": "${esc(name)}", "item": "${url}" }
    ]
  }
  </script>
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</head>
<body>
  <div class="page">
    <header class="site-header">
      <a class="brand" href="../../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${esc(name)} ${taxWord}</small>
        </span>
      </a>
      <div class="gh-nav">
        <div class="gh-drop">
          <button type="button" class="gh-dropbtn" aria-haspopup="true" aria-expanded="false">Categories <span class="gh-caret">▾</span></button>
          <div class="gh-menu">
            <a href="../../../developer-tools/index.html">Developer Tools</a>
            <a href="../../../file-tools/index.html">File &amp; PDF Tools</a>
            <a href="../../../crypto-tools/index.html">Crypto Tools</a>
            <a href="../../../text-tools/index.html">Text &amp; Writing Tools</a>
            <a href="../../../calculators/index.html">Calculators</a>
            <a href="../../../design-tools/index.html">Design Tools</a>
            <a href="../../../productivity/index.html">Productivity</a>
            <a href="../../../games/index.html">Games</a>
          </div>
        </div>
        <button type="button" class="gh-burger" aria-label="Toggle categories menu" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>
      <nav class="gh-mobile" id="ghm-${400 + count}" aria-label="Categories">
        <a href="../../../developer-tools/index.html">Developer Tools</a>
        <a href="../../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../../crypto-tools/index.html">Crypto Tools</a>
        <a href="../../../text-tools/index.html">Text &amp; Writing Tools</a>
        <a href="../../../calculators/index.html">Calculators</a>
        <a href="../../../design-tools/index.html">Design Tools</a>
        <a href="../../../productivity/index.html">Productivity</a>
        <a href="../../../games/index.html">Games</a>
      </nav>
    </header>
    <script>
(function(){
  var m=document.getElementById('ghm-${400 + count}');if(!m)return;
  var h=m.closest('.site-header');
  var b=h.querySelector('.gh-burger'),d=h.querySelector('.gh-dropbtn');
  if(b)b.addEventListener('click',function(){var o=m.classList.toggle('is-open');b.setAttribute('aria-expanded',String(o));});
  if(d)d.addEventListener('click',function(){var p=d.parentElement,o=p.classList.toggle('is-open');d.setAttribute('aria-expanded',String(o));});
  document.addEventListener('click',function(e){if(d&&!e.target.closest('.gh-drop'))d.parentElement.classList.remove('is-open');});
  m.addEventListener('click',function(e){if(e.target.closest('a')){m.classList.remove('is-open');if(b)b.setAttribute('aria-expanded','false');}});
})();
    </script>

    <main>
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="../../index.html">Calculators</a>
        <span class="sep">/</span>
        <a href="../index.html">VAT Calculator</a>
        <span class="sep">/</span>
        <span class="current">${esc(name)}</span>
      </nav>
      <h1 class="page-title">${esc(h1label)} (${rate}%)</h1>
      <p class="page-subtitle">${name} standard ${taxWord} rate: ${fmtRate(rate)}. Add ${taxWord} to a net price or remove it from a gross price.</p>

      <section class="card tool-card" aria-label="${esc(h1label)}">
        <div class="vat-tabs" role="tablist" aria-label="Calculation mode">
          <button type="button" class="vat-tab is-active" data-mode="add" role="tab" aria-selected="true">Add ${taxWord} (excl. → incl.)</button>
          <button type="button" class="vat-tab" data-mode="remove" role="tab" aria-selected="false">Remove ${taxWord} (incl. → excl.)</button>
        </div>

        <div class="tz-grid">
          <div>
            <label class="result-label" for="vt-amount">Amount (€)</label>
            <input id="vt-amount" class="text-input" type="number" step="any" min="0" placeholder="e.g. 100" />
          </div>
          <div>
            <label class="result-label" for="vt-country">Country</label>
            <select id="vt-country" class="text-input" aria-label="Select a country"></select>
          </div>
        </div>

        <div class="vat-reduced-row">
          <input type="checkbox" id="vt-reduced-on" />
          <label for="vt-reduced-on">Apply reduced rate</label>
          <input id="vt-reduced" class="text-input" type="number" step="any" min="0" value="0" placeholder="e.g. 7" disabled />
          <span class="st-rate-note">%</span>
        </div>
        <p class="vat-rate-note" id="vt-rate-note"></p>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="vt-btn" class="btn btn-primary" type="button">Calculate</button>
          <button id="vt-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <div class="vr-output-grid" id="vt-results" hidden>
          <div class="vr-card" id="vt-card-vat">
            <div class="vr-card-label">${taxWord} Amount</div>
            <div class="vr-card-value" id="vt-vat">—</div>
            <div class="vr-card-sub" id="vt-vat-sub"></div>
          </div>
          <div class="vr-card" id="vt-card-net">
            <div class="vr-card-label">Net Amount (excl. ${taxWord})</div>
            <div class="vr-card-value" id="vt-net">—</div>
            <div class="vr-card-sub">before tax</div>
          </div>
          <div class="vr-card" id="vt-card-gross">
            <div class="vr-card-label">Gross Amount (incl. ${taxWord})</div>
            <div class="vr-card-value" id="vt-gross">—</div>
            <div class="vr-card-sub">final price</div>
          </div>
        </div>

        <p class="tool-status" id="vt-status" role="status"></p>
        <p class="st-rate-note">${taxWord}/GST rates shown are standard national rates and may vary by product category (reduced or zero rates exist). Always verify with your local tax authority.</p>
      </section>

      <section class="card market-card" aria-label="${esc(name)} ${taxWord} conversion table">
        <h2>${esc(name)} ${taxWord} conversion table</h2>
        <p class="conv-table-note">Add-${taxWord} figures below use ${name}'s ${fmtRate(rate)} standard rate only.</p>
        <table class="conv-table">
          <thead><tr><th>Net price</th><th>${taxWord} (${fmtRate(rate)})</th><th>Gross price</th></tr></thead>
          <tbody>
${tableRows}
          </tbody>
        </table>
      </section>

      <section class="card market-card" aria-label="About ${esc(name)} ${taxWord}">
        <h2>About ${esc(name)} ${taxWord}</h2>
        <p>${esc(name)}'s standard ${taxWord} rate is ${fmtRate(rate)}. ${esc(note)}</p>
        <p>To use the calculator, pick ${esc(name)} in the country dropdown, choose <strong>Add ${taxWord}</strong> if you have a net price or <strong>Remove ${taxWord}</strong> if your price already includes tax — the EU standard on shelf labels. Tick "Apply reduced rate" and enter a percentage for categories like food, books or hospitality where reduced rates apply. The tool shows the ${taxWord} amount, net and gross figures instantly; always confirm the final number with your local tax authority.</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        ${faq.map(f => `<h3>${esc(f.q)}</h3>\n        <p>${esc(f.a)}</p>`).join('\n        ')}
      </section>

      <section class="card market-card" aria-label="Other VAT calculators">
        <h2>Other VAT Calculators</h2>
        <ul class="uc-rel-list">
${linkItems}
        </ul>
      </section>

      ${adSlot}
    </main>
  </div>

  <nav class="related-tools" aria-label="Related tools and back to home">
    <p><a href="../../../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
      <li><a href="../index.html">VAT Calculator</a></li>
      <li><a href="../../sales-tax-calculator/index.html">US Sales Tax Calculator</a></li>
      <li><a href="../../tip-calculator/index.html">Tip Calculator</a></li>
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

  <script>window.VAT_COUNTRY = '${slug}'; window.VAT_AMOUNT = 100;</script>
  <script src="../script.js"></script>
${adGate}
</body>
</html>
`;

  fs.writeFileSync(path.join(dir, 'index.html'), html);
  count++;
}
console.log('Generated', count, 'country pages');
