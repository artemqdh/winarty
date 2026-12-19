// Generates index.html for 4 new tools: email-signature-generator, meta-description-generator,
// debt-payoff-calculator, paint-calculator. Template matches 1099-tax-calculator.
const fs = require('fs');
const path = require('path');

const AD_BANNER = `      <!-- ===== AD BANNER BOTTOM ===== -->
      <div style="display: flex; justify-content: center; margin: 30px 0;">
          <script type="text/plain" class="winarty-ad" data-ad-src="https://bauval.org/22/b76668dfa47f54dfa134580d5c51658d" data-ad-options="{
              'key' : 'b76668dfa47f54dfa134580d5c51658d',
              'format' : 'iframe',
              'height' : 250,
              'width' : 300,
              'params' : {}
            }"></scr` + `ipt>
      </div>`;

const AD_GATE = `<script>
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
</scr` + `ipt>`;

const FOOTER = `    <footer class="site-footer">
    <div class="footer-grid">
      <div class="footer-col footer-brand">
        <strong>Winarty</strong>
        <p>Free browser tools &amp; games — private, fast, and no sign-up required.</p>
      </div>
      <div class="footer-col">
        <h4>Categories</h4>
        <a href="../../games/index.html">Games</a>
        <a href="../../calculators/index.html">Calculators</a>
        <a href="../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../text-tools/index.html">Text Tools</a>
        <a href="../../developer-tools/index.html">Developer Tools</a>
      </div>
      <div class="footer-col">
        <h4>Resources</h4>
        <a href="../../blog/index.html">Blog</a>
        <a href="../../resources/index.html">Free Tools Directory</a>
      </div>      <div class="footer-col">
        <h4>Company</h4>
        <a href="../../about/index.html">About Us</a>
        <a href="../../faq/index.html">Help Center &amp; FAQ</a>
        <a href="../../changelog/index.html">Changelog</a>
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
  </footer>`;

let ghmCounter = 900;

