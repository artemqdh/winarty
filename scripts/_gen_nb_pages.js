/* Generates the 10 programmatic number-base pair pages for developer-tools/number-base-converter/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'developer-tools', 'number-base-converter');

const BASES = {
  dec: { label: 'Decimal', radix: 10 },
  hex: { label: 'Hexadecimal', radix: 16 },
  bin: { label: 'Binary', radix: 2 },
  oct: { label: 'Octal', radix: 8 }
};

function buildTable(from, to, samples) {
  const rows = samples.map((s) => {
    const dec = parseInt(s, BASES[from].radix);
    const out = dec.toString(BASES[to].radix);
    return `          <tr><td>${s}</td><td>${out}</td></tr>`;
  }).join('\n');
  return `        <table class="conv-table">
          <thead><tr><th>${BASES[from].label}</th><th>${BASES[to].label}</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table>`;
}

const PAIRS = [
  {
    slug: 'decimal-to-hex', from: 'dec', to: 'hex', value: '255', samples: ['0', '1', '10', '15', '16', '31', '100', '255'],
    p1: 'Converting decimal to hexadecimal is how programmers read memory addresses, color codes and bit flags. The method: repeatedly divide by 16 and record remainders — 10 through 15 become A through F. 255 decimal becomes FF hex, which is why white in CSS is #FFFFFF: each byte pair is a hex number from 00 to FF.',
    p2: 'Hex dominates computing because it maps cleanly onto binary — each hex digit is exactly 4 bits (one nibble), so FF is 11111111. Programmers use hex over decimal because 0xFF is far easier to read and write than 255 when thinking in bytes, and easier than binary because it is a quarter of the length.',
    faq: [
      ['How do I convert decimal to hex?', 'Divide by 16 repeatedly and use A-F for remainders 10-15. 255 ÷ 16 = 15 remainder 15, so 255 = 0xFF.'],
      ['What is 255 in hex?', 'FF (or 0xFF). It is the maximum value of a single byte.'],
      ['Why do programmers use hex?', 'Each hex digit equals 4 bits, so hex is compact yet maps exactly onto binary — ideal for colors, addresses and byte values.']
    ]
  },
  {
    slug: 'hex-to-decimal', from: 'hex', to: 'dec', value: 'FF', samples: ['0', '1', 'A', 'F', '10', '1A', 'FF', '100'],
    p1: 'Converting hexadecimal to decimal means expanding place values: each digit is multiplied by a power of 16, starting from the right. 0xFF = 15×16 + 15×1 = 255. 0x1A = 1×16 + 10 = 26. This is the inverse of decimal-to-hex and the first step when you need to do math on hex values.',
    p2: 'You will meet hex constantly: #FF5733 is an orange-red color, file permissions like 0x755 describe Unix access rights, and error codes are often hex. If a hex value ever looks mysterious, converting to decimal reveals its actual magnitude — FF is just 255, a single byte at maximum.',
    faq: [
      ['How do I convert hex to decimal?', 'Multiply each digit by powers of 16 and sum. 0x1A = 1×16 + 10×1 = 26.'],
      ['What is 0xFF in decimal?', '255 — the largest value a single byte can hold.'],
      ['Does this converter accept 0x prefixes?', 'Yes — a leading 0x is stripped automatically before conversion.']
    ]
  },
  {
    slug: 'decimal-to-binary', from: 'dec', to: 'bin', value: '42', samples: ['0', '1', '5', '10', '16', '42', '100', '255'],
    p1: 'Converting decimal to binary is the purest form of number-base conversion: keep dividing by 2 and record the remainders, then read them bottom-to-top. 42 becomes 101010 — each 1 or 0 is one bit. This is literally how computers represent every number internally.',
    p2: 'Binary is verbose — 255 needs eight digits (11111111) versus two hex digits (FF) — so humans rarely write it directly. But understanding decimal-to-binary explains everything else: why bytes are 8 bits, why colors use hex (4 bits per digit), and why 2^10 = 1024 is the "kilo" of computing.',
    faq: [
      ['How do I convert decimal to binary?', 'Divide by 2 repeatedly, record remainders, read them in reverse. 42 → 101010.'],
      ['What is 10 in binary?', '1010 — the digits 1, 0, 1, 0 represent 8 + 2.'],
      ['Why does binary use only 0 and 1?', 'Digital circuits have two stable states (on/off), so base 2 maps directly onto hardware.']
    ]
  },
  {
    slug: 'binary-to-decimal', from: 'bin', to: 'dec', value: '101010', samples: ['0', '1', '10', '101', '1101', '101010', '11111111'],
    p1: 'Converting binary to decimal sums place values of powers of 2: each bit position from the right is worth 1, 2, 4, 8, 16... 101010 = 32 + 8 + 2 = 42. This is the fundamental operation behind every digital system — your CPU does it billions of times per second.',
    p2: 'Binary strings get long fast: a 32-bit integer can be ten decimal digits, and a single color channel is eight bits. That is why hex exists as shorthand — 11111111 is FF, much easier to scan. Still, binary-to-decimal is the base skill: if you can expand powers of 2, every other conversion follows.',
    faq: [
      ['How do I convert binary to decimal?', 'Multiply each bit by its power of 2 and add. 101 = 4 + 0 + 1 = 5.'],
      ['What is 11111111 in decimal?', '255 — eight bits all set is the maximum byte value.'],
      ['Why is binary important?', 'It is the native language of computers — all data is ultimately stored and processed as bits.']
    ]
  },
  {
    slug: 'hex-to-binary', from: 'hex', to: 'bin', value: 'A5', samples: ['0', '1', 'F', '10', 'A5', 'FF', '100'],
    p1: 'Converting hex to binary is nearly trivial: each hex digit expands to exactly 4 bits. 0 becomes 0000, F becomes 1111, A becomes 1010. So 0xA5 = 1010 0101 — the digits map one-to-one onto nibbles, which is why programmers love hex as binary shorthand.',
    p2: 'This 4-bits-per-digit relationship is the foundation of computing notation. A byte (8 bits) is always two hex digits: FF is 11111111, 41 is 0100 0001 (the ASCII code for "A"). Bitwise operations like AND and OR are often written in hex because each hex digit manipulates a clean 4-bit chunk.',
    faq: [
      ['How do I convert hex to binary?', 'Replace each hex digit with its 4-bit binary equivalent. A → 1010, F → 1111.'],
      ['What is 0xFF in binary?', '11111111 — eight ones, the maximum byte value.'],
      ['Why does one hex digit equal 4 bits?', '16 = 2^4, so each hex digit (0-F) perfectly encodes 4 binary digits.']
    ]
  },
  {
    slug: 'binary-to-hex', from: 'bin', to: 'hex', value: '11010101', samples: ['0', '1', '1010', '1111', '10100101', '11111111', '100000000'],
    p1: 'Converting binary to hex groups the bits into nibbles of 4, from the right, then converts each nibble to a hex digit. 11010101 → 1101 0101 → D5. If the bit count is not a multiple of 4, pad the left with zeros: 101 → 0101 → 5.',
    p2: 'This is the most common conversion programmers do mentally — reading a byte like 01000001 as 0x41 (ASCII "A") or a permission mask like 111101101 as hex. Memorize the nibble table (0001=1, 0010=2 ... 1111=F) and binary-to-hex becomes instant pattern recognition.',
    faq: [
      ['How do I convert binary to hex?', 'Group bits into nibbles of 4 from the right and convert each group. 10100101 → A5.'],
      ['What if the binary has not enough bits?', 'Pad with leading zeros to complete the last nibble — 101 becomes 0101 = 5.'],
      ['What is 11111111 in hex?', 'FF — the maximum value of one byte.']
    ]
  },
  {
    slug: 'decimal-to-octal', from: 'dec', to: 'oct', value: '64', samples: ['0', '1', '7', '8', '10', '64', '100', '255'],
    p1: 'Converting decimal to octal uses base 8 — digits 0 through 7. Repeatedly divide by 8 and read remainders in reverse. 64 decimal becomes 100 octal (64 = 1×64 + 0×8 + 0). Octal survives in computing mainly through Unix file permissions, where chmod 755 means rwxr-xr-x.',
    p2: 'Octal was once the preferred shorthand for binary because 8 = 2^3 — each octal digit maps cleanly to 3 bits, making 777 octal equal to 111 111 111 binary. Modern systems have largely replaced octal with hex (which maps to 4 bits and covers bytes exactly), but octal permissions remain everywhere in Linux.',
    faq: [
      ['How do I convert decimal to octal?', 'Divide by 8 repeatedly and read remainders in reverse. 64 → 100.'],
      ['What is 8 in octal?', '10 — one eight and zero ones, the first two-digit octal number.'],
      ['Where is octal used today?', 'Primarily Unix/Linux file permissions — chmod 755 grants owner full access and group/others read+execute.']
    ]
  },
  {
    slug: 'octal-to-decimal', from: 'oct', to: 'dec', value: '377', samples: ['0', '1', '7', '10', '17', '377', '777'],
    p1: 'Converting octal to decimal expands place values of powers of 8. 377 octal = 3×64 + 7×8 + 7 = 255 decimal. If you know hex, octal works the same way with base 8 — each digit is worth 8^n. This is how Unix permission bits resolve: 755 octal = 493 decimal = rwxr-xr-x.',
    p2: 'Octal feels obscure until you meet it in file permissions, where it is still standard: ls -l shows rwx strings but chmod commands use octal. 400 = read-only, 644 = standard files, 755 = executables. Understanding octal-to-decimal lets you decode exactly what those permission numbers grant.',
    faq: [
      ['How do I convert octal to decimal?', 'Multiply each digit by powers of 8 and add. 377 = 3×64 + 7×8 + 7 = 255.'],
      ['What is 777 octal in decimal?', '511 — the maximum value of three octal digits (three bytes worth of permission bits).'],
      ['What does chmod 755 mean?', 'Owner gets 7 (rwx), group and others get 5 (r-x): rwxr-xr-x — standard for executables.']
    ]
  },
  {
    slug: 'hex-to-octal', from: 'hex', to: 'oct', value: 'FF', samples: ['0', '1', '7', '10', 'FF', '100', '1A5'],
    p1: 'Converting hex to octal is easiest through decimal: hex → decimal (powers of 16) → octal (divide by 8). 0xFF = 255 decimal = 377 octal. You can also go via binary — expand each hex digit to 4 bits, regroup into 3-bit chunks, convert each chunk to octal — which is how the conversion was done by hand for decades.',
    p2: 'You will rarely need hex-to-octal directly, but the underlying skill matters: understanding that both are just compact notations for binary. 0xFF and 377 octal both describe the same 8 bits set to 1. Programmers switch between bases constantly — hex for bytes, octal for permission triples, decimal for human quantities.',
    faq: [
      ['How do I convert hex to octal?', 'Convert via decimal (or binary): 0xFF = 255 decimal = 377 octal.'],
      ['What is 0x10 in octal?', '20 — 16 decimal is 20 octal.'],
      ['Is hex or octal more common?', 'Hex is far more common in modern computing; octal survives mainly in Unix file permissions.']
    ]
  },
  {
    slug: 'octal-to-hex', from: 'oct', to: 'hex', value: '377', samples: ['0', '1', '7', '10', '17', '377', '777'],
    p1: 'Converting octal to hex follows the same via-decimal path: octal → decimal (powers of 8) → hex. 377 octal = 255 decimal = 0xFF. The binary route also works — each octal digit is 3 bits, regroup into 4-bit nibbles for hex digits.',
    p2: 'Octal-to-hex conversions come up when working with legacy Unix permissions expressed in octal that need to be represented in modern hex notation, or when reading old documentation that mixes both bases. The math is identical to any base conversion — the converter handles the intermediate decimal step automatically.',
    faq: [
      ['How do I convert octal to hex?', 'Convert octal to decimal first (powers of 8), then decimal to hex. 377 → 255 → 0xFF.'],
      ['What is 777 octal in hex?', '0x1FF — 511 decimal expressed in hexadecimal.'],
      ['Why convert between octal and hex?', 'Both encode binary compactly; converting is useful when mixing legacy permission octal with modern hex notation.']
    ]
  }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const TOOL_MARKUP = (from, to) => `
        <div class="cu-grid">
          <div>
            <label class="result-label" for="nb-value">Value</label>
            <input id="nb-value" class="text-input" type="text" value="255" spellcheck="false" autocomplete="off" aria-label="Value to convert" />
          </div>
          <div>
            <label class="result-label" for="nb-from">From Base</label>
            <select id="nb-from" class="text-input" aria-label="From base"></select>
          </div>
          <div>
            <label class="result-label" for="nb-to">To Base</label>
            <select id="nb-to" class="text-input" aria-label="To base"></select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="nb-btn" class="btn btn-primary" type="button">Convert</button>
          <button id="nb-swap" class="btn btn-secondary" type="button">⇄ Swap Bases</button>
        </div>

        <div id="nb-result" class="cu-result" hidden>
          <div class="cu-result-value" id="nb-out">—</div>
          <div class="cu-result-formula" id="nb-steps"></div>
        </div>

        <p class="tool-status" id="nb-status" role="status"></p>`;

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
    "name": "Winarty ${p.fromLabel} to ${p.toLabel} Converter",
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
      { "@type": "ListItem", "position": 3, "name": "Number Base Converter", "item": "https://winarty.com/developer-tools/number-base-converter/" },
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
        <a href="../index.html">Number Base Converter</a>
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
      <li><a href="../index.html">Number Base Converter</a></li>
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

  <script>window.NB_FROM = ''; window.NB_TO = ''; window.NB_VALUE = '';</script>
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
  const url = `https://winarty.com/developer-tools/number-base-converter/${p.slug}/`;
  const fromLabel = BASES[p.from].label;
  const toLabel = BASES[p.to].label;
  const fromShort = p.from === 'dec' ? 'Decimal' : p.from === 'hex' ? 'Hexadecimal' : p.from === 'bin' ? 'Binary' : 'Octal';
  const title = `Free ${fromLabel} to ${toLabel} Converter - Instant | Winarty`;
  const desc = `Convert ${p.from} to ${p.to} instantly with step-by-step logic. Free number base converter for binary, octal, decimal and hexadecimal. No sign-up.`;
  const h1 = `${fromLabel} to ${toLabel} Converter`;
  const table = buildTable(p.from, p.to, p.samples);

  const html = PAGE_CHROME.head({ ...p, fromLabel, toLabel }, url, title, desc)
    + PAGE_CHROME.header(fromLabel, toLabel)
    + `
      <h1 class="page-title">${h1}</h1>
      <p class="page-subtitle">Convert ${fromShort} values to ${toLabel.toLowerCase()} — see the decimal intermediate step.</p>

      <section class="card tool-card" aria-label="${h1}">
${TOOL_MARKUP(p.from, p.to)}
      </section>

      <section class="card market-card" aria-label="${fromLabel} to ${toLabel} conversion table">
        <h2>${fromLabel} to ${toLabel} conversion table</h2>
${table}
      </section>

      <section class="card market-card" aria-label="About ${p.from} to ${p.to}">
        <h2>Converting ${fromShort} to ${toLabel}</h2>
        <p>${p.p1}</p>
        <p>${p.p2}</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${p.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>
`
    + PAGE_CHROME.tail.replace(
      "window.NB_FROM = ''; window.NB_TO = ''; window.NB_VALUE = '';",
      `window.NB_FROM = '${p.from}'; window.NB_TO = '${p.to}'; window.NB_VALUE = '${p.value}';`
    );

  const dir = path.join(BASE, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', p.slug);
}
console.log('done:', PAIRS.length, 'pages');
