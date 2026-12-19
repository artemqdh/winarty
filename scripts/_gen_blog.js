/* Generates blog hub + 3 articles */
const fs = require('fs');

const ARTICLES = [
  {
    slug: 'how-to-split-pdf',
    title: 'How to Split a PDF for Free (Without Uploading It) | Winarty',
    desc: 'Learn how to split a PDF into individual pages or sections for free — without uploading sensitive documents to a server. A step-by-step privacy-first guide.',
    h1: 'How to Split a PDF for Free (Without Uploading It)',
    excerpt: 'Job applications, invoices, contracts — learn how to extract just the pages you need from a PDF safely, right in your browser.',
    sections: [
      ['Why Split a PDF in the First Place?', `<p>PDFs are the universal document format — but they're also stubbornly all-or-nothing. You can't easily pull page 3 out of a 40-page contract, and most services that "help" you split a file do it by uploading your document to their server first. That is a serious problem when the PDF contains anything sensitive: a signed lease, a tax return, medical records, or an application form with your personal details.</p>
      <p>The most common reasons people need to split PDFs are surprisingly mundane. Job seekers extract just the cover letter or a single portfolio page from a combined application packet. Accountants pull one invoice out of a monthly statement bundle. Students detach a single assignment from a course reader. Legal teams separate exhibits from filings. In every case, the document is private — which is exactly why uploading it to a random "free PDF tool" website is a gamble.</p>`],
      ['The Privacy Problem with Online PDF Splitters', `<p>Most free PDF splitter websites work the same way: you drag your file onto their page, it travels to their server, gets processed, and you download the result. Even if the site promises deletion, your document has still left your device — through their CDN, their analytics, their logs, and potentially their backups. For a public marketing brochure that's fine. For anything with your name, signature, or financial data on it, it isn't.</p>
      <p>There's also a quality problem. Server-side converters often recompress or re-render your PDF, which can subtly alter fonts, images, and formatting — the exact things that matter in a signed document.</p>`],
      ['The Safer Way: Split PDFs Locally in Your Browser', `<p>The alternative is a client-side converter — one that runs entirely on your device using JavaScript. Winarty's PDF Splitter uses Mozilla's pdf.js library (the same engine inside Firefox) to read your file locally, let you pick exactly which pages to extract, and reassemble them into a new PDF — all without a single byte leaving your computer. No upload, no account, no watermark, no file-size limit.</p>
      <p>The workflow is simple: drop in your PDF, choose the page range or individual pages you need, and download the result. Because processing happens in your browser, you can even disconnect from the internet after the page loads and it will keep working. For anyone handling sensitive documents — lawyers, accountants, HR teams, or just privacy-conscious individuals — this is the only responsible way to split a PDF.</p>`],
      ['When You Should (and Should Not) Trust an Online Tool', `<p>If the PDF is a public document — a restaurant menu, a software manual, a government form template — an online splitter is fine; the stakes are low. But if it contains anything you'd hesitate to email to a stranger, choose a local tool. The five minutes you save uploading to a server aren't worth the privacy trade-off.</p>`],
    ],
    cta: { text: 'Split Your PDF Privately — Try the Winarty PDF Splitter', href: '../../file-tools/pdf-splitter/index.html' },
    faq: [
      ['Is it safe to split PDFs online?', 'Only if the tool processes files locally in your browser. Server-based splitters require uploading your document, which risks exposing sensitive content. Winarty\'s PDF Splitter runs 100% client-side — your file never leaves your device.'],
      ['Can I split a PDF without installing software?', 'Yes. Browser-based tools like Winarty\'s PDF Splitter work entirely online with no downloads or installs — the processing happens in JavaScript on your device.'],
      ['Does splitting a PDF reduce its quality?', 'With client-side tools that copy the original PDF structure, quality is preserved exactly. Server-side tools that re-render pages can degrade fonts and images.'],
      ['How do I extract just one page from a PDF?', 'Upload the PDF to a splitter, select the page number you want (e.g., page 3), and download the new single-page PDF. Winarty\'s tool supports ranges like "1-3,7,12-15" too.'],
    ],
  },
  {
    slug: 'calculate-crypto-profit',
    title: "How to Calculate Crypto Profit and ROI (Beginner's Guide) | Winarty",
    desc: "Learn how to calculate crypto profit and ROI like a pro. Understand realized vs unrealized gains, why fees matter, and get the formula — plus a free calculator.",
    h1: "How to Calculate Crypto Profit and ROI (Beginner's Guide)",
    excerpt: "ROI, realized vs unrealized profit, and the fees that eat your gains — a plain-English guide to knowing what you actually made.",
    sections: [
      ['Why Knowing Your Real Profit Matters', `<p>Crypto makes it dangerously easy to feel rich. A coin doubles overnight, your portfolio screen shows green, and suddenly you're mentally calculating what you could buy. But paper gains aren't profit — and confusing the two is how beginners end up "up 40%" on paper while actually losing money once fees, spreads, and taxes are counted.</p>
      <p>Calculating real crypto profit isn't complicated math — it's just three numbers and one honest formula. This guide walks through it step by step, explains the concepts that trip people up, and shows you how to do it in seconds with a free calculator.</p>`],
      ['The Basic Formula: Profit = Sell Price − Buy Price', `<p>At its core, profit on a crypto trade is simple:</p>
      <p><strong>Profit = (Sell Price × Amount Sold) − (Buy Price × Amount Bought)</strong></p>
      <p>If you bought 0.5 BTC at $60,000 and sold it at $70,000, your gross profit is (0.5 × $70,000) − (0.5 × $60,000) = $35,000 − $30,000 = <strong>$5,000</strong>. Same math works for losses — if you sold at $55,000 instead, you'd have a −$2,500 loss.</p>
      <p>ROI (Return on Investment) expresses that profit as a percentage of what you put in: <strong>ROI = Profit ÷ Cost Basis × 100</strong>. In the example above: $5,000 ÷ $30,000 × 100 = <strong>16.7% ROI</strong>. ROI lets you compare trades of wildly different sizes — a $5,000 gain on $30,000 invested beats a $10,000 gain on $500,000 invested.</p>`],
      ['Realized vs Unrealized Profit', `<p>This distinction trips up almost every beginner. <strong>Unrealized profit</strong> is the gain shown on your portfolio right now — it's theoretical until you actually sell. <strong>Realized profit</strong> is locked in only when you sell (or spend) the crypto. If Bitcoin is up 30% but you haven't sold, you have $0 realized profit — just a number that could evaporate in a crash.</p>
      <p>For taxes and honest accounting, only realized gains count as income in most jurisdictions. Smart traders track both: unrealized profit tells you whether to hold, realized profit tells you what you've actually earned.</p>`],
      ['The Fees That Quietly Eat Your Profit', `<p>Here's the part beginners miss: exchange fees, trading spreads, and withdrawal fees all reduce your real profit. If your $5,000 gain was on a platform charging 0.1% per trade, you paid roughly $65 in fees — small, but at scale it matters. Day traders executing dozens of trades can lose 10–20% of gross profits to fees alone.</p>
      <p>Always calculate profit <em>net of fees</em>: subtract trading fees, network fees, and any spread costs from your gross gain before celebrating. A "winning" trade that's barely above break-even after fees is actually a loss in disguise.</p>`],
      ['The Easy Way: Let a Calculator Do It', `<p>Doing this math by hand for every trade gets tedious fast — especially when you're tracking dozens of buys at different prices (your "cost basis" becomes an average). Winarty's Crypto Profit Calculator handles it for you: enter your buy price, sell price, amount, and optional fees, and it computes gross profit, net profit, ROI percentage, and P&L instantly. It's free, private, and runs entirely in your browser — your numbers never touch a server.</p>`],
    ],
    cta: { text: 'Calculate Your Crypto Profit Instantly', href: '../../crypto-tools/crypto-profit-calculator/index.html' },
    faq: [
      ['What is ROI in crypto?', 'ROI (Return on Investment) is your profit expressed as a percentage of your initial investment. Formula: (Sell Value − Buy Value) ÷ Buy Value × 100. A 50% ROI means you made half your investment back as profit.'],
      ['What is the difference between realized and unrealized profit?', 'Unrealized profit is the paper gain shown while you still hold the asset — it can disappear. Realized profit is locked in only when you sell. For taxes, only realized gains typically count.'],
      ['Do trading fees count against crypto profit?', 'Yes — always calculate profit net of fees. Exchange trading fees, withdrawal fees, and bid-ask spreads all reduce your actual gain. A trade that looks profitable gross may be a loss after fees.'],
      ['How do I calculate profit with multiple buy prices?', 'Use average cost basis: total amount spent ÷ total coins bought = average buy price. Profit = (current or sell price − average buy price) × amount held. Track each purchase for accuracy.'],
    ],
  },
  {
    slug: 'compress-images-for-web',
    title: 'How to Compress Images for Your Website (Speed & SEO Guide) | Winarty',
    desc: 'Learn why image compression is critical for website speed and SEO. Compare JPG, PNG, and WebP formats and compress images free — no uploads needed.',
    h1: 'How to Compress Images for Your Website (Speed & SEO Guide)',
    excerpt: "Images are usually 50%+ of a page's weight. Here's how to compress them for speed, SEO, and better Core Web Vitals — for free.",
    sections: [
      ['Why Image Size Makes or Breaks Your Website', `<p>Here's a number that should change how you think about images: on a typical content page, images account for <strong>50–90% of the total page weight</strong>. A single uncompressed 12-megapixel photo can be 8 MB — larger than most entire websites. And page weight directly drives the metric Google uses to rank you: loading speed.</p>
      <p>Google's Core Web Vitals — specifically Largest Contentful Paint (LCP) — measure how fast your main content appears. If your hero image is a 5 MB JPG, LCP suffers, rankings slip, and visitors bounce before the page even renders. Compressing that same image to 200 KB can cut load time by seconds. It's the highest-ROI optimization most sites never do.</p>`],
      ['JPG vs PNG vs WebP: Which Format Should You Use?', `<p><strong>JPG (JPEG)</strong> is the workhorse for photos — lossy compression keeps files small with minimal visible quality loss. Use it for photography, banners, and anything with smooth gradients. Its weakness: no transparency, and repeated saves degrade quality.</p>
      <p><strong>PNG</strong> is lossless and supports transparency — ideal for logos, screenshots, icons, and graphics with sharp text or flat colors. The trade-off: PNG files are significantly larger than JPG for photos.</p>
      <p><strong>WebP</strong> is Google's modern format that does both: lossy and lossless modes, transparency support, and typically 25–35% smaller files than JPG/PNG at equivalent quality. It's the best choice for the web today — supported by every modern browser — but some older tools and platforms still don't accept it, which is where conversion comes in.</p>`],
      ['How Much Should You Compress?', `<p>Aim for images under <strong>200 KB each</strong> for content images, and under <strong>100 KB</strong> for icons and thumbnails. Quality settings of 75–85% for JPG and "high" for WebP hit the sweet spot — visually identical to the naked eye but dramatically smaller. Resize images to their actual display dimensions too: a 4000px photo displayed at 800px wastes 25× the bytes it needs.</p>
      <p>After uploading, check your PageSpeed Insights report — it will flag oversized images with specific savings estimates. If it says "serve images in next-gen formats," that's your cue to convert to WebP.</p>`],
      ['The Privacy-First Way to Compress', `<p>Most "free image compressor" websites require uploading your images to their servers — fine for stock photos, risky for client work, product shots, or anything confidential. Winarty takes a different approach: our Image Compressor and WebP Converter run entirely in your browser using HTML5 canvas. Your images are processed locally, compressed, and downloaded — they never leave your device. No upload queue, no watermarks, no file limits, and no account.</p>
      <p>The workflow is drag-and-drop simple: add your images, pick your format and quality, and download the optimized versions. For a batch of product photos or a full website audit, doing this locally is faster than uploading to a server anyway — your bandwidth stays yours.</p>`],
    ],
    cta: [
      { text: 'Compress Images for Free — Winarty Image Compressor', href: '../../file-tools/image-compressor/index.html' },
      { text: 'Convert to WebP — Winarty WebP Converter', href: '../../file-tools/webp-converter/index.html' },
    ],
    faq: [
      ['How much does image compression improve website speed?', 'Dramatically — compressing images from several MB to under 200 KB each can cut page load times by 50% or more. Since images are typically over half of page weight, it is the single biggest speed win available.'],
      ['What is the best image format for websites?', 'WebP is the best modern choice — 25–35% smaller than JPG/PNG with equal quality and full browser support. Use JPG for maximum compatibility with older tools, PNG when you need lossless quality or transparency.'],
      ['Does compressing images hurt SEO?', 'No — it helps it. Faster pages rank better in Google and improve Core Web Vitals scores. Google explicitly recommends compressing images; the only SEO risk is compressing so aggressively that images look pixelated.'],
      ['Can I compress images without uploading them?', 'Yes — browser-based tools like Winarty\'s Image Compressor process files locally with JavaScript. Your images never leave your device, which is safer for confidential or client work than server-based compressors.'],
    ],
  },
];

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const TODAY = 'December 9, 2026';