function buildPage(c) {
  const ghmId = 'ghm-' + (++ghmCounter);
  const catHref = '../index.html';
  const catLabel = c.cat;

  const softwareLd = `  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Winarty ${c.toolName}",
    "url": "https://winarty.com/${c.path}/",
    "applicationCategory": "${c.appCat}",
    "operatingSystem": "Any",
    "description": ${JSON.stringify(c.metaDesc)},
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  }
  </scr` + `ipt>`;

  const faqLd = `  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
${c.faq.map(([q, a], i) => `      {\n        "@type": "Question",\n        "name": ${JSON.stringify(q)},\n        "acceptedAnswer": { "@type": "Answer", "text": ${JSON.stringify(a)} }\n      }${i < c.faq.length - 1 ? ',' : ''}`).join('\n')}
    ]
  }
  </scr` + `ipt>`;

  const crumbLd = `  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "${catLabel}", "item": "https://winarty.com/${c.catSlug}/" },
      { "@type": "ListItem", "position": 3, "name": "${c.crumbName}", "item": "https://winarty.com/${c.path}/" }
    ]
  }
  </scr` + `ipt>`;

  const faqHtml = c.faq.map(([q, a]) => `        <h3>${q}</h3>\n        <p>${a}</p>`).join('\n');
  const relatedHtml = c.related.map(([h, t]) => `      <li><a href="${h}">${t}</a></li>`).join('\n');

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
  <meta name="description" content="${c.metaDesc}" />
  <link rel="canonical" href="https://winarty.com/${c.path}/">
${softwareLd}
${faqLd}
${crumbLd}
  <link rel="stylesheet" href="./styles.css">
  <link rel="stylesheet" href="../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</head>
<body>

  <div class="page">

    <!-- ===== Header ===== -->
    <header class="site-header">
      <a class="brand" href="../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${c.brandSmall}</small>
        </span>
      </a>
      <div class="gh-nav">
        <div class="gh-drop">
          <button type="button" class="gh-dropbtn" aria-haspopup="true" aria-expanded="false">Categories <span class="gh-caret">▾</span></button>
          <div class="gh-menu">
            <a href="../../developer-tools/index.html">Developer Tools</a>
            <a href="../../file-tools/index.html">File &amp; PDF Tools</a>
            <a href="../../crypto-tools/index.html">Crypto Tools</a>
            <a href="../../text-tools/index.html">Text &amp; Writing Tools</a>
            <a href="../../calculators/index.html">Calculators</a>
            <a href="../../design-tools/index.html">Design Tools</a>
            <a href="../../productivity/index.html">Productivity</a>
            <a href="../../games/index.html">Games</a>
          </div>
        </div>
        <button type="button" class="gh-burger" aria-label="Toggle categories menu" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>
      <nav class="gh-mobile" id="${ghmId}" aria-label="Categories">
        <a href="../../developer-tools/index.html">Developer Tools</a>
        <a href="../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../crypto-tools/index.html">Crypto Tools</a>
        <a href="../../text-tools/index.html">Text &amp; Writing Tools</a>
        <a href="../../calculators/index.html">Calculators</a>
        <a href="../../design-tools/index.html">Design Tools</a>
        <a href="../../productivity/index.html">Productivity</a>
        <a href="../../games/index.html">Games</a>
      </nav>
    </header>
    <script>
(function(){
  var m=document.getElementById('${ghmId}');if(!m)return;
  var h=m.closest('.site-header');
  var b=h.querySelector('.gh-burger'),d=h.querySelector('.gh-dropbtn');
  if(b)b.addEventListener('click',function(){var o=m.classList.toggle('is-open');b.setAttribute('aria-expanded',String(o));});
  if(d)d.addEventListener('click',function(){var p=d.parentElement,o=p.classList.toggle('is-open');d.setAttribute('aria-expanded',String(o));});
  document.addEventListener('click',function(e){if(d&&!e.target.closest('.gh-drop'))d.parentElement.classList.remove('is-open');});
  m.addEventListener('click',function(e){if(e.target.closest('a')){m.classList.remove('is-open');if(b)b.setAttribute('aria-expanded','false');}});
})();
    </scr` + `ipt>

    <main>

      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="${catHref}">${catLabel}</a>
        <span class="sep">/</span>
        <span class="current">${c.crumbName}</span>
      </nav>

      <h1 class="page-title">${c.h1}</h1>
      <p class="page-subtitle">${c.subtitle}</p>
${c.body}
${AD_BANNER}

    </main>
  </div>

  <!-- ===== Related tools ===== -->
    <nav class="related-tools" aria-label="Related tools and back to home">
    <p><a href="../../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
${relatedHtml}
    </ul>
  </nav>

${FOOTER}

  <script src="./script.js"></script>
${AD_GATE}
</body>
</html>
`;
}

// ================= TOOL 1: Email Signature Generator =================
const sigBody = `
      <!-- ===== Generator ===== -->
      <section class="card tool-card" aria-label="Email signature generator">

        <div class="tz-grid sig-grid">
          <div>
            <label class="result-label" for="sg-name">Full Name *</label>
            <input id="sg-name" class="text-input" type="text" placeholder="Jane Doe" />
          </div>
          <div>
            <label class="result-label" for="sg-title">Job Title</label>
            <input id="sg-title" class="text-input" type="text" placeholder="Product Designer" />
          </div>
          <div>
            <label class="result-label" for="sg-company">Company Name</label>
            <input id="sg-company" class="text-input" type="text" placeholder="Acme Inc." />
          </div>
          <div>
            <label class="result-label" for="sg-email">Email</label>
            <input id="sg-email" class="text-input" type="email" placeholder="jane@acme.com" />
          </div>
          <div>
            <label class="result-label" for="sg-phone">Phone</label>
            <input id="sg-phone" class="text-input" type="tel" placeholder="+1 (555) 123-4567" />
          </div>
          <div>
            <label class="result-label" for="sg-website">Website</label>
            <input id="sg-website" class="text-input" type="text" placeholder="acme.com" />
          </div>
          <div>
            <label class="result-label" for="sg-linkedin">LinkedIn URL</label>
            <input id="sg-linkedin" class="text-input" type="text" placeholder="https://linkedin.com/in/janedoe" />
          </div>
          <div>
            <label class="result-label" for="sg-twitter">Twitter / X URL</label>
            <input id="sg-twitter" class="text-input" type="text" placeholder="https://x.com/janedoe" />
          </div>
          <div>
            <label class="result-label" for="sg-instagram">Instagram URL</label>
            <input id="sg-instagram" class="text-input" type="text" placeholder="https://instagram.com/janedoe" />
          </div>
          <div>
            <label class="result-label" for="sg-avatar">Avatar Image URL</label>
            <input id="sg-avatar" class="text-input" type="text" placeholder="https://... (optional)" />
          </div>
          <div>
            <label class="result-label" for="sg-color">Accent Color</label>
            <input id="sg-color" class="text-input" type="color" value="#06b6d4" style="height:44px;padding:4px;cursor:pointer;" />
          </div>
          <div>
            <label class="result-label" for="sg-template">Template</label>
            <select id="sg-template" class="text-input" aria-label="Signature template">
              <option value="classic" selected>Classic (horizontal)</option>
              <option value="modern">Modern (vertical with avatar)</option>
              <option value="minimal">Minimal (text only)</option>
              <option value="bold">Bold (left color bar)</option>
            </select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="sg-copy-html" class="btn btn-primary" type="button">Copy HTML</button>
          <button id="sg-copy-text" class="btn btn-secondary" type="button">Copy Plain Text</button>
          <button id="sg-download" class="btn btn-secondary" type="button">Download HTML</button>
        </div>

        <p class="tool-status" id="sg-status" role="status"></p>
      </section>

      <!-- ===== Preview ===== -->
      <section class="card market-card" aria-label="Signature preview">
        <h2>Live preview</h2>
        <div id="sg-preview" class="sig-preview"></div>
      </section>

      <!-- ===== HTML output ===== -->
      <section class="card market-card" aria-label="Signature HTML code">
        <h2>HTML code</h2>
        <textarea id="sg-code" class="text-area text-area--code" readonly rows="14" spellcheck="false" aria-label="Generated signature HTML"></textarea>
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About email signatures">
        <h2>Why a good email signature matters</h2>
        <p>An email signature is free real estate at the bottom of every message you send — it reinforces your name, role, and company on every reply, and it gives recipients a one-click path to your website or portfolio. A messy signature with a giant logo image gets stripped by Gmail and Outlook anyway, so the best signatures are built from clean HTML tables with inline styles that survive every major email client.</p>
        <p>This generator produces exactly that: table-based markup with inline CSS, escaped user input, and four layouts ranging from a minimal text block to a bold branded bar. Paste the HTML into Gmail's signature settings, Outlook's signature editor, or Apple Mail, and it renders consistently everywhere — no images required, no external stylesheets, nothing that breaks.</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>How do I add this signature to Gmail?</h3>
        <p>In Gmail, go to Settings → See all settings → General, scroll to Signature, create a new signature, click the "Insert signature" (signature icon) → "Create new" and paste the HTML in the signature editor's HTML view — or simply paste it into the signature box since Gmail accepts basic HTML markup. Save your changes and the signature appears on new messages.</p>
        <h3>Will the signature work in Outlook?</h3>
        <p>Yes. Outlook desktop and Outlook.com both accept table-based HTML signatures with inline styles. In Outlook desktop, open Signatures settings, paste the HTML into the editor (use the "Signature" ribbon's HTML paste option if formatting looks off), and assign it to your account. The inline-CSS table layout is specifically designed to survive Outlook's rendering engine.</p>
        <h3>Can I use my own photo as the avatar?</h3>
        <p>Yes — paste a direct image URL into the Avatar Image URL field and the signature will reference it. For best compatibility, host the image somewhere stable (your website, LinkedIn, or a CDN) rather than a temporary link, since email clients block or fail to load images from unreliable hosts.</p>
      </section>`;

// ================= TOOL 2: Meta Description Generator =================
const metaBody = `
      <!-- ===== Generator ===== -->
      <section class="card tool-card" aria-label="Meta description generator">

        <div class="tz-grid">
          <div>
            <label class="result-label" for="md-topic">Topic / Keyword *</label>
            <input id="md-topic" class="text-input" type="text" placeholder="e.g. free resumes templates" />
          </div>
          <div>
            <label class="result-label" for="md-title">Page Title (optional)</label>
            <input id="md-title" class="text-input" type="text" placeholder="e.g. Free Resume Templates for 2026" />
          </div>
          <div>
            <label class="result-label" for="md-benefit">Main Benefit (optional)</label>
            <input id="md-benefit" class="text-input" type="text" placeholder="e.g. ATS-friendly designs" />
          </div>
          <div>
            <label class="result-label" for="md-cta">Call to Action (optional)</label>
            <input id="md-cta" class="text-input" type="text" placeholder="e.g. Download free today" />
          </div>
          <div>
            <label class="result-label" for="md-tone">Tone</label>
            <select id="md-tone" class="text-input" aria-label="Tone">
              <option value="professional" selected>Professional</option>
              <option value="friendly">Friendly</option>
              <option value="action">Action-oriented</option>
              <option value="informative">Informative</option>
            </select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="md-generate" class="btn btn-primary" type="button">Generate Meta Descriptions</button>
          <button id="md-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <p class="tool-status" id="md-status" role="status"></p>
      </section>

      <!-- ===== Results ===== -->
      <section class="card market-card" id="md-results-card" aria-label="Generated meta descriptions" hidden>
        <h2>Generated descriptions</h2>
        <div id="md-results" class="md-results"></div>
        <div class="tool-actions" style="margin-top:14px;">
          <button id="md-regenerate" class="btn btn-secondary" type="button">Regenerate</button>
        </div>
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About meta descriptions">
        <h2>What makes a good meta description</h2>
        <p>The meta description is the snippet of text Google shows under your title in search results — it's not a direct ranking factor, but it is the pitch that convinces someone to click instead of scrolling past. The best descriptions answer the searcher's question in plain language, include the primary keyword naturally, and end with a reason to act: a benefit, a number, or a clear call to action.</p>
        <p>Google truncates descriptions around 155–160 characters on desktop and sometimes rewrites them entirely, so front-load the important words. This generator produces a batch of candidates in your chosen tone — each guaranteed under the length limit — so you can pick the strongest angle rather than settling for the first sentence you write.</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>How long should a meta description be?</h3>
        <p>Aim for 150–160 characters. Google typically truncates around 155–160 on desktop and ~120 on mobile, so put your hook and keyword in the first half. Every description from this generator stays at or under 160 characters.</p>
        <h3>Does the meta description affect SEO rankings?</h3>
        <p>Not directly — Google has confirmed meta descriptions aren't a ranking signal. But they strongly affect click-through rate, and higher CTR can indirectly improve rankings over time. A compelling description is worth writing even if it doesn't move the needle algorithmically.</p>
        <h3>What if Google rewrites my meta description?</h3>
        <p>Google rewrites descriptions it considers unhelpful — often pulling text from the page body instead. You can't prevent this, but descriptions that closely match the page's content and the search query are less likely to be replaced.</p>
      </section>`;

// ================= TOOL 3: Debt Payoff Calculator =================
const debtBody = `
      <!-- ===== Calculator ===== -->
      <section class="card tool-card" aria-label="Debt payoff calculator">

        <div class="debt-table-wrap">
          <table class="debt-table" id="dp-table">
            <thead>
              <tr>
                <th>Debt Name</th>
                <th>Balance ($)</th>
                <th>APR (%)</th>
                <th>Min Payment ($)</th>
                <th></th>
              </tr>
            </thead>
            <tbody id="dp-rows"></tbody>
          </table>
        </div>

        <div class="tool-actions" style="margin-top:12px;">
          <button id="dp-add" class="btn btn-secondary" type="button">+ Add Debt</button>
        </div>

        <div class="tz-grid" style="margin-top:16px;">
          <div>
            <label class="result-label" for="dp-extra">Extra Monthly Payment ($)</label>
            <input id="dp-extra" class="text-input" type="number" step="any" min="0" placeholder="0" value="0" />
          </div>
          <div>
            <label class="result-label">Strategy</label>
            <div class="mode-tabs" role="tablist" aria-label="Payoff strategy">
              <button type="button" class="mode-tab is-active" data-strategy="snowball" role="tab">Snowball</button>
              <button type="button" class="mode-tab" data-strategy="avalanche" role="tab">Avalanche</button>
            </div>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="dp-calc" class="btn btn-primary" type="button">Calculate</button>
          <button id="dp-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <div class="vr-output-grid" id="dp-results" hidden>
          <div class="vr-card">
            <div class="vr-card-label">Total Debt</div>
            <div class="vr-card-value" id="dp-total-debt">—</div>
            <div class="vr-card-sub">all balances</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Total Interest Paid</div>
            <div class="vr-card-value" id="dp-interest">—</div>
            <div class="vr-card-sub" id="dp-interest-sub">snowball strategy</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Months to Debt-Free</div>
            <div class="vr-card-value" id="dp-months">—</div>
            <div class="vr-card-sub" id="dp-months-sub">snowball strategy</div>
          </div>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Debt-Free Date</div>
            <div class="vr-card-value" id="dp-date">—</div>
            <div class="vr-card-sub" id="dp-date-sub">snowball strategy</div>
          </div>
        </div>

        <p class="tool-status" id="dp-status" role="status"></p>
        <p class="st-rate-note">This calculator provides estimates for educational purposes. Actual payoff timing may vary based on how lenders apply payments and rounding.</p>
      </section>

      <!-- ===== Comparison ===== -->
      <section class="card market-card" id="dp-compare-card" aria-label="Strategy comparison" hidden>
        <h2>Snowball vs Avalanche</h2>
        <table class="conv-table">
          <thead>
            <tr><th>Strategy</th><th>Months</th><th>Total Interest</th><th>vs Other</th></tr>
          </thead>
          <tbody id="dp-compare-body"></tbody>
        </table>
      </section>

      <!-- ===== Chart ===== -->
      <section class="card market-card" id="dp-chart-card" aria-label="Balance over time" hidden>
        <h2>Remaining balance over time</h2>
        <div id="dp-chart" class="dp-chart"></div>
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About debt payoff strategies">
        <h2>Snowball vs avalanche: which is better?</h2>
        <p>Two famous payoff strategies dominate personal finance: the snowball method pays off your smallest balance first for quick psychological wins, while the avalanche method targets the highest interest rate first to minimize total interest mathematically. In pure dollar terms, avalanche almost always wins — every extra dollar goes to the debt costing you the most. But behavioral research shows snowball's early victories keep people motivated, and a strategy you actually stick with beats a theoretically optimal one you abandon.</p>
        <p>This calculator simulates both month by month — applying minimum payments, then rolling your extra payment into whichever debt the strategy prioritizes — so you can see the real trade-off: how many months and how much interest each approach costs with your actual balances and rates. Add an extra monthly payment to see how quickly either strategy accelerates your path to zero.</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>What is the debt snowball method?</h3>
        <p>The snowball method pays minimums on all debts, then throws every spare dollar at the smallest balance. When that debt is gone, its payment rolls into the next smallest — like a snowball growing as it rolls downhill. It trades a little extra interest for fast, motivating wins.</p>
        <h3>What is the debt avalanche method?</h3>
        <p>The avalanche method does the same thing but targets the highest APR first instead of the smallest balance. It minimizes total interest paid and gets you debt-free fastest in pure math terms — the trade-off is that early progress can feel slower if your highest-rate debt is also your biggest.</p>
        <h3>Should I pay extra on debt or invest instead?</h3>
        <p>If your debt APR is higher than your expected investment return — credit cards at 20%+ almost always are — paying debt first is the mathematically better move. For low-rate debts like a 3% mortgage, investing the difference may make sense instead. This calculator helps you see the guaranteed "return" of eliminating a given APR.</p>
      </section>`;

// ================= TOOL 4: Paint Calculator =================
const paintBody = `
      <!-- ===== Calculator ===== -->
      <section class="card tool-card" aria-label="Paint calculator">

        <div class="mode-tabs" role="tablist" aria-label="Units" style="margin-bottom:16px;">
          <button type="button" class="mode-tab is-active" data-unit="metric" role="tab">Metric (m² / L)</button>
          <button type="button" class="mode-tab" data-unit="imperial" role="tab">Imperial (ft² / gal)</button>
        </div>

        <div class="tz-grid">
          <div>
            <label class="result-label" for="pt-length">Room Length (<span class="pt-unit">m</span>)</label>
            <input id="pt-length" class="text-input" type="number" step="any" min="0" placeholder="e.g. 4" />
          </div>
          <div>
            <label class="result-label" for="pt-width">Room Width (<span class="pt-unit">m</span>)</label>
            <input id="pt-width" class="text-input" type="number" step="any" min="0" placeholder="e.g. 3" />
          </div>
          <div>
            <label class="result-label" for="pt-height">Ceiling Height (<span class="pt-unit">m</span>)</label>
            <input id="pt-height" class="text-input" type="number" step="any" min="0" placeholder="e.g. 2.5" />
          </div>
          <div>
            <label class="result-label" for="pt-doors">Doors (each ~<span class="pt-door">2</span> <span class="pt-unit-area">m²</span>)</label>
            <input id="pt-doors" class="text-input" type="number" step="1" min="0" value="1" />
          </div>
          <div>
            <label class="result-label" for="pt-windows">Windows (each ~<span class="pt-win">1.5</span> <span class="pt-unit-area">m²</span>)</label>
            <input id="pt-windows" class="text-input" type="number" step="1" min="0" value="1" />
          </div>
          <div>
            <label class="result-label" for="pt-coats">Coats</label>
            <select id="pt-coats" class="text-input" aria-label="Number of coats">
              <option value="1">1 coat</option>
              <option value="2" selected>2 coats</option>
              <option value="3">3 coats</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="pt-coverage">Coverage per <span class="pt-unit">L</span> (<span class="pt-unit-area">m²</span>)</label>
            <input id="pt-coverage" class="text-input" type="number" step="any" min="0" value="10" />
          </div>
        </div>

        <label class="pt-check" for="pt-ceiling">
          <input id="pt-ceiling" type="checkbox" /> Include ceiling
        </label>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="pt-calc" class="btn btn-primary" type="button">Calculate</button>
          <button id="pt-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <div class="vr-output-grid" id="pt-results" hidden>
          <div class="vr-card">
            <div class="vr-card-label">Gross Wall Area</div>
            <div class="vr-card-value" id="pt-gross">—</div>
            <div class="vr-card-sub" id="pt-gross-sub">walls only</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Deductions</div>
            <div class="vr-card-value" id="pt-deduct">—</div>
            <div class="vr-card-sub">doors + windows</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Net Area</div>
            <div class="vr-card-value" id="pt-net">—</div>
            <div class="vr-card-sub" id="pt-net-sub">after deductions</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Total Area × Coats</div>
            <div class="vr-card-value" id="pt-total">—</div>
            <div class="vr-card-sub" id="pt-total-sub">coverage needed</div>
          </div>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Paint Needed</div>
            <div class="vr-card-value" id="pt-needed">—</div>
            <div class="vr-card-sub" id="pt-needed-sub">rounded up</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Recommended Cans</div>
            <div class="vr-card-value" id="pt-cans" style="font-size:1rem;">—</div>
            <div class="vr-card-sub">minimizes leftover</div>
          </div>
        </div>

        <p class="tool-status" id="pt-status" role="status"></p>
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About paint calculators">
        <h2>How to estimate paint for a room</h2>
        <p>Paint coverage is measured per unit of volume — typically around 10 square meters per liter for interior wall paint, or roughly 350 square feet per gallon in imperial units. The calculation starts with wall area: perimeter times height, plus the ceiling if you're painting it. Then you subtract the area of doors and windows, since those surfaces don't get paint, and multiply the net area by the number of coats.</p>
        <p>Two coats is the industry standard for a durable finish — one coat rarely covers evenly, especially over bold colors or patches. This calculator handles both metric and imperial units, lets you adjust coverage for your specific paint (premium paints often cover more per liter), and suggests practical can sizes so you buy the right amount without overpaying for leftover paint.</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>How much paint do I need for a room?</h3>
        <p>Measure the room's length, width, and ceiling height. Wall area is perimeter × height, then subtract doors (~2 m² each) and windows (~1.5 m² each). Multiply by the number of coats and divide by your paint's coverage per liter (usually ~10 m²/L). A typical 4×3m bedroom with 2.5m ceilings needs roughly 3–4 liters for two coats.</p>
        <h3>Is one coat of paint enough?</h3>
        <p>For most interior walls, two coats give even coverage and better durability — one coat can look patchy, especially over darker colors or repaired areas. Use three coats when covering a very dark color with a light one, or on ceilings where imperfections show more.</p>
        <h3>Does ceiling paint need different coverage?</h3>
        <p>Ceiling paint is usually flat and formulated to hide imperfections, and its coverage per liter is similar to wall paint. The calculator adds ceiling area automatically when you tick the include-ceiling option, using the same coverage rate — just verify your specific product's label for exact figures.</p>
      </section>`;

const tools = [
  {
    dir: 'design-tools/email-signature-generator',
    path: 'design-tools/email-signature-generator',
    cat: 'Design Tools', catSlug: 'design-tools',
    brandSmall: 'Email Signature Generator',
    toolName: 'Email Signature Generator',
    crumbName: 'Email Signature Generator',
    title: 'Free Email Signature Generator - Gmail & Outlook HTML Signature | Winarty',
    metaDesc: 'Create a professional HTML email signature in your browser. Choose a template, add your details, copy the HTML. Works with Gmail, Outlook and Apple Mail.',
    appCat: 'DesignApplication',
    h1: 'Email Signature Generator',
    subtitle: 'Build a professional HTML email signature — pick a template, fill in your details, copy the code.',
    body: sigBody,
    related: [
      ['../css-gradient-generator/index.html', 'CSS Gradient Generator'],
      ['../color-format-converter/index.html', 'Color Format Converter'],
      ['../social-media-resizer/index.html', 'Social Media Image Resizer']
    ],
    faq: [
      ['How do I add this signature to Gmail?', 'In Gmail, go to Settings → See all settings → General, scroll to Signature, create a new signature, and paste the HTML into the signature editor. Gmail accepts basic HTML markup, so the table-based signature renders correctly. Save your changes and it appears on new messages.'],
      ['Will the signature work in Outlook?', 'Yes. Outlook desktop and Outlook.com both accept table-based HTML signatures with inline styles. In Outlook desktop, open Signatures settings, paste the HTML into the editor, and assign it to your account. The inline-CSS table layout is specifically designed to survive Outlook\u2019s rendering engine.'],
      ['Can I use my own photo as the avatar?', 'Yes — paste a direct image URL into the Avatar Image URL field and the signature will reference it. For best compatibility, host the image somewhere stable (your website or a CDN) rather than a temporary link, since email clients block images from unreliable hosts.']
    ]
  },
  {
    dir: 'developer-tools/meta-description-generator',
    path: 'developer-tools/meta-description-generator',
    cat: 'Developer Tools', catSlug: 'developer-tools',
    brandSmall: 'Meta Description Generator',
    toolName: 'Meta Description Generator',
    crumbName: 'Meta Description Generator',
    title: 'Free Meta Description Generator - SEO Snippets | Winarty',
    metaDesc: 'Generate 8-10 SEO-friendly meta descriptions instantly. Choose a tone, copy your favorite, stay under 160 characters. 100% free and private.',
    appCat: 'DeveloperApplication',
    h1: 'Meta Description Generator',
    subtitle: 'Generate SEO-friendly meta descriptions in your chosen tone — every result under 160 characters.',
    body: metaBody,
    related: [
      ['../serp-og-tester/index.html', 'SERP & OG Tag Tester'],
      ['../json-formatter/index.html', 'JSON Formatter'],
      ['../url-encoder-decoder/index.html', 'URL Encoder & Decoder']
    ],
    faq: [
      ['How long should a meta description be?', 'Aim for 150–160 characters. Google typically truncates around 155–160 on desktop and ~120 on mobile, so put your hook and keyword in the first half. Every description from this generator stays at or under 160 characters.'],
      ['Does the meta description affect SEO rankings?', 'Not directly — Google has confirmed meta descriptions aren\u2019t a ranking signal. But they strongly affect click-through rate, and higher CTR can indirectly improve rankings over time. A compelling description is worth writing even if it doesn\u2019t move the needle algorithmically.'],
      ['What if Google rewrites my meta description?', 'Google rewrites descriptions it considers unhelpful — often pulling text from the page body instead. You can\u2019t prevent this, but descriptions that closely match the page\u2019s content and the search query are less likely to be replaced.']
    ]
  },
  {
    dir: 'calculators/debt-payoff-calculator',
    path: 'calculators/debt-payoff-calculator',
    cat: 'Calculators', catSlug: 'calculators',
    brandSmall: 'Debt Payoff Calculator',
    toolName: 'Debt Payoff Calculator',
    crumbName: 'Debt Payoff Calculator',
    title: 'Debt Payoff Calculator - Snowball vs Avalanche | Winarty',
    metaDesc: 'Compare snowball vs avalanche debt payoff strategies. See total interest, months to debt-free, and payoff date instantly. 100% free and private.',
    appCat: 'UtilitiesApplication',
    h1: 'Debt Payoff Calculator',
    subtitle: 'Compare snowball and avalanche payoff strategies — months, interest, and your debt-free date.',
    body: debtBody,
    related: [
      ['../loan-calculator/index.html', 'Loan Calculator'],
      ['../compound-interest-calculator/index.html', 'Compound Interest Calculator'],
      ['../inflation-calculator/index.html', 'Inflation Calculator']
    ],
    faq: [
      ['What is the debt snowball method?', 'The snowball method pays minimums on all debts, then throws every spare dollar at the smallest balance. When that debt is gone, its payment rolls into the next smallest — like a snowball growing as it rolls downhill. It trades a little extra interest for fast, motivating wins.'],
      ['What is the debt avalanche method?', 'The avalanche method does the same thing but targets the highest APR first instead of the smallest balance. It minimizes total interest paid and gets you debt-free fastest in pure math terms — the trade-off is that early progress can feel slower if your highest-rate debt is also your biggest.'],
      ['Should I pay extra on debt or invest instead?', 'If your debt APR is higher than your expected investment return — credit cards at 20%+ almost always are — paying debt first is the mathematically better move. For low-rate debts like a 3% mortgage, investing the difference may make sense instead.']
    ]
  },
  {
    dir: 'calculators/paint-calculator',
    path: 'calculators/paint-calculator',
    cat: 'Calculators', catSlug: 'calculators',
    brandSmall: 'Paint Calculator',
    toolName: 'Paint Calculator',
    crumbName: 'Paint Calculator',
    title: 'Paint Calculator - How Much Paint Do I Need? | Winarty',
    metaDesc: 'Calculate how much paint you need for any room. Enter dimensions, doors, windows, and coats — get exact liters or gallons. 100% free and private.',
    appCat: 'UtilitiesApplication',
    h1: 'Paint Calculator',
    subtitle: 'Estimate paint for any room — metric or imperial, with doors, windows, coats and can sizes.',
    body: paintBody,
    related: [
      ['../unit-converter/index.html', 'Unit Converter'],
      ['../tire-size-calculator/index.html', 'Tire Size Calculator'],
      ['../percentage-calculator/index.html', 'Percentage Calculator']
    ],
    faq: [
      ['How much paint do I need for a room?', 'Measure the room\u2019s length, width, and ceiling height. Wall area is perimeter × height, then subtract doors (~2 m² each) and windows (~1.5 m² each). Multiply by the number of coats and divide by your paint\u2019s coverage per liter (usually ~10 m²/L). A typical 4×3m bedroom with 2.5m ceilings needs roughly 3–4 liters for two coats.'],
      ['Is one coat of paint enough?', 'For most interior walls, two coats give even coverage and better durability — one coat can look patchy, especially over darker colors or repaired areas. Use three coats when covering a very dark color with a light one, or on ceilings where imperfections show more.'],
      ['Does ceiling paint need different coverage?', 'Ceiling paint is usually flat and formulated to hide imperfections, and its coverage per liter is similar to wall paint. The calculator adds ceiling area automatically when you tick the include-ceiling option, using the same coverage rate — just verify your specific product\u2019s label for exact figures.']
    ]
  }
];

for (const t of tools) {
  const fp = path.join(__dirname, '..', t.dir,'index.html');
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, buildPage(t));
  console.log('wrote', fp);
}
console.log('done');
