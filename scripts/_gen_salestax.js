/* Generates 51 US sales-tax state sub-pages under calculators/sales-tax-calculator/ */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'calculators', 'sales-tax-calculator');

/* name, slug, rate, note (unique context sentence for SEO paragraph 1) */
const STATES = [
  ['Alabama','alabama-sales-tax-calculator',4,'Alabama\'s 4% state sales tax is one of the lower statewide rates in the Southeast, but many counties and cities add local taxes that can push the combined rate much higher.'],
  ['Alaska','alaska-sales-tax-calculator',0,'Alaska has no statewide sales tax, but local municipalities may impose their own sales tax — rates vary widely between boroughs and cities.'],
  ['Arizona','arizona-sales-tax-calculator',5.6,'Arizona charges a 5.6% state transaction privilege tax, and most cities add their own municipal tax on top, producing some of the highest combined rates in the country.'],
  ['Arkansas','arkansas-sales-tax-calculator',6.5,'Arkansas levies a 6.5% state sales tax plus local taxes, and its grocery tax on food is a notable quirk compared to most states.'],
  ['California','california-sales-tax-calculator',7.25,'California\'s 7.25% base rate is the highest statewide rate in the US, and local district taxes can raise it further — combined rates above 10% are common in major metros.'],
  ['Colorado','colorado-sales-tax-calculator',2.9,'Colorado has one of the lowest state sales tax rates at 2.9%, but it relies heavily on city, county and special district taxes, so combined rates vary dramatically by address.'],
  ['Connecticut','connecticut-sales-tax-calculator',6.35,'Connecticut\'s 6.35% sales tax applies broadly to most goods and services, with few local add-ons since the state handles most taxation centrally.'],
  ['Delaware','delaware-sales-tax-calculator',0,'Delaware has no state or local sales tax, which is one reason it is a popular state for car purchases and cross-border shopping.'],
  ['District of Columbia','district-of-columbia-sales-tax-calculator',6,'The District of Columbia charges a flat 6% sales tax with no additional local layers, making it one of the simpler tax jurisdictions in the country.'],
  ['Florida','florida-sales-tax-calculator',6,'Florida\'s 6% state sales tax is joined by county discretionary surtax rates of up to 1.5%, so the total depends on the county of purchase.'],
  ['Georgia','georgia-sales-tax-calculator',4,'Georgia\'s 4% state sales tax is supplemented by local option taxes that vary by county and city, commonly adding 2–5% more.'],
  ['Hawaii','hawaii-sales-tax-calculator',4,'Hawaii\'s 4% general excise tax is technically paid by businesses rather than shoppers, but it is passed to consumers and applies to nearly every purchase.'],
  ['Idaho','idaho-sales-tax-calculator',6,'Idaho charges a 6% state sales tax with no local sales taxes, giving it one of the simplest flat-rate systems in the US.'],
  ['Illinois','illinois-sales-tax-calculator',6.25,'Illinois\'s 6.25% state rate is only the starting point — Chicago and other municipalities add home-rule taxes that can push combined rates above 10%.'],
  ['Indiana','indiana-sales-tax-calculator',7,'Indiana\'s 7% sales tax is a flat statewide rate with no local add-ons, one of the simplest structures in the Midwest.'],
  ['Iowa','iowa-sales-tax-calculator',6,'Iowa\'s 6% state sales tax is joined by local option taxes approved by voters, which vary from county to county.'],
  ['Kansas','kansas-sales-tax-calculator',6.5,'Kansas charges a 6.5% state sales tax plus local taxes, though groceries are taxed at a reduced rate compared to most goods.'],
  ['Kentucky','kentucky-sales-tax-calculator',6,'Kentucky\'s 6% sales tax is a flat statewide rate — local governments cannot add their own sales taxes.'],
  ['Louisiana','louisiana-sales-tax-calculator',4.45,'Louisiana\'s 4.45% state rate looks modest, but parish and municipal taxes stack on top and can more than double the final rate.'],
  ['Maine','maine-sales-tax-calculator',5.5,'Maine charges a 5.5% general sales tax with no local sales taxes, keeping the system simple for shoppers and businesses.'],
  ['Maryland','maryland-sales-tax-calculator',6,'Maryland\'s 6% sales tax applies statewide with no local sales tax layers, though certain goods like alcohol carry additional taxes.'],
  ['Massachusetts','massachusetts-sales-tax-calculator',6.25,'Massachusetts charges a 6.25% sales tax that has been flat for years, with no local sales taxes added on top.'],
  ['Michigan','michigan-sales-tax-calculator',6,'Michigan\'s 6% sales tax is a flat statewide rate — local governments rely on other revenue sources instead.'],
  ['Minnesota','minnesota-sales-tax-calculator',6.875,'Minnesota\'s 6.875% rate includes a dedicated portion for transportation funding, and no local sales taxes apply.'],
  ['Mississippi','mississippi-sales-tax-calculator',7,'Mississippi ties for the highest state base rate at 7%, and local taxes can push combined rates even higher.'],
  ['Missouri','missouri-sales-tax-calculator',4.225,'Missouri\'s 4.225% state rate is supplemented by local taxes that vary widely, and food for home consumption is taxed at a reduced rate.'],
  ['Montana','montana-sales-tax-calculator',0,'Montana has no state sales tax, but resort communities and some local jurisdictions levy their own resort or local option taxes.'],
  ['Nebraska','nebraska-sales-tax-calculator',5.5,'Nebraska\'s 5.5% state rate is joined by local option taxes approved by voters, which vary by city and county.'],
  ['Nevada','nevada-sales-tax-calculator',6.85,'Nevada\'s 6.85% state rate is combined with county taxes that vary by jurisdiction — resort corridors often charge the most.'],
  ['New Hampshire','new-hampshire-sales-tax-calculator',0,'New Hampshire famously has no state sales tax and also no income tax, though local property taxes are among the highest in the nation.'],
  ['New Jersey','new-jersey-sales-tax-calculator',6.625,'New Jersey\'s 6.625% sales tax is one of the highest state rates on the East Coast, with no local sales tax add-ons.'],
  ['New Mexico','new-mexico-sales-tax-calculator',4.875,'New Mexico\'s 4.875% gross receipts tax is technically imposed on sellers but passed to buyers, and local rates vary by location.'],
  ['New York','new-york-sales-tax-calculator',4,'New York\'s 4% state rate is just the base — NYC and other localities add up to 4.5% more, making total rates among the highest nationwide.'],
  ['North Carolina','north-carolina-sales-tax-calculator',4.75,'North Carolina\'s 4.75% state rate is joined by local taxes capped at 2.75%, keeping combined rates more predictable than many states.'],
  ['North Dakota','north-dakota-sales-tax-calculator',5,'North Dakota charges a 5% state sales tax with no local sales taxes, one of the simpler systems in the country.'],
  ['Ohio','ohio-sales-tax-calculator',5.75,'Ohio\'s 5.75% state rate is joined by county sales taxes that are each voter-approved and vary across the state.'],
  ['Oklahoma','oklahoma-sales-tax-calculator',4.5,'Oklahoma\'s 4.5% state rate is combined with local taxes, and the state applies sales tax to many services that are exempt elsewhere.'],
  ['Oregon','oregon-sales-tax-calculator',0,'Oregon has no state sales tax — one reason it is a popular destination for cross-border shopping from neighboring states.'],
  ['Pennsylvania','pennsylvania-sales-tax-calculator',6,'Pennsylvania charges a 6% state sales tax with no local add-ons, though Philadelphia adds its own 2% wage-tax-related levy on some purchases.'],
  ['Rhode Island','rhode-island-sales-tax-calculator',7,'Rhode Island ties for the highest state base rate at 7%, with no local sales taxes added on top.'],
  ['South Carolina','south-carolina-sales-tax-calculator',6,'South Carolina\'s 6% sales tax is joined by local option taxes, and groceries are taxed at a reduced rate.'],
  ['South Dakota','south-dakota-sales-tax-calculator',4.2,'South Dakota\'s 4.2% state rate is supplemented by municipal sales taxes that vary by city.'],
  ['Tennessee','tennessee-sales-tax-calculator',7,'Tennessee ties for the highest state base rate at 7%, plus local option taxes in many counties.'],
  ['Texas','texas-sales-tax-calculator',6.25,'Texas charges a 6.25% state sales tax, and local jurisdictions can add up to 2% more — combined rates reach 8.25% in many cities.'],
  ['Utah','utah-sales-tax-calculator',6.1,'Utah\'s 6.1% state rate includes a portion earmarked for education funding, with no local sales taxes added.'],
  ['Vermont','vermont-sales-tax-calculator',6,'Vermont charges a 6% sales tax with no local add-ons, and groceries are exempt from the tax entirely.'],
  ['Virginia','virginia-sales-tax-calculator',5.3,'Virginia\'s 5.3% state rate is joined by a 1% local option tax in most regions, making the typical combined rate around 6.3%.'],
  ['Washington','washington-sales-tax-calculator',6.5,'Washington\'s 6.5% state rate combines with local taxes that push combined rates among the highest in the nation — often above 9% in Seattle.'],
  ['West Virginia','west-virginia-sales-tax-calculator',6,'West Virginia charges a 6% state sales tax plus local taxes, though groceries are taxed at a reduced rate.'],
  ['Wisconsin','wisconsin-sales-tax-calculator',5,'Wisconsin\'s 5% state rate is joined by county sales taxes of 0.5% or 0.9%, making it one of the more predictable combined systems.'],
  ['Wyoming','wyoming-sales-tax-calculator',4,'Wyoming\'s 4% state sales tax is joined by local option taxes that vary by county and municipality.']
];