function articleJsonLd(a) {
  const faqJson = a.faq.map(([q, ans]) => `      {\n        "@type": "Question",\n        "name": ${JSON.stringify(q)},\n        "acceptedAnswer": { "@type": "Answer", "text": ${JSON.stringify(ans)} }\n      }`).join(',\n');
  return `  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": ${JSON.stringify(a.h1)},
    "description": ${JSON.stringify(a.desc)},
    "datePublished": "2026-12-09",
    "dateModified": "2026-12-09",
    "author": { "@type": "Organization", "name": "Winarty", "url": "https://winarty.com/" },
    "publisher": { "@type": "Organization", "name": "Winarty", "url": "https://winarty.com/" },
    "mainEntityOfPage": { "@type": "WebPage", "@id": "https://winarty.com/blog/${a.slug}/" }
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
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://winarty.com/blog/" },
      { "@type": "ListItem", "position": 3, "name": ${JSON.stringify(a.h1)}, "item": "https://winarty.com/blog/${a.slug}/" }
    ]
  }
  </script>`;
}

function articlePage(a) {
  const ctas = (Array.isArray(a.cta) ? a.cta : [a.cta]).map((c) => `
      <div class="cta-row">
        <a class="btn btn-primary cta-btn" href="${c.href}">${c.text}</a>
      </div>`).join('');
  const sections = a.sections.map(([h, body]) => `
      <h2>${h}</h2>
      ${body}`).join('\n');
  const faq = a.faq.map(([q, ans]) => `        <h3>${q}</h3>\n        <p>${ans}</p>`).join('\n');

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
  <title>${a.title}</title>
  <link rel="icon" type="image/png" href="../../favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg" />
  <link rel="shortcut icon" href="../../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../../apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="../../site.webmanifest" />
  <meta name="description" content="${a.desc}" />
  <link rel="canonical" href="https://winarty.com/blog/${a.slug}/">
${articleJsonLd(a)}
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
          <small>Blog</small>
        </span>
      </a>
      <div class="header-right">
        <a class="back-link" href="../index.html">&larr; Blog</a>
      </div>
    </header>

    <main>

      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="../index.html">Blog</a>
        <span class="sep">/</span>
        <span class="current">${a.h1}</span>
      </nav>

      <article class="card market-card article-body">
        <h1 class="page-title article-title">${a.h1}</h1>
        <p class="article-meta">By the Winarty team &middot; ${TODAY}</p>
        ${sections}
        <div class="cta-box">${ctas}</div>
      </article>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${faq}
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
      <li><a href="../index.html">Winarty Blog</a></li>
      <li><a href="../../file-tools/index.html">File &amp; PDF Tools</a></li>
      <li><a href="../../crypto-tools/index.html">Crypto Tools</a></li>
      <li><a href="../../text-tools/index.html">Text Tools</a></li>
      <li><a href="../resources/index.html">Free Tools Directory</a></li>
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
        <a href="../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../text-tools/index.html">Text Tools</a>
        <a href="../../calculators/index.html">Calculators</a>
      </div>
      <div class="footer-col">
        <h4>Resources</h4>
        <a href="../resources/index.html">Free Tools Directory</a>
        <a href="../index.html">Blog</a>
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
</body>
</html>
`;
}

function hubPage() {
  const cards = ARTICLES.map((a) => `      <a href="${a.slug}/index.html" class="dir-card blog-card">
        <h3>${a.h1}</h3>
        <p>${a.excerpt}</p>
        <span class="blog-card-meta">${TODAY} &middot; Read article &rarr;</span>
      </a>`).join('\n');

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
  <title>Winarty Blog - Free Tool Guides & How-To Articles | Winarty</title>
  <link rel="icon" type="image/png" href="../favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="../favicon.svg" />
  <link rel="shortcut icon" href="../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="../site.webmanifest" />
  <meta name="description" content="Practical guides on PDFs, crypto, images, and productivity — learn how to use free browser tools effectively. Updated regularly." />
  <link rel="canonical" href="https://winarty.com/blog/">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "Winarty Blog",
    "url": "https://winarty.com/blog/",
    "description": "Practical guides on PDFs, crypto, images, and productivity.",
    "publisher": { "@type": "Organization", "name": "Winarty", "url": "https://winarty.com/" }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://winarty.com/blog/" }
    ]
  }
  </script>
  <link rel="stylesheet" href="styles.css">
  <link rel="stylesheet" href="../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap" rel="stylesheet" />
</head>
<body>

  <div class="page">

    <header class="site-header">
      <a class="brand" href="../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>Blog</small>
        </span>
      </a>
      <div class="header-right">
        <a class="back-link" href="../index.html">&larr; Home</a>
      </div>
    </header>

    <main>

      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="sep">/</span>
        <span class="current">Blog</span>
      </nav>

      <h1 class="page-title">Winarty Blog</h1>
      <p class="page-subtitle">Practical guides, how-tos, and explainers for getting more out of free web tools.</p>

      <div class="dir-grid blog-grid">
${cards}
      </div>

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
    <p><a href="../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
      <li><a href="../resources/index.html">Free Tools Directory</a></li>
      <li><a href="../file-tools/index.html">File &amp; PDF Tools</a></li>
      <li><a href="../crypto-tools/index.html">Crypto Tools</a></li>
      <li><a href="../text-tools/index.html">Text Tools</a></li>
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
        <a href="../games/index.html">Games</a>
        <a href="../developer-tools/index.html">Developer Tools</a>
        <a href="../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../text-tools/index.html">Text Tools</a>
        <a href="../calculators/index.html">Calculators</a>
      </div>
      <div class="footer-col">
        <h4>Resources</h4>
        <a href="./index.html">Blog</a>
        <a href="../resources/index.html">Free Tools Directory</a>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <a href="../privacy-policy/index.html">Privacy Policy</a>
        <a href="../terms-of-service/index.html">Terms of Service</a>
        <a href="../about/index.html">About</a>
        <a href="../contact/index.html">Contact</a>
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
</body>
</html>
`;
}

fs.writeFileSync('blog/index.html', hubPage());
for (const a of ARTICLES) fs.writeFileSync(`blog/${a.slug}/index.html`, articlePage(a));
console.log('blog generated:', ARTICLES.length, 'articles + hub');
