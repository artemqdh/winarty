/* Generates the 3 image converter pages: webp-to-png, png-to-jpg, jpg-to-png */
const fs = require('fs');

const TOOLS = {
  'webp-to-png': {
    title: 'Convert WebP to PNG Online - Free & Private | Winarty',
    desc: 'Convert WebP images to PNG instantly in your browser. Free, fast, and 100% private — no uploads, no sign-up.',
    h1: 'WebP to PNG Converter',
    sub: 'Convert WebP images to PNG format — free, private, and 100% in your browser.',
    accept: 'image/webp',
    acceptLabel: 'WebP images',
    seo1: 'WebP is the modern image format built for the web: it delivers dramatically smaller file sizes than PNG or JPEG while maintaining excellent quality, which is why Google, Chrome, and every major website rely on it for fast page loads. But PNG still wins in compatibility — older apps, design tools, Windows photo viewers, and countless upload forms still reject or misrender WebP files.',
    seo2: 'This converter bridges the gap: drop in a WebP and get a lossless PNG download in seconds. Everything runs locally in your browser using the HTML5 canvas — your image is never uploaded to a server, so even private photos stay completely safe. There are no watermarks, file-size limits, or daily caps.',
    faq: [
      ['How do I convert WebP to PNG?', 'Drag and drop your WebP file into the box or click to browse, then press Convert. The tool decodes the image and re-encodes it as PNG entirely in your browser — no upload required.'],
      ['Is the conversion lossless?', 'Yes — PNG is a lossless format, so the converted image preserves every pixel exactly as decoded from the WebP. Note that WebP itself may have been lossy when originally created, which this converter cannot recover.'],
      ['Why convert WebP to PNG at all?', 'For compatibility: some apps, operating systems, and upload portals do not support WebP. PNG opens everywhere and preserves transparency, making it the safest universal format for sharing.'],
    ],
  },
  'png-to-jpg': {
    title: 'Convert PNG to JPG Online - Reduce Image Size | Winarty',
    desc: 'Convert PNG images to JPG instantly to reduce file size. Perfect for photos and email attachments. Free, private, no sign-up.',
    h1: 'PNG to JPG Converter',
    sub: 'Convert PNG images to JPG format to shrink file size — free, private, and 100% in your browser.',
    accept: 'image/png',
    acceptLabel: 'PNG images',
    seo1: 'PNG is great for graphics with sharp edges, text, and transparency — but it is a lossless format, which means photo-heavy PNGs can be enormous. JPG (JPEG) uses lossy compression designed for photographic content, typically shrinking files by 50–80% with barely visible quality loss at high settings.',
    seo2: 'This converter draws your PNG onto a canvas and exports it as a JPG at 0.9 quality — the sweet spot where photos look great but file sizes drop dramatically. Ideal for email attachments, website uploads with size limits, and sharing photos on platforms that prefer JPG. Everything happens locally in your browser; your images never leave your device.',
    faq: [
      ['How do I convert PNG to JPG?', 'Drop your PNG into the box or click to browse, then press Convert. The image is re-encoded as JPG at 90% quality and downloaded automatically — all inside your browser.'],
      ['Will converting PNG to JPG reduce file size?', 'Usually dramatically — often by 50% or more for photos. JPG cannot store transparency, so transparent areas become white. For screenshots and graphics with text, PNG may still be smaller; for photos, JPG wins.'],
      ['Does JPG conversion lose quality?', 'JPG is lossy, so there is some compression — but at 0.9 quality the difference is nearly invisible to the eye. If you need a perfectly lossless file, use the JPG to PNG converter instead.'],
    ],
  },
  'jpg-to-png': {
    title: 'Convert JPG to PNG Online - Free Lossless Converter | Winarty',
    desc: 'Convert JPG images to lossless PNG format instantly in your browser. Free, private, no sign-up — perfect for graphic design work.',
    h1: 'JPG to PNG Converter',
    sub: 'Convert JPG images to lossless PNG format — free, private, and 100% in your browser.',
    accept: 'image/jpeg,image/jpg',
    acceptLabel: 'JPG/JPEG images',
    seo1: 'JPG is the most common image format on the web because it is small — but it achieves that size through lossy compression that permanently discards image data every time it is saved. PNG is lossless: converting a JPG to PNG preserves every pixel of the decoded image without further degradation.',
    seo2: 'Designers and editors convert JPG to PNG for good reasons: PNG supports full alpha transparency (essential for logos and overlays), handles sharp text and edges without compression artifacts, and is the preferred format for screenshots and graphics in most professional workflows. This tool runs entirely in your browser — your image data never touches a server.',
    faq: [
      ['How do I convert JPG to PNG?', 'Drag your JPG into the dropzone or click to browse, then press Convert. The tool re-encodes the image as a lossless PNG and downloads it automatically — no upload, no server.'],
      ['Is JPG to PNG conversion lossless?', 'The conversion itself is lossless — PNG stores every pixel exactly as decoded. However, the original JPG already lost data when it was first compressed, and that cannot be recovered. For best results, convert from the original source file when possible.'],
      ['Why would I need a PNG instead of a JPG?', 'PNG supports transparency, renders sharp text and edges cleanly, and is required by many design tools, game engines, and app stores. If you are editing graphics or need a transparent background, PNG is the right choice.'],
    ],
  },
};

