/* Restore SoftwareApplication + FAQPage JSON-LD eaten by the breadcrumb
   regex in _hubs.js. Rebuilds them from each page's own meta description
   and visible FAQ h3/p pairs. Run: node _restore_schema.js */
const fs = require('fs');
const path = require('path');

const namesSrc = fs.readFileSync(path.join(__dirname, '_linking_upgrade.js'), 'utf8');
eval(namesSrc.match(/const NAMES = \{[\s\S]*?\};/)[0].replace('const NAMES', 'globalThis.NAMES'));
const hubsSrc = fs.readFileSync(path.join(__dirname, '_hubs.js'), 'utf8');
eval(hubsSrc.match(/const CATS = \[[\s\S]*?\n\];/)[0].replace('const CATS', 'globalThis.CATS_'));
const SLUG2CAT = {};
CATS_.forEach(c => c.members.forEach(m => { SLUG2CAT[m] = c; }));

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function unesc(s){return s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");}

let fixed = 0, skipped = [];

Object.keys(SLUG2CAT).forEach(slug => {
  const f = path.join(slug, 'index.html');
  if (!fs.existsSync(f)) { skipped.push(slug); return; }
  let h = fs.readFileSync(f, 'utf8');
  const orig = h;
  const cat = SLUG2CAT[slug];
  const pageName = NAMES[slug] || slug;

  /* Find insertion point: the BreadcrumbList script block */
  const blIdx = h.indexOf('"@type": "BreadcrumbList"');
  if (blIdx === -1) { skipped.push(slug + ' (no breadcrumb)'); return; }
  const scriptIdx = h.lastIndexOf('<script type="application/ld+json">', blIdx);
  if (scriptIdx === -1) { skipped.push(slug + ' (no bl script)'); return; }

  const blocksToAdd = [];

  /* --- SoftwareApplication (if missing) --- */
  if (!h.includes('"@type": "SoftwareApplication"')) {
    const meta = h.match(/<meta name="description" content="([^"]+)"/);
    const desc = meta ? unesc(meta[1]) : 'Free online ' + pageName + ' tool by Winarty.';
    blocksToAdd.push(`  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Winarty ${pageName}",
    "url": "https://winarty.com/${slug}/",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Any",
    "description": ${JSON.stringify(desc)},
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  }
  </script>`);
  }

  /* --- FAQPage from visible FAQ h3/p pairs (if missing) --- */
  if (!h.includes('"@type": "FAQPage"')) {
    const faqSec = h.match(/<section class="card market-card faq-card"[\s\S]*?<\/section>/);
    const pairs = [];
    if (faqSec) {
      const re = /<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g;
      let m;
      while ((m = re.exec(faqSec[0])) && pairs.length < 6) {
        pairs.push({ q: unesc(m[1].replace(/<[^>]+>/g,'').trim()), a: unesc(m[2].replace(/<[^>]+>/g,'').trim()) });
      }
    }
    if (pairs.length) {
      const entities = pairs.map(p => `      {\n        "@type": "Question",\n        "name": ${JSON.stringify(p.q)},\n        "acceptedAnswer": { "@type": "Answer", "text": ${JSON.stringify(p.a)} }\n      }`).join(',\n');
      blocksToAdd.push(`  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
${entities}
    ]
  }
  </script>`);
    }
  }

  if (blocksToAdd.length) {
    h = h.slice(0, scriptIdx) + blocksToAdd.join('\n') + '\n' + h.slice(scriptIdx);
    fs.writeFileSync(f, h);
    fixed++;
  } else {
    skipped.push(slug + ' (nothing to add)');
  }
});

console.log('Restored schema blocks on', fixed, 'pages');
console.log('Skipped:', skipped.join(', '));
