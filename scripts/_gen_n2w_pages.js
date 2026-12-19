/* Generates the 10 programmatic variant pages for calculators/number-to-words/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'number-to-words');

/* ---- number-to-words logic (mirrors script.js) ---- */
const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen',
  'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function under1000(n) {
  const parts = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h) parts.push(ONES[h] + ' Hundred');
  if (rem) {
    if (rem < 20) parts.push(ONES[rem]);
    else {
      const t = Math.floor(rem / 10), o = rem % 10;
      parts.push(TENS[t] + (o ? '-' + ONES[o] : ''));
    }
  }
  return parts.join(' ');
}

function intToWords(n) {
  if (n === 0) return 'Zero';
  const scales = [[1e12, 'Trillion'], [1e9, 'Billion'], [1e6, 'Million'], [1e3, 'Thousand']];
  const parts = [];
  let rem = n;
  scales.forEach(function (s) {
    const c = Math.floor(rem / s[0]);
    if (c) { parts.push(under1000(c) + ' ' + s[1]); rem -= c * s[0]; }
  });
  if (rem) parts.push(under1000(rem));
  return parts.join(' ');
}

function toWords(num, mode) {
  const intPart = Math.floor(num);
  const cents = Math.round((num - intPart) * 100);
  const words = intToWords(intPart) || 'Zero';
  if (mode === 'usd' || mode === 'eur') {
    const unit = mode === 'usd' ? 'Dollar' : 'Euro';
    const base = words + ' ' + (intPart === 1 ? unit : unit + 's');
    if (intPart === 0 && cents > 0) {
      return intToWords(cents) + ' Cent' + (cents === 1 ? '' : 's');
    }
    return cents > 0 ? base + ' and ' + intToWords(cents) + ' Cent' + (cents === 1 ? '' : 's') : base + ' only';
  }
  let result = words;
  if (cents > 0) result += ' and ' + String(cents).padStart(2, '0') + '/100';
  return result;
}

