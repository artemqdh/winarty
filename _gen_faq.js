const fs = require('fs');

const CATS = [
  {
    name: 'Privacy & Security',
    icon: '🔒',
    qs: [
      ['Are my files uploaded to a server?', 'No. Every tool on Winarty runs 100% in your browser using JavaScript and WebAssembly. When you drop a PDF, image, or document into a tool, it is processed locally on your device — the file never travels to our servers or anyone else\'s. You can verify this yourself: turn off your internet connection and most tools will keep working.'],
      ['How does client-side processing work?', 'Modern browsers are extremely powerful — they can parse PDFs, compress images, convert documents, and run complex calculations without any server involvement. Winarty tools load small JavaScript libraries (like pdf.js for PDF handling) directly into your browser tab, do all the work there, and only produce a download when you ask for one.'],
      ['Is my data stored or tracked?', 'We do not store your files, your text, or your conversions. We do use privacy-respecting analytics to understand which tools are popular so we can improve them — this tells us things like "the PDF splitter was used 500 times" but never what was inside your PDF. Advertising scripts only load if you consent via the cookie banner.'],
      ['Do you use cookies or tracking?', 'Winarty uses a consent management platform. Analytics and advertising cookies are disabled by default and only activate if you explicitly accept them in the cookie banner. Essential functionality (like remembering your consent choice) works without any tracking. You can change your choice anytime via the Cookie Settings link in the footer.'],
    ],
  },
  {
    name: 'Using Winarty',
    icon: '🛠️',
    qs: [
      ['Do I need to create an account?', 'No. Winarty has no accounts, no sign-ups, and no email requirements. Every tool works instantly — open the page, use the tool, close the tab. There is nothing to register for and nothing to lose if you clear your browser data.'],
      ['Is there a limit on how many files I can convert?', 'No. There are no usage caps, no daily limits, and no "free tier" restrictions. Convert one file or one thousand — the tools work the same either way. The only practical limit is your device\'s memory, since everything runs locally in your browser.'],
      ['Which browsers are supported?', 'Winarty works in all modern browsers — Chrome, Edge, Firefox, and Safari. Tools that use cutting-edge APIs (like WebAssembly for OCR) work best in recent versions. If a tool needs a specific feature, the page will tell you before you start.'],
      ['Are the games and tools really free?', 'Yes — completely free, with no trials, no watermarks on your output, and no feature gates. We keep the lights on through unobtrusive ads that only appear if you consent to them.'],
    ],
  },
  {
    name: 'Monetization',
    icon: '💡',
    qs: [
      ['How is Winarty free?', 'Winarty is supported by advertising. If you accept ads in the cookie banner, you may see a small ad unit on some pages. Ad revenue covers hosting costs — Netlify bandwidth, domain registration, and development time. We deliberately keep ads minimal so they do not get in the way of using the tools.'],
      ['What are the ads for?', 'The ads are standard display advertisements served by our ad partner. They help pay for the servers and the time it takes to build and maintain dozens of tools. They never see your files or what you type — they only know which page you are on, and only if you consented to ads.'],
      ['What happens if I decline ads?', 'Nothing bad — the site works identically. You just will not see ad units, and we earn nothing from your visit. We would rather have you use the tools happily than monetize every pageview. Your consent choice is remembered for future visits.'],
    ],
  },
];

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// Build FAQPage JSON-LD
const mainEntity = [];
for (const c of CATS) for (const [q, a] of c.qs) {
  mainEntity.push({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  });
}
const faqLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity,
}, null, 2);

const crumbLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://winarty.com/' },
    { '@type': 'ListItem', position: 2, name: 'Help Center', item: 'https://winarty.com/faq/' },
  ],
}, null, 2);

let sectionsHtml = '';
for (const c of CATS) {
  const items = c.qs.map(([q, a]) => `
        <details class="faq-item">
          <summary>${esc(q)}</summary>
          <div class="faq-answer"><p>${esc(a)}</p></div>
        </details>`).join('');
  sectionsHtml += `
      <section class="faq-category card">
        <h2><span class="cat-icon">${c.icon}</span> ${esc(c.name)}</h2>
        ${items}
      </section>`;
}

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
  <title>Help Center &amp; FAQ - Winarty</title>
  <link rel="icon" type="image/png" href="../favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="../favicon.svg" />
  <link rel="shortcut icon" href="../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="../site.webmanifest" />
  <meta name="description" content="Answers about Winarty's privacy-first approach, how client-side tools work, accounts, limits, and how the site is funded by ads." />
  <link rel="canonical" href="https://winarty.com/faq/">
  <script type="application/ld+json">
${faqLd}
  </script>
  <script type="application/ld+json">
${crumbLd}
  </script>
  <link rel="stylesheet" href="./styles.css">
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
          <small>Help Center</small>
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
        <span class="current">Help Center</span>
      </nav>

      <h1 class="page-title">Help Center &amp; FAQ</h1>
      <p class="page-subtitle">Everything you need to know about how Winarty works — privacy, accounts, limits, and ads.</p>

      <div class="faq-search">
        <input type="search" id="faq-search" placeholder="Search questions... (e.g. upload, account, ads)" aria-label="Search FAQ" />
      </div>
      <p class="faq-search-status" id="faq-status" hidden>No questions match your search.</p>

      ${sectionsHtml}

      <section class="card faq-contact">
        <h2>Still have questions?</h2>
        <p>Can't find what you're looking for? Reach out through our <a href="../contact/index.html">contact page</a> — we read every message.</p>
      </section>

    </main>
  </div>

  <nav class="related-tools" aria-label="Related tools and back to home">
    <p><a href="../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
      <li><a href="../resources/index.html">Free Tools Directory</a></li>
      <li><a href="../blog/index.html">Blog</a></li>
      <li><a href="./index.html">Help Center</a></li>
      <li><a href="../changelog/index.html">Changelog</a></li>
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
        <a href="../blog/index.html">Blog</a>
        <a href="../resources/index.html">Free Tools Directory</a>
      </div>
      <div class="footer-col">
        <h4>Company</h4>
        <a href="../about/index.html">About Us</a>
        <a href="./index.html">Help Center &amp; FAQ</a>
        <a href="../changelog/index.html">Changelog</a>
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
/* FAQ live search filter */
(function () {
  var input = document.getElementById('faq-search');
  var status = document.getElementById('faq-status');
  var items = document.querySelectorAll('.faq-item');
  var cats = document.querySelectorAll('.faq-category');
  input.addEventListener('input', function () {
    var q = input.value.trim().toLowerCase();
    var visible = 0;
    items.forEach(function (item) {
      var hit = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
      item.style.display = hit ? '' : 'none';
      if (hit) visible++;
    });
    cats.forEach(function (cat) {
      var any = cat.querySelector('.faq-item:not([style*="none"])');
      cat.style.display = any ? '' : 'none';
    });
    status.hidden = !(q && visible === 0);
  });
})();
</script>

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

fs.mkdirSync('faq', { recursive: true });
fs.writeFileSync('faq/index.html', html);
console.log('faq/index.html written');
