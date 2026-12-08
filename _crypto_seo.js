/* Crypto programmatic-page SEO enrichment:
   - static conversion table (1,5,10,50,100,500)
   - "About the exchange rate" static text
   - pair-specific FAQ (visible + FAQPage JSON-LD)
   - "Explore Other Crypto Conversions" cross-link section
   - canonical verification
   Run: node _crypto_seo.js */
const fs = require('fs');
const path = require('path');

const AMOUNTS = [1, 5, 10, 50, 100, 500];

const PAGES = [
  { slug: 'btc-to-usd', a: 'BTC', aName: 'Bitcoin',       b: 'USD', bName: 'US Dollar',   rate: 97000,  rateB: 'USD', athA: 126000, athB: 126000  },
  { slug: 'eth-to-usd', a: 'ETH', aName: 'Ethereum',      b: 'USD', bName: 'US Dollar',   rate: 3400,   rateB: 'USD', athA: 4900,   athB: 4900    },
  { slug: 'sol-to-usd', a: 'SOL', aName: 'Solana',        b: 'USD', bName: 'US Dollar',   rate: 210,    rateB: 'USD', athA: 294,    athB: 294     },
  { slug: 'xrp-to-usd', a: 'XRP', aName: 'XRP',           b: 'USD', bName: 'US Dollar',   rate: 2.40,   rateB: 'USD', athA: 3.65,   athB: 3.65    },
  { slug: 'ada-to-usd', a: 'ADA', aName: 'Cardano',       b: 'USD', bName: 'US Dollar',   rate: 0.95,   rateB: 'USD', athA: 3.09,   athB: 3.09    },
  { slug: 'bnb-to-usd', a: 'BNB', aName: 'BNB',           b: 'USD', bName: 'US Dollar',   rate: 690,    rateB: 'USD', athA: 1370,   athB: 1370   },
  { slug: 'doge-to-usd',a: 'DOGE',aName: 'Dogecoin',      b: 'USD', bName: 'US Dollar',   rate: 0.32,   rateB: 'USD', athA: 0.73,   athB: 0.73    },
  { slug: 'ltc-to-usd', a: 'LTC', aName: 'Litecoin',      b: 'USD', bName: 'US Dollar',   rate: 105,    rateB: 'USD', athA: 410,    athB: 410     },
  { slug: 'btc-to-eur', a: 'BTC', aName: 'Bitcoin',       b: 'EUR', bName: 'Euro',        rate: 89200,  rateB: 'EUR', athA: 126000, athB: 115920  },
  { slug: 'eth-to-eur', a: 'ETH', aName: 'Ethereum',      b: 'EUR', bName: 'Euro',        rate: 3128,   rateB: 'EUR', athA: 4900,   athB: 4508    }
];

const ALL = PAGES.map(p => ({ slug: p.slug, a: p.a, b: p.b, aName: p.aName, bName: p.bName }));

function fmt(v) {
  if (v >= 1000) return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (v >= 1) return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  return v.toFixed(4);
}
function fmtAth(v) {
  if (v >= 1000) return '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 });
  return '$' + v.toFixed(2);
}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

let done = 0, issues = [];