/* Census-style regions for relevant cross-links */
const REGIONS = {
  'New England': ['connecticut-sales-tax-calculator','maine-sales-tax-calculator','massachusetts-sales-tax-calculator','new-hampshire-sales-tax-calculator','rhode-island-sales-tax-calculator','vermont-sales-tax-calculator'],
  'Middle Atlantic': ['new-jersey-sales-tax-calculator','new-york-sales-tax-calculator','pennsylvania-sales-tax-calculator'],
  'South Atlantic': ['delaware-sales-tax-calculator','district-of-columbia-sales-tax-calculator','florida-sales-tax-calculator','georgia-sales-tax-calculator','maryland-sales-tax-calculator','north-carolina-sales-tax-calculator','south-carolina-sales-tax-calculator','virginia-sales-tax-calculator','west-virginia-sales-tax-calculator'],
  'East South Central': ['alabama-sales-tax-calculator','kentucky-sales-tax-calculator','mississippi-sales-tax-calculator','tennessee-sales-tax-calculator'],
  'West South Central': ['arkansas-sales-tax-calculator','louisiana-sales-tax-calculator','oklahoma-sales-tax-calculator','texas-sales-tax-calculator'],
  'Midwest East': ['illinois-sales-tax-calculator','indiana-sales-tax-calculator','michigan-sales-tax-calculator','ohio-sales-tax-calculator','wisconsin-sales-tax-calculator'],
  'Midwest West': ['iowa-sales-tax-calculator','kansas-sales-tax-calculator','minnesota-sales-tax-calculator','missouri-sales-tax-calculator','nebraska-sales-tax-calculator','north-dakota-sales-tax-calculator','south-dakota-sales-tax-calculator'],
  'Mountain': ['arizona-sales-tax-calculator','colorado-sales-tax-calculator','idaho-sales-tax-calculator','montana-sales-tax-calculator','nevada-sales-tax-calculator','new-mexico-sales-tax-calculator','utah-sales-tax-calculator','wyoming-sales-tax-calculator'],
  'Pacific': ['alaska-sales-tax-calculator','california-sales-tax-calculator','hawaii-sales-tax-calculator','oregon-sales-tax-calculator','washington-sales-tax-calculator']
};
const SLUG_REGION = {};
Object.keys(REGIONS).forEach(r => REGIONS[r].forEach(s => SLUG_REGION[s] = r));
const MAJORS = ['california-sales-tax-calculator','texas-sales-tax-calculator','new-york-sales-tax-calculator','florida-sales-tax-calculator'];