const OTHERS = {
  'webp-to-png': ['png-to-jpg', 'jpg-to-png', 'webp-converter', 'image-compressor'],
  'png-to-jpg': ['jpg-to-png', 'webp-to-png', 'webp-converter', 'image-compressor'],
  'jpg-to-png': ['png-to-jpg', 'webp-to-png', 'webp-converter', 'image-compressor'],
};
const NAMES = {
  'webp-to-png': 'WebP to PNG', 'png-to-jpg': 'PNG to JPG', 'jpg-to-png': 'JPG to PNG',
  'webp-converter': 'WebP Converter', 'image-compressor': 'Image Compressor',
};
const href = (t) => t === 'webp-converter' || t === 'image-compressor'
  ? `../${t}/index.html` : `../${t}/index.html`;

function page(t) {
  const c = TOOLS[t];
  const faqJson = c.faq.map(([q, a]) => `      {\n        "@type": "Question",\n        "name": ${JSON.stringify(q)},\n        "acceptedAnswer": { "@type": "Answer", "text": ${JSON.stringify(a)} }\n      }`).join(',\n');
  const otherLis = OTHERS[t].map((o) => `      <li><a href="${href(o)}">${NAMES[o]}</a></li>`).join('\n');

  return `<!DOCTYPE html>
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
  <title>${c.title}</title>
  <link rel="icon" type="image/png" href="../../favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg" />
  <link rel="shortcut icon" href="../../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../../apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="../../site.webmanifest" />
  <meta name="description" content="${c.desc}" />
  <link rel="canonical" href="https://winarty.com/file-tools/${t}/">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Winarty ${c.h1}",
    "url": "https://winarty.com/file-tools/${t}/",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Any",
    "description": ${JSON.stringify(c.desc)},
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
${faqJson}
    ]
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "File Tools", "item": "https://winarty.com/file-tools/" },
      { "@type": "ListItem", "position": 3, "name": "${c.h1}", "item": "https://winarty.com/file-tools/${t}/" }
    ]
  }
  </script>
  <link rel="stylesheet" href="styles.css">
  <link rel="stylesheet" href="../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap" rel="stylesheet" />
</head>
<body>

  <div class="page">

    <header class="site-header">
      <a class="brand" href="../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${c.h1}</small>
        </span>
      </a>
      <div class="header-right">
        <a class="back-link" href="../index.html">&larr; File Tools</a>
      </div>
    </header>

    <main>

      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="../index.html">File Tools</a>
        <span class="sep">/</span>
        <span class="current">${c.h1}</span>
      </nav>

      <h1 class="page-title">${c.h1}</h1>
      <p class="page-subtitle">${c.sub}</p>

      <section class="card tool-card" aria-label="${c.h1}">

        <div id="dropzone" class="dropzone" tabindex="0" role="button" aria-label="Add an image — click or drag and drop">
          <svg class="dropzone-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="3"/>
            <circle cx="9" cy="9" r="2"/>
            <path d="M21 15l-5-5L5 21"/>
          </svg>
          <p class="dropzone-title">Drop ${c.acceptLabel} here or click to browse</p>
          <p class="dropzone-sub">${c.acceptLabel} &middot; processed locally in your browser</p>
          <input id="file-input" type="file" accept="${c.accept}" hidden />
        </div>

        <div id="preview-wrap" class="preview-wrap" hidden>
          <img id="preview-img" alt="Selected image preview" />
          <div class="preview-meta">
            <span id="preview-name"></span>
            <span id="preview-dims"></span>
          </div>
        </div>

        <div class="tool-actions">
          <button id="convert-btn" class="btn btn-primary" type="button" disabled>Convert</button>
          <button id="clear-btn" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <p class="tool-status" id="tool-status" role="status"></p>

      </section>

      <section class="card market-card" aria-label="About this converter">
        <h2>About this converter</h2>
        <p>${c.seo1}</p>
        <p>${c.seo2}</p>
      </section>

      <section class="card market-card other-converters" aria-label="Other image converters">
        <h2>Other Image Converters</h2>
        <ul class="other-converters-list">
${otherLis}
        </ul>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${c.faq.map(([q, a]) => `        <h3>${q}</h3>\n        <p>${a}</p>`).join('\n')}
      </section>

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
    <p><a href="../../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
      <li><a href="../index.html">All File Tools</a></li>
      <li><a href="../pdf-to-word/index.html">PDF to Word</a></li>
      <li><a href="../jpg-to-pdf/index.html">Photos to PDF</a></li>
      <li><a href="../image-to-text/index.html">Image to Text (OCR)</a></li>
      <li><a href="../image-compressor/index.html">Image Compressor</a></li>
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
        <a href="../../games/index.html">Games</a>
        <a href="../../developer-tools/index.html">Developer Tools</a>
        <a href="../index.html">File &amp; PDF Tools</a>
        <a href="../../text-tools/index.html">Text Tools</a>
        <a href="../../calculators/index.html">Calculators</a>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <a href="../../privacy-policy/index.html">Privacy Policy</a>
        <a href="../../terms-of-service/index.html">Terms of Service</a>
        <a href="../../about/index.html">About</a>
        <a href="../../contact/index.html">Contact</a>
        <a href="#" class="cookie-settings" onclick="if(window.__unicapi){window.__unicapi('openunic');}return false;">Cookie Settings</a>
      </div>
    </div>
    <p class="footer-copy">&copy; 2026 Winarty — free browser tools &middot; your data never leaves your device</p>
  </footer>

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
  <script src="script.js"></script>
</body>
</html>
`;
}

for (const t of Object.keys(TOOLS)) {
  fs.writeFileSync(`file-tools/${t}/index.html`, page(t));
  console.log('wrote', t);
}