function fmtNum(n) {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function buildTable(mode, rows) {
  const body = rows.map((n) =>
    `          <tr><td>${fmtNum(n)}</td><td>${toWords(n, mode)}</td></tr>`
  ).join('\n');
  return `        <table class="conv-table">
          <thead><tr><th>Number</th><th>In Words</th></tr></thead>
          <tbody>
${body}
          </tbody>
        </table>`;
}

const PAGES = [
  {
    slug: '100-to-words', h1: 'Convert 100 to Words', value: '100', mode: 'plain',
    tableNums: [100, 101, 110, 115, 120, 200, 999],
    p1: 'One hundred in words is simply "One Hundred" — the first scale word in English. Numbers from 100 to 999 follow a clean pattern: the hundreds digit gets "Hundred", then the remainder is written as a two-digit number ("One Hundred Twenty-Three"). Notice that American English does not put "and" between hundred and the rest, unlike British style which would write "One Hundred and Twenty-Three".',
    p2: 'Writing 100 in words matters on checks and legal documents, where "One Hundred" prevents alteration fraud better than digits. It also appears constantly in addresses ("One Hundred Main Street") and formal writing. This page shows the conversion live plus a table of nearby numbers so you can see how the pattern extends to 101, 110 and beyond.',
    faq: [
      ['How do you write 100 in words?', 'One Hundred — capitalize both words in formal contexts.'],
      ['Is it "One Hundred" or "A Hundred"?', 'Both are correct; "One Hundred" is standard for checks and formal documents, "A Hundred" is common in speech.'],
      ['How do you write 101 in words?', 'One Hundred One (American) or One Hundred and One (British).']
    ]
  },
  {
    slug: '1000-to-words', h1: 'Convert 1000 to Words', value: '1000', mode: 'plain',
    tableNums: [1000, 1001, 1010, 1100, 2000, 10000],
    p1: 'One thousand in words is "One Thousand" — the second major scale word after hundred. The pattern for thousands mirrors hundreds: the multiplier becomes words followed by "Thousand", then the remainder follows directly. So 1,001 is "One Thousand One" and 1,100 is "One Thousand One Hundred" — no "and" in American English.',
    p2: 'The word "thousand" comes from the Old English "þūsend", related to the concept of a large counted group. On checks, 1,000 is written "One Thousand and 00/100" to prevent fraud. Understanding thousands in words is essential for reading financial documents, legal filings and any formal amount — this page converts 1000 live and shows the pattern for surrounding numbers.',
    faq: [
      ['How do you write 1000 in words?', 'One Thousand — capitalize both words in formal writing.'],
      ['How do you write 1100 in words?', 'One Thousand One Hundred (American English, no "and").'],
      ['Is it "one thousand" or "a thousand"?', 'Both correct — "One Thousand" is preferred on checks and formal documents.']
    ]
  },
  {
    slug: '10000-to-words', h1: 'Convert 10000 to Words', value: '10000', mode: 'plain',
    tableNums: [10000, 10001, 10100, 11000, 50000, 100000],
    p1: 'Ten thousand in words is "Ten Thousand" — note that 10,000 uses "Ten" not "One Zero Thousand". The thousands group is converted as its own number (10 → "Ten"), then "Thousand" is appended. So 10,001 is "Ten Thousand One" and 50,000 is "Fifty Thousand".',
    p2: 'Five-digit numbers like 10,000 are where written amounts start appearing on checks, invoices and contracts. The rule stays consistent: convert the part before "thousand" to words (ten, eleven, twenty-one...), add "Thousand", then write the remainder. This converter handles any number up to trillions — paste 10000 above or try the table values to see the pattern.',
    faq: [
      ['How do you write 10000 in words?', 'Ten Thousand — the thousands group (10) becomes "Ten" plus "Thousand".'],
      ['How do you write 10100 in words?', 'Ten Thousand One Hundred.'],
      ['What about numbers like 21000?', 'Twenty-One Thousand — the multiplier 21 is hyphenated before "Thousand".']
    ]
  },
  {
    slug: '123-to-words', h1: 'Convert 123 to Words', value: '123', mode: 'plain',
    tableNums: [120, 121, 122, 123, 130, 200],
    p1: 'One hundred twenty-three in words is "One Hundred Twenty-Three" — the classic example that demonstrates every rule at once: hundreds place, hyphenated tens-and-ones compound, and no "and" in American style. The "Twenty-Three" part is hyphenated because English joins tens and ones with a hyphen (twenty-one through ninety-nine).',
    p2: '123 is the most famous teaching example for number words because it exercises hundreds, tens and ones simultaneously. It also shows the difference between American "One Hundred Twenty-Three" and British "One Hundred and Twenty-Three". Use this converter to see 123 in words instantly, or check the table for neighboring values like 121 and 130.',
    faq: [
      ['How do you write 123 in words?', 'One Hundred Twenty-Three (American) or One Hundred and Twenty-Three (British).'],
      ['Why is there a hyphen in Twenty-Three?', 'English hyphenates all compound numbers from twenty-one to ninety-nine.'],
      ['Is 123 a "round" number?', 'No — round numbers end in zeros (100, 200). 123 is a specific count needing all three place words.']
    ]
  },
  {
    slug: '500-to-words', h1: 'Convert 500 to Words', value: '500', mode: 'plain',
    tableNums: [400, 500, 501, 600, 700, 999],
    p1: 'Five hundred in words is "Five Hundred" — a round hundreds number with no remainder. Round hundreds (200, 300, ... 900) are the simplest three-digit conversions: just the ones digit word plus "Hundred". Add a remainder and it becomes "Five Hundred One" or "Five Hundred Fifty".',
    p2: '500 is a common amount in pricing, scores and measurements, so knowing "Five Hundred" matters for checks and invoices. The hundreds pattern scales predictably — 500 is exactly halfway through the three-digit range, making it a useful anchor for learning the system. The table below shows how 400, 600 and 999 fit the same pattern.',
    faq: [
      ['How do you write 500 in words?', 'Five Hundred — capitalize both words formally.'],
      ['How do you write 550 in words?', 'Five Hundred Fifty — no "and" in American English.'],
      ['Is 500 spelled "Five Hundred" or "Five Hundred Point"?', 'Just "Five Hundred" — "point" is only for decimals like 500.5.']
    ]
  },
  {
    slug: 'usd-to-words', h1: 'Convert USD to Words', value: '1234.56', mode: 'usd',
    tableNums: [0.75, 99.99, 100, 500.50, 1234.56, 10000],
    p1: 'Writing US dollar amounts in words follows a specific convention: the dollar amount becomes words followed by "Dollar" or "Dollars", then "and", then the cents as words with "Cent" or "Cents". So $1,234.56 reads "One Thousand Two Hundred Thirty-Four Dollars and Fifty-Six Cents". This format is legally required on checks in the United States.',
    p2: 'The dollar-to-words format prevents check fraud — the written amount must match the numeric box, and spelling it out makes alteration obvious. Cents use the same number-words system (Fifty-Six Cents, not "Fifty-Six pennies"). This page converts dollar amounts live: enter any value and the tool appends "Dollars and X Cents" automatically, including edge cases like $0.75 (just "Seventy-Five Cents").',
    faq: [
      ['How do you write $1234.56 in words?', 'One Thousand Two Hundred Thirty-Four Dollars and Fifty-Six Cents.'],
      ['How do you write $0.75 in words?', 'Seventy-Five Cents — when there are no dollars, only cents are written.'],
      ['Why do checks need amounts in words?', 'The written amount legally overrides the numeric box if they disagree — spelling it out prevents alteration fraud.']
    ]
  },
  {
    slug: 'eur-to-words', h1: 'Convert EUR to Words', value: '1234.56', mode: 'eur',
    tableNums: [0.99, 10.50, 100, 999.99, 1234.56, 5000],
    p1: 'Writing euro amounts in words mirrors the dollar format: "One Thousand Two Hundred Thirty-Four Euros and Fifty-Six Cents". The euro symbol (€) replaces the dollar sign, and cents remain "Cents" — the European convention also uses "and" before the cent amount just like American checks.',
    p2: 'Euro amounts in words appear on European invoices, legal contracts and formal documents across the Eurozone. One difference to note: some European styles write "One Thousand Two Hundred Thirty-Four Euros and Fifty-Six Cents" while others prefer the fraction style — this converter uses the cents convention consistently. Try values like €999.99 or €5,000 above to see the format instantly.',
    faq: [
      ['How do you write €1234.56 in words?', 'One Thousand Two Hundred Thirty-Four Euros and Fifty-Six Cents.'],
      ['Is it "Euros" or "Euro" for plural?', '"Euros" is standard plural in English; the currency name stays "Euro" in most European languages.'],
      ['How are euro cents written?', 'As "Cents" — e.g., €0.50 is "Fifty Cents", same as dollars.']
    ]
  },
  {
    slug: 'million-to-words', h1: 'Convert Million to Words', value: '1000000', mode: 'plain',
    tableNums: [1000000, 1000001, 1100000, 2000000, 5000000, 10000000],
    p1: 'One million in words is "One Million" — the third scale word, and the first where the multiplier matters. Millions work like thousands: the count before "Million" becomes words ("Two Million", "Twenty-Five Million"), then any remainder follows. So 1,100,000 is "One Million One Hundred Thousand".',
    p2: 'Millions appear constantly in finance, populations, budgets and news — "a 5 million audience", "€2 million funding". The million scale is where written numbers get long, which is exactly why this converter exists: it breaks 1,000,000 into "One Million" and appends the remaining thousands correctly. Try 2,500,000 or 10,000,000 in the table to see larger multipliers.',
    faq: [
      ['How do you write 1000000 in words?', 'One Million — capitalize both words formally.'],
      ['How do you write 2500000 in words?', 'Two Million Five Hundred Thousand.'],
      ['What comes after Million?', 'Billion (10^9), then Trillion (10^12) — each scale word is 1,000 times the previous.']
    ]
  },
  {
    slug: 'billion-to-words', h1: 'Convert Billion to Words', value: '1000000000', mode: 'plain',
    tableNums: [1000000000, 2000000000, 5000000000, 10000000000, 100000000000],
    p1: 'One billion in words is "One Billion" — the fourth scale word, equal to 1,000,000,000 (one thousand million). Billions follow the same multiplier pattern: 2,000,000,000 is "Two Billion", and 5,500,000,000 is "Five Billion Five Hundred Million".',
    p2: 'Billions show up in national budgets, company valuations, populations and scientific quantities. The scale is large enough that precision matters — "billion" vs "trillion" is a thousand-fold difference. This converter handles the full chain: billions decompose into millions, thousands and ones automatically. Enter 1,000,000,000 above or test the table values to see billion-scale words.',
    faq: [
      ['How do you write 1000000000 in words?', 'One Billion — 1 followed by nine zeros.'],
      ['Is a billion a thousand million?', 'Yes — 1 billion = 1,000 million = 10^9.'],
      ['How do you write 2500000000 in words?', 'Two Billion Five Hundred Million.']
    ]
  },
  {
    slug: 'decimals-to-words', h1: 'Convert Decimals to Words', value: '1234.56', mode: 'plain',
    tableNums: [0.5, 0.75, 3.14, 42.05, 1234.56, 999.99],
    p1: 'Writing decimals in words uses the "and X/100" convention for two decimal places: 1234.56 becomes "One Thousand Two Hundred Thirty-Four and 56/100". The integer part converts normally, then "and" introduces the fractional part as a fraction over 100. For single decimals like 0.5, the fraction is "5/10" written as "and 50/100" after padding.',
    p2: 'Decimals in words appear on checks (where cents are sometimes written as fractions), in measurements ("point five kilometers" in speech), and in financial documents. This converter automatically pads single-digit decimals to two places — 0.5 becomes "and 50/100" — so the fraction always has a consistent denominator. Try 3.14 or 42.05 above to see the pattern.',
    faq: [
      ['How do you write 1234.56 in words?', 'One Thousand Two Hundred Thirty-Four and 56/100.'],
      ['How is 0.5 written in words?', 'Zero and 50/100 — the decimal is padded to two digits for a consistent /100 denominator.'],
      ['Can I write decimals as "point"?', 'In speech yes ("point five"), but formal written amounts use the fraction style "and 50/100" or currency cents.']
    ]
  }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const TOOL_MARKUP = `
        <div class="tz-grid">
          <div>
            <label class="result-label" for="n2w-input">Number</label>
            <input id="n2w-input" class="text-input" type="text" inputmode="decimal" value="0" placeholder="e.g. 1234.56" spellcheck="false" autocomplete="off" aria-label="Number to convert" />
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="n2w-btn" class="btn btn-primary" type="button">Convert to Words</button>
          <button id="n2w-copy" class="btn btn-secondary" type="button">Copy</button>
        </div>

        <div class="n2w-output-wrap" style="margin-top:20px;">
          <label class="result-label" for="n2w-output">Result</label>
          <textarea id="n2w-output" class="text-input n2w-output" readonly rows="3" aria-label="Converted words"></textarea>
        </div>

        <p class="tool-status" id="n2w-status" role="status"></p>`;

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
      { "@type": "ListItem", "position": 3, "name": "Number to Words", "item": "https://winarty.com/calculators/number-to-words/" },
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
        <a href="../index.html">Number to Words</a>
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
      <li><a href="../index.html">Number to Words</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
      <li><a href="../../percentage-calculator/index.html">Percentage Calculator</a></li>
      <li><a href="../../loan-calculator/index.html">Loan Calculator</a></li>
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

  <script>window.N2W_VALUE = null; window.N2W_MODE = 'plain';</script>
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
  const url = `https://winarty.com/calculators/number-to-words/${p.slug}/`;
  const title = `Free ${p.h1} - Instant Conversion | Winarty`;
  const desc = `${p.h1}: see the exact written form, a conversion table for related numbers, and copy-ready output. Free, private, no sign-up.`;
  const table = buildTable(p.mode, p.tableNums);

  const html = PAGE_CHROME.head(p, url, title, desc)
    + PAGE_CHROME.header(p)
    + `
      <h1 class="page-title">${esc(p.h1)}</h1>
      <p class="page-subtitle">Enter any number below — the converter is pre-filled with ${fmtNum(p.value)}.</p>

      <section class="card tool-card" aria-label="${esc(p.h1)}">
${TOOL_MARKUP}
      </section>

      <section class="card market-card" aria-label="Conversion table">
        <h2>${esc(p.h1)} — conversion table</h2>
${table}
      </section>

      <section class="card market-card" aria-label="About this conversion">
        <h2>Writing this number in words</h2>
        <p>${p.p1}</p>
        <p>${p.p2}</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${p.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>
`
    + PAGE_CHROME.tail.replace(
      "window.N2W_VALUE = null; window.N2W_MODE = 'plain';",
      `window.N2W_VALUE = '${p.value}'; window.N2W_MODE = '${p.mode}';`
    );

  const dir = path.join(BASE, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', p.slug);
}
console.log('done:', PAGES.length, 'pages');