PAGES.forEach((p) => {
  const file = path.join('crypto-converter', p.slug, 'index.html');
  if (!fs.existsSync(file)) { issues.push(p.slug + ': MISSING FILE'); return; }
  let h = fs.readFileSync(file, 'utf8');
  const orig = h;
  const others = ALL.filter(x => x.slug !== p.slug);

  /* --- Canonical check --- */
  const canonRe = /<link rel="canonical" href="([^"]+)"/;
  const cm = h.match(canonRe);
  const expected = 'https://winarty.com/crypto-converter/' + p.slug + '/';
  if (!cm) issues.push(p.slug + ': NO CANONICAL');
  else if (cm[1] !== expected) issues.push(p.slug + ': canonical=' + cm[1]);

  /* --- 1 & 2. Conversion table + About text (insert before FAQ section) --- */
  if (!h.includes(p.a + ' to ' + p.b + ' Conversion Table')) {
    const rows = AMOUNTS.map((amt) => {
      const val = amt * p.rate;
      return '            <tr><td>' + amt.toLocaleString('en-US') + ' ' + p.a + '</td><td>≈ ' + p.b + ' ' + fmt(val) + '</td></tr>';
    }).join('\n');
    const linkItems = others.map(x =>
      '      <li><a href="/crypto-converter/' + x.slug + '/">' + x.aName + ' (' + x.a + ') to ' + x.bName + ' (' + x.b + ')</a></li>'
    ).join('\n');

    const seoSection = `
      <!-- ===== Static SEO content: conversion table & rate guide ===== -->
      <section class="card market-card guide-card" aria-label="${p.a} to ${p.b} conversion table">
        <h2>${p.a} to ${p.b} Conversion Table</h2>
        <p>Quick-reference values for common ${p.a} amounts converted to ${p.b} at the current reference rate of 1 ${p.a} ≈ ${p.b} ${fmt(p.rate)}.</p>
        <table class="conv-table">
          <thead>
            <tr><th>Amount (${p.a})</th><th>Approx. value (${p.b})</th></tr>
          </thead>
          <tbody>
${rows}
          </tbody>
        </table>
        <p class="fine-print">Indicative values based on a reference rate of 1 ${p.a} ≈ ${p.b} ${fmt(p.rate)}. ${p.b === 'USD' ? 'Crypto prices change every second' : 'Exchange rates fluctuate constantly'} — always confirm the live rate above before trading.</p>

        <h2>About the ${p.a} to ${p.b} Exchange Rate</h2>
        <p>The exchange rate between ${p.aName} (${p.a}) and the ${p.bName} (${p.b}) fluctuates constantly based on market demand, trading volume, liquidity, and global economic factors. Because ${p.aName} trades 24/7 on decentralized and centralized exchanges, its price can move several percent in a single day.</p>
        <p>Use our live converter above to get the most accurate real-time ${p.a}/${p.b} rate, and check back often — even small rate differences matter when converting larger amounts.</p>
      </section>

      <!-- ===== FAQ ===== -->`;

    h = h.replace('<!-- ===== FAQ ===== -->', seoSection);
  }

  /* --- 3. Pair-specific FAQ (visible) --- */
  const faqRe = /<section class="card market-card faq-card"[\s\S]*?<\/section>/;
  const q1 = 'How much is 1 ' + p.a + ' in ' + p.b + '?';
  const a1 = 'At current rates, 1 ' + p.a + ' is approximately ' + p.b + ' ' + fmt(p.rate) + '. Use the live converter on this page for the exact real-time ' + p.a + '/' + p.b + ' rate.';
  const q2 = 'What is the all-time high for ' + p.a + ' in ' + p.b + '?';
  const a2 = p.aName + ' ' + p.a + ' has historically traded at a high of roughly ' + fmtAth(p.athB) + ' ' + p.b + ' ' + p.bName + ' equivalent. The current rate is typically well below that peak, but the market can move quickly — always check the live converter for today\'s price.';
  const faqHtml = `      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>${esc(q1)}</h3>
        <p>${esc(a1)}</p>
        <h3>${esc(q2)}</h3>
        <p>${esc(a2)}</p>
      </section>`;
  if (faqRe.test(h)) {
    h = h.replace(faqRe, faqHtml);
  } else {
    issues.push(p.slug + ': FAQ section not found');
  }

  /* --- 3b. FAQPage JSON-LD --- */
  const faqJson = `  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": ${JSON.stringify(q1)},
        "acceptedAnswer": { "@type": "Answer", "text": ${JSON.stringify(a1)} }
      },
      {
        "@type": "Question",
        "name": ${JSON.stringify(q2)},
        "acceptedAnswer": { "@type": "Answer", "text": ${JSON.stringify(a2)} }
      }
    ]
  }
  </script>`;
  h = h.replace(/<script type="application\/ld\+json">\s*\{[\s\S]*?"@type":\s*"FAQPage"[\s\S]*?<\/script>/, faqJson);

  /* --- 4. Explore Other Crypto Conversions --- */
  if (!h.includes('Explore Other Crypto Conversions')) {
    const linkItems = others.map(x =>
      '      <li><a href="/crypto-converter/' + x.slug + '/">' + x.aName + ' to ' + x.bName + ' Converter</a></li>'
    ).join('\n');
    const xlinks = `
      <!-- ===== Explore other conversions ===== -->
      <section class="card market-card" aria-label="Explore other crypto conversions">
        <h2>Explore Other Crypto Conversions</h2>
        <ul class="related-list">
${linkItems}
        </ul>
      </section>
`;
    const fineIdx = h.indexOf('<p class="fine-print">Rates are indicative');
    if (fineIdx > -1) {
      h = h.slice(0, fineIdx) + xlinks + '\n' + h.slice(fineIdx);
    } else {
      const mainIdx = h.lastIndexOf('</main>');
      h = h.slice(0, mainIdx) + xlinks + h.slice(mainIdx);
    }
  }

  if (h !== orig) { fs.writeFileSync(file, h); done++; }
});

console.log('Updated:', done, 'pages');
if (issues.length) { console.log('ISSUES:'); issues.forEach(i => console.log(' -', i)); }
