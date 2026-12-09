/* Generates blog hub + 3 articles */
const fs = require('fs');

const ARTICLES = [
  {
    slug: 'what-is-pomodoro-technique',
    title: 'What is the Pomodoro Technique? (How to Focus Better) | Winarty',
    desc: 'The Pomodoro Technique is a simple time-management method that boosts focus and prevents burnout. Learn how it works and how to start today.',
    h1: 'What is the Pomodoro Technique?',
    excerpt: 'A 25-minute timer changed how millions of people work. Here is how the Pomodoro Technique works, why it beats burnout, and how to start.',
    cta: { href: '../../productivity/flowstate-pomodoro/', text: 'Try the Free Pomodoro Timer' },
    sections: [
      ['The Problem: Focus Is a Finite Resource', `<p>Most people do not fail at deep work because they are lazy — they fail because they work in long, unbroken blocks. After 60 or 90 minutes of continuous effort, attention drifts, mistakes creep in, and the urge to check email or social media becomes almost physical. This is not a character flaw. It is how human attention works.</p>
<p>The Pomodoro Technique — invented in the late 1980s by Francesco Cirillo — was designed around this reality. Instead of fighting your biology, it works with it: short, structured bursts of focus separated by real breaks.</p>`],
      ['How the Pomodoro Technique Works', `<p>The method is almost comically simple. You pick a task, set a timer for 25 minutes, and work with no interruptions until it rings. That is one "pomodoro." When it ends, you take a 5-minute break. After completing four pomodoros, you take a longer break of 15 to 30 minutes.</p>
<p>The rules that make it effective are just as important as the timer:</p>
<ul>
<li><strong>One task per pomodoro.</strong> If something unrelated pops into your head, write it down and keep going.</li>
<li><strong>No interruptions.</strong> A pomodoro interrupted more than once is discarded and restarted.</li>
<li><strong>Breaks are mandatory.</strong> Skipping breaks defeats the entire purpose — the recovery is where the benefit comes from.</li>
</ul>`],
      ['Why It Beats Burnout', `<p>Burnout is not caused by working too hard — it is caused by working too long without recovery. The Pomodoro Technique builds recovery into the structure itself. The frequent 5-minute breaks give your brain a chance to consolidate what you just did, and the longer break after four cycles lets stress hormones actually dissipate.</p>
<p>There is also a psychological benefit: knowing you only have to focus for 25 minutes makes starting easier. "I can do anything for 25 minutes" is a much smaller commitment than "I need to work on this report for three hours." Starting is usually the hardest part.</p>
<p>Over time, the technique also gives you data. By counting completed pomodoros, you learn how long tasks actually take — which makes planning and estimation dramatically more accurate.</p>`],
      ['How to Start Today', `<p>You literally need nothing but a timer. Pick your most important task for the day, set 25 minutes, and start. When the timer rings, stop — even mid-sentence — and take your break.</p>
<p>If 25 minutes feels too long at first, start with 15 and work up. If you find yourself in flow and resistant to stopping, that is a good sign — note it and adjust your pomodoro length gradually.</p>
<p>Ready to try it? Our <a href="../../productivity/flowstate-pomodoro/">free Pomodoro timer</a> is designed for exactly this — clean, distraction-free, and runs entirely in your browser with no sign-up required.</p>`],
    ],
    faq: [
      ['How long should a Pomodoro session be?', 'The classic method uses 25 minutes of work followed by a 5-minute break, with a longer 15–30 minute break after every four sessions. However, the technique is flexible — many people successfully use 50/10 or even 90-minute variants. The key is matching the length to your task and attention span.'],
      ['What should I do during Pomodoro breaks?', 'Ideally, do something that does not involve screens or work: stretch, walk around, get water, look out a window. Breaks are for recovery, not for switching to another cognitively demanding task like email or social media.'],
      ['Does the Pomodoro Technique work for creative work?', 'Yes, though creative work sometimes benefits from longer uninterrupted blocks. A common approach is to use pomodoros for admin and execution tasks, while allowing deeper creative work longer sessions. Even so, the forced breaks often lead to better ideas — stepping away is a proven creativity technique.'],
      ['What happens if I get interrupted during a pomodoro?', 'The rule is simple: if an interruption cannot be avoided and it takes more than a couple of minutes, abandon the pomodoro and start a new one after handling it. This keeps your pomodoro count honest and prevents the "almost finished" illusion that makes estimates unreliable.'],
    ],
  },
  {
    slug: 'how-to-convert-jpg-to-pdf',
    title: 'How to Convert JPG to PDF on Any Device (Safely) | Winarty',
    desc: 'Need to combine photos or ID cards into a single PDF for a job application or official form? Learn how to convert JPG to PDF safely in your browser.',
    h1: 'How to Convert JPG to PDF on Any Device (Safely)',
    excerpt: 'Job applications, visa forms, and official documents often demand a single PDF — here is how to combine your photos without uploading them anywhere.',
    cta: { href: '../../file-tools/jpg-to-pdf/', text: 'Convert Photos to PDF Free' },
    sections: [
      ['Why You Need JPG to PDF Conversion', `<p>There are moments when a JPG simply will not do. Job applications ask for "a single PDF containing all documents." University portals require your ID photos merged into one upload. Government forms demand specific file formats. In all these cases, the common denominator is the PDF — the one format every system accepts.</p>
<p>The problem is that most people have their documents as photos: pictures of certificates taken on a phone, scans of ID cards, screenshots of confirmations. Converting those photos into a properly formatted PDF is the task at hand.</p>`],
      ['The Hidden Risk: Uploading Your Documents', `<p>Here is the uncomfortable truth about most online "JPG to PDF" tools: when you drop your files into a web uploader, your documents travel to a remote server, get processed there, and are stored — often indefinitely — on infrastructure you know nothing about.</p>
<p>For a cat photo, that might not matter. For a photo of your passport, driver's license, bank statement, or signed contract, it matters enormously. You are handing sensitive personal documents to an anonymous third party, often with no privacy policy worth the name.</p>
<p>The safer approach is client-side conversion: the file never leaves your device. The conversion happens inside your browser using JavaScript, and the resulting PDF is generated locally. No upload, no server, no copy retained anywhere.</p>`],
      ['How to Combine Multiple Photos into One PDF', `<p>The process with a client-side tool is straightforward:</p>
<ul>
<li><strong>Gather your images.</strong> JPGs work best, but PNGs are fine too. Make sure each photo is readable — blurry scans produce blurry PDFs.</li>
<li><strong>Arrange them in order.</strong> Most tools let you reorder images before converting, which matters for multi-page documents.</li>
<li><strong>Convert.</strong> The tool embeds each image onto a standard page (typically A4) and generates a single PDF you can download instantly.</li>
<li><strong>Check the result.</strong> Open the PDF and verify every page looks right before submitting it anywhere.</li>
</ul>
<p>One pro tip: if your photos are very large (several megabytes each), the resulting PDF will be large too. Compressing images first — or using a tool that optimizes automatically — keeps file sizes submission-friendly.</p>`],
      ['When a PDF Is Not Enough', `<p>Some portals go further and require actual PDF text (not just images of text), because they parse the content. If your document needs to be searchable or selectable, you may need OCR — optical character recognition — which converts image text into real PDF text. That is a separate process from simple image embedding, and worth knowing about before you hit submit.</p>
<p>For most applications, though, a clean image-based PDF is exactly what is required. And for that job, doing it locally is the fastest, safest option available.</p>`],
    ],
    faq: [
      ['Can I convert JPG to PDF without uploading my photos?', 'Yes. Browser-based tools like Winarty Photos to PDF run entirely in your browser using JavaScript — your images are processed locally on your device and never sent to a server. This is the safest option for sensitive documents like IDs or contracts.'],
      ['Will the quality of my photos be preserved in the PDF?', 'When using a proper converter, the original image files are embedded into the PDF at full quality — there is no recompression or quality loss. Each photo is placed on a standard A4 page with its aspect ratio preserved.'],
      ['Can I combine multiple JPG files into a single PDF?', 'Yes — that is exactly what a photos-to-PDF tool does. You can select multiple images at once, reorder them if needed, and generate one PDF with each image on its own page.'],
      ['Why does the job portal reject my PDF?', 'Common reasons include: file size too large, wrong page orientation, images too small to read, or the portal requiring searchable PDF text instead of image-based pages. Check the portal requirements and compress or re-scan as needed.'],
    ],
  },
  {
    slug: 'how-to-calculate-percentage',
    title: 'How to Calculate Percentages (Easy Guide with Examples) | Winarty',
    desc: 'Learn how to calculate percentages with simple formulas and real-world examples. Master percentage increases, decreases, and tips — no math degree needed.',
    h1: 'How to Calculate Percentages',
    excerpt: 'From sale discounts to restaurant tips, percentages are everywhere. Here is the simple math behind them — plus a free calculator for when you need it fast.',
    cta: { href: '../../calculators/percentage-calculator/', text: 'Try the Free Percentage Calculator' },
    sections: [
      ['What Is a Percentage, Really?', `<p>A percentage is just a fraction expressed out of 100. When something is "50 percent," it means 50 out of every 100 — or one-half. "25 percent" is a quarter. "10 percent" is one-tenth. That simple idea unlocks almost every percentage calculation you will ever need.</p>
<p>The percent symbol (%) literally means "per hundred." So 30% = 30 per 100 = 30/100 = 0.30.</p>`],
      ['The Three Calculations You Actually Need', `<p><strong>1. What is X% of Y?</strong> Multiply Y by X and divide by 100. Example: what is 20% of 150? 150 × 20 ÷ 100 = 30. This is the most common calculation — used for discounts, tips, and tax.</p>
<p><strong>2. What percent is X of Y?</strong> Divide X by Y and multiply by 100. Example: what percent is 45 out of 60? 45 ÷ 60 × 100 = 75%. Useful for grades, progress, and statistics.</p>
<p><strong>3. Percentage change.</strong> Subtract the old value from the new value, divide by the old value, multiply by 100. Example: a price rose from $80 to $100: (100 − 80) ÷ 80 × 100 = 25% increase.</p>`],
      ['Real-World Examples', `<p><strong>Shopping discounts:</strong> A $200 jacket is 30% off. Discount = 200 × 0.30 = $60. You pay $140. A quick mental shortcut: 10% of $200 is $20, so 30% is $60 — no calculator needed.</p>
<p><strong>Restaurant tips:</strong> A $64 dinner with an 18% tip: 64 × 0.18 = $11.52, so you leave about $76 total. For a quick estimate, 10% is $6.40 and 20% is $12.80 — 18% lands right between.</p>
<p><strong>Salary or price changes:</strong> Your rent went from $1,500 to $1,650. Change = 150 ÷ 1500 × 100 = 10% increase. Knowing this helps you negotiate — a 10% raise request sounds very different from "I need $150 more."</p>`],
      ['The Mental Math Shortcuts', `<p>Before reaching for a calculator, try these:</p>
<ul>
<li><strong>10% trick:</strong> Move the decimal point one place left. 10% of 340 = 34.</li>
<li><strong>5% trick:</strong> Half of 10%. 5% of 340 = 17.</li>
<li><strong>1% trick:</strong> Move the decimal two places left, then multiply up. 1% of 340 = 3.4, so 7% = 23.8.</li>
<li><strong>20% trick:</strong> Double the 10%. 20% of 340 = 68.</li>
</ul>
<p>Combine these and you can handle most everyday percentages in your head. But for anything precise — especially financial decisions — it is worth double-checking with a tool. Our <a href="../../calculators/percentage-calculator/">free percentage calculator</a> handles all three formulas instantly and runs entirely in your browser.</p>`],
    ],
    faq: [
      ['How do I calculate what percent one number is of another?', 'Divide the part by the whole, then multiply by 100. For example, to find what percent 25 is of 200: 25 ÷ 200 × 100 = 12.5%. This tells you the proportion — useful for grades, statistics, and progress tracking.'],
      ['How do I calculate a percentage increase or decrease?', 'Subtract the original value from the new value, divide by the original value, then multiply by 100. If the result is positive it is an increase; negative means a decrease. Example: a price dropping from $50 to $40 is a 20% decrease.'],
      ['What is the easiest way to calculate percentages mentally?', 'Learn the 10% trick first: move the decimal point one place left (10% of 80 = 8). From there you can build 5% (half of 10%), 20% (double 10%), and 15% (10% + 5%). These cover most everyday situations like tips and discounts.'],
      ['Is there a difference between percent and percentage points?', 'Yes — and it matters. Going from 10% to 15% is a 5 percentage point increase, but it is a 50% relative increase. Percentage points compare the values directly; percent change compares them proportionally. Confusing the two leads to common mistakes in statistics and finance.'],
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

  <div class="author-box">
    <h3>About the Author</h3>
    <p>The Winarty Team builds fast, private, and free web tools. We believe you shouldn't have to upload your personal files to a server just to get work done. All our tools run 100% in your browser.</p>
  </div>

  <nav class="related-tools" aria-label="Related tools and back to home">
    <p><a href="../../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
      <li><a href="../index.html">Winarty Blog</a></li>
      <li><a href="../../file-tools/index.html">File &amp; PDF Tools</a></li>
      <li><a href="../../crypto-tools/index.html">Crypto Tools</a></li>
      <li><a href="../../text-tools/index.html">Text Tools</a></li>
      <li><a href="../../resources/index.html">Free Tools Directory</a></li>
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
        <a href="../../resources/index.html">Free Tools Directory</a>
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
      <li><a href="../../resources/index.html">Free Tools Directory</a></li>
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
        <a href="../../resources/index.html">Free Tools Directory</a>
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

// hub handled separately
for (const a of ARTICLES) fs.writeFileSync(`blog/${a.slug}/index.html`, articlePage(a));
console.log('blog generated:', ARTICLES.length, 'articles + hub');