const PRICES = [10, 25, 50, 100, 250, 500, 1000];
const fmt$ = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtRate = r => (Math.round(r * 1000) / 1000) + '%';

function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function linksFor(slug) {
  const region = REGIONS[SLUG_REGION[slug]];
  const others = region.filter(s => s !== slug);
  const picked = others.slice(0, 4);
  for (const m of MAJORS) {
    if (picked.length >= 6) break;
    if (!picked.includes(m) && m !== slug) picked.push(m);
  }
  return picked;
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
for (const [name, slug, rate, note] of STATES) {
  const dir = path.join(ROOT, slug);
  fs.mkdirSync(dir, { recursive: true });
  const rateTxt = rate > 0 ? fmtRate(rate) : 'no state sales tax';
  const title = `${name} Sales Tax Calculator - ${rate > 0 ? rate + '%' : 'No State Tax'} Rate | Winarty`;
  const desc = `Calculate ${name} sales tax instantly. ${name} state base rate is ${rateTxt}. Enter a price, add local rates, see the total. Free and private.`;
  const url = `https://winarty.com/calculators/sales-tax-calculator/${slug}/`;
  const zero = rate === 0;

  const tableRows = PRICES.map(p => {
    const tax = p * rate / 100;
    return `          <tr><td>${fmt$(p)}</td><td>${fmt$(tax)}</td><td>${fmt$(p + tax)}</td></tr>`;
  }).join('\n');

  const faq = [
    { q: `What is the sales tax rate in ${name}?`,
      a: zero
        ? `${name} has no statewide sales tax. Some local jurisdictions may still impose their own sales taxes, so the rate you pay depends on your exact location.`
        : `${name} has a state base sales tax rate of ${fmtRate(rate)}. County, city and district taxes may apply on top, so the combined rate at your location can be higher.` },
    { q: `How do I calculate sales tax in ${name}?`,
      a: `Multiply the pre-tax price by the combined rate. For example, at ${name}'s ${zero ? '0%' : fmtRate(rate) + ' state'} rate, $100 in purchases means ${fmt$(100 * rate / 100)} in state tax before any local taxes. Add your local rate percentage to get the full amount.` },
    { q: `Does ${name} have local sales tax?`,
      a: zero
        ? `Yes — while ${name} has no state sales tax, some cities or municipalities may levy local taxes. Check with your local tax authority for the exact rate where you shop.`
        : `Yes. Most ${name} counties, cities and special districts can add local sales taxes on top of the ${fmtRate(rate)} state rate. Use the calculator above and enter your local rate to get an accurate total.` }
  ];

  const linkItems = linksFor(slug).map(s => {
    const st = STATES.find(x => x[1] === s);
    const lbl = st[2] > 0 ? `${st[0]} (${st[2]}%)` : `${st[0]} (no state tax)`;
    return `      <li><a href="../${s}/index.html">${lbl} Sales Tax Calculator</a></li>`;
  }).join('\n');

  const faqJson = faq.map(f => `{"@type":"Question","name":${JSON.stringify(f.q)},"acceptedAnswer":{"@type":"Answer","text":${JSON.stringify(f.a)}}}`).join(',');
  const crumbState = name === 'District of Columbia' ? 'District of Columbia' : name;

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
    "name": "Winarty ${esc(name)} Sales Tax Calculator",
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
      { "@type": "ListItem", "position": 3, "name": "US Sales Tax Calculator", "item": "https://winarty.com/calculators/sales-tax-calculator/" },
      { "@type": "ListItem", "position": 4, "name": "${esc(crumbState)}", "item": "${url}" }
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
          <small>${esc(name)} Sales Tax</small>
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
      <nav class="gh-mobile" id="ghm-${300 + count}" aria-label="Categories">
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
  var m=document.getElementById('ghm-${300 + count}');if(!m)return;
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
        <a href="../index.html">US Sales Tax Calculator</a>
        <span class="sep">/</span>
        <span class="current">${esc(crumbState)}</span>
      </nav>
      <h1 class="page-title">${esc(name)} Sales Tax Calculator</h1>
      <p class="page-subtitle">${name} state base rate: ${rateTxt}. Enter a price to see the tax and total — add your local rate if needed.</p>

      <section class="card tool-card" aria-label="${esc(name)} sales tax calculator">
        <div class="tz-grid">
          <div>
            <label class="result-label" for="st-price">Price Before Tax ($)</label>
            <input id="st-price" class="text-input" type="number" step="any" min="0" placeholder="e.g. 100" />
          </div>
          <div>
            <label class="result-label" for="st-state">State</label>
            <select id="st-state" class="text-input" aria-label="Select a US state"></select>
          </div>
          <div>
            <label class="result-label" for="st-local">Additional Local Rate (%)</label>
            <input id="st-local" class="text-input" type="number" step="any" min="0" value="0" placeholder="0" />
          </div>
        </div>
        <p class="st-rate-note" id="st-rate-note"></p>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="st-btn" class="btn btn-primary" type="button">Calculate</button>
          <button id="st-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <div class="vr-output-grid" id="st-results" hidden>
          <div class="vr-card">
            <div class="vr-card-label">Sales Tax</div>
            <div class="vr-card-value" id="st-tax">—</div>
            <div class="vr-card-sub" id="st-tax-sub"></div>
          </div>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Total Price</div>
            <div class="vr-card-value" id="st-total">—</div>
            <div class="vr-card-sub">price + tax</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Effective Rate</div>
            <div class="vr-card-value" id="st-rate">—</div>
            <div class="vr-card-sub" id="st-breakdown"></div>
          </div>
        </div>

        <p class="tool-status" id="st-status" role="status"></p>
        <p class="st-rate-note">Rates shown are state base sales tax rates. County, city, and district taxes may apply and vary by location. Always verify with your state's Department of Revenue.</p>
      </section>

      <section class="card market-card" aria-label="${esc(name)} sales tax conversion table">
        <h2>${esc(name)} sales tax conversion table</h2>
        <p class="conv-table-note">Tax amounts below use ${name}'s ${zero ? '0%' : fmtRate(rate) + ' state base'} rate only — local taxes are not included.</p>
        <table class="conv-table">
          <thead><tr><th>Price</th><th>Sales Tax</th><th>Total</th></tr></thead>
          <tbody>
${tableRows}
          </tbody>
        </table>
      </section>

      <section class="card market-card" aria-label="About ${esc(name)} sales tax">
        <h2>About ${esc(name)} sales tax</h2>
        <p>${esc(name)} charges a state base sales tax rate of ${zero ? '0% — there is no statewide sales tax' : fmtRate(rate)}. ${esc(note)}</p>
        <p>To use the calculator, enter the pre-tax price, confirm ${esc(name)} is selected, and add your local rate in the third field if you know it — county and city taxes often add several percentage points. The tool shows the sales tax amount, the total price, and the effective combined rate instantly. Because ${esc(name)} rates and exemptions can change, verify the final amount with the ${esc(name)} Department of Revenue before completing a purchase.</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        ${faq.map(f => `<h3>${esc(f.q)}</h3>\n        <p>${esc(f.a)}</p>`).join('\n        ')}
      </section>

      <section class="card market-card" aria-label="Other state sales tax calculators">
        <h2>Other State Sales Tax Calculators</h2>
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
      <li><a href="../index.html">US Sales Tax Calculator</a></li>
      <li><a href="../../tip-calculator/index.html">Tip Calculator</a></li>
      <li><a href="../../percentage-calculator/index.html">Percentage Calculator</a></li>
      <li><a href="../../discount-calculator/index.html">Discount Calculator</a></li>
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

  <script>window.SALES_TAX_STATE = '${slug}'; window.SALES_TAX_PRICE = 100;</script>
  <script src="../script.js"></script>
${adGate}
</body>
</html>
`;

  fs.writeFileSync(path.join(dir, 'index.html'), html);
  count++;
}
console.log('Generated', count, 'state pages');
