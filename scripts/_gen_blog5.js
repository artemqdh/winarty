const fs = require('fs');
const path = require('path');

const HEADER = `  <link rel="dns-prefetch" href="//cmp.uniconsent.com" />
  <link rel="preconnect" href="https://cmp.uniconsent.com" crossorigin />
  <script src="https://cmp.uniconsent.com/v2/cmp.js" data-license="7d3658e738"></script>

  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-DYTTBC0GEW"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-DYTTBC0GEW');
  </script>`;

const NAV = `      <div class="gh-nav">
        <div class="gh-drop">
          <button type="button" class="gh-dropbtn" aria-haspopup="true" aria-expanded="false">Categories <span class="gh-caret">▾</span></button>
          <div class="gh-menu">
            <a href="../../developer-tools/index.html">Developer Tools</a>
            <a href="../../file-tools/index.html">File & PDF Tools</a>
            <a href="../../crypto-tools/index.html">Crypto Tools</a>
            <a href="../../text-tools/index.html">Text & Writing Tools</a>
            <a href="../../calculators/index.html">Calculators</a>
            <a href="../../design-tools/index.html">Design Tools</a>
            <a href="../../productivity/index.html">Productivity</a>
            <a href="../../games/index.html">Games</a>
          </div>
        </div>
        <button type="button" class="gh-burger" aria-label="Toggle categories menu" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>
      <nav class="gh-mobile" id="ghm-5" aria-label="Categories">
        <a href="../../developer-tools/index.html">Developer Tools</a>
        <a href="../../file-tools/index.html">File & PDF Tools</a>
        <a href="../../crypto-tools/index.html">Crypto Tools</a>
        <a href="../../text-tools/index.html">Text & Writing Tools</a>
        <a href="../../calculators/index.html">Calculators</a>
        <a href="../../design-tools/index.html">Design Tools</a>
        <a href="../../productivity/index.html">Productivity</a>
        <a href="../../games/index.html">Games</a>
      </nav>
    </header>
    <script>
(function(){
  var m=document.getElementById('ghm-5');if(!m)return;
  var h=m.closest('.site-header');
  var b=h.querySelector('.gh-burger'),d=h.querySelector('.gh-dropbtn');
  if(b)b.addEventListener('click',function(){var o=m.classList.toggle('is-open');b.setAttribute('aria-expanded',String(o));});
  if(d)d.addEventListener('click',function(){var p=d.parentElement,o=p.classList.toggle('is-open');d.setAttribute('aria-expanded',String(o));});
  document.addEventListener('click',function(e){if(d&&!e.target.closest('.gh-drop'))d.parentElement.classList.remove('is-open');});
  m.addEventListener('click',function(e){if(e.target.closest('a')){m.classList.remove('is-open');if(b)b.setAttribute('aria-expanded','false');}});
})();
    </script>`;

const TAIL = `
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
</html>`;

function head(p) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
${HEADER}
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${p.title}</title>
  <link rel="icon" type="image/png" href="../../favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg" />
  <link rel="shortcut icon" href="../../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../../apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="../../site.webmanifest" />
  <meta name="description" content="${p.meta}" />
  <link rel="canonical" href="https://winarty.com/blog/${p.slug}/">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "${p.h1}",
    "description": "${p.meta}",
    "datePublished": "2026-12-18",
    "dateModified": "2026-12-18",
    "author": { "@type": "Organization", "name": "Winarty", "url": "https://winarty.com/" },
    "publisher": { "@type": "Organization", "name": "Winarty", "url": "https://winarty.com/" },
    "mainEntityOfPage": { "@type": "WebPage", "@id": "https://winarty.com/blog/${p.slug}/" }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
${p.faqs.map((f, i) => `      {\n        "@type": "Question",\n        "name": "${f[0]}",\n        "acceptedAnswer": { "@type": "Answer", "text": "${f[1]}" }\n      }${i < p.faqs.length - 1 ? ',' : ''}`).join('\n')}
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
      { "@type": "ListItem", "position": 3, "name": "${p.h1}", "item": "https://winarty.com/blog/${p.slug}/" }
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
          <small>Blog</small>
        </span>
      </a>
${NAV}

    <main>

      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="../index.html">Blog</a>
        <span class="sep">/</span>
        <span class="current">${p.h1}</span>
      </nav>

      <article class="card market-card article-body">
        <h1 class="page-title article-title">${p.h1}</h1>
        <p class="article-meta">By the Winarty team &middot; December 18, 2026</p>
${p.body}
        <div class="cta-box">
      <div class="cta-row">
${p.ctas.map(c => `        <a class="btn btn-primary cta-btn" href="${c[0]}">${c[1]}</a>`).join('\n')}
      </div></div>
      </article>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${p.faqs.map(f => `        <h3>${f[0]}</h3>\n        <p>${f[1]}</p>`).join('\n')}
      </section>
${TAIL}`;
}

const POSTS = [
  {
    slug: 'how-to-calculate-combinations',
    title: 'How to Calculate Combinations (nCr) and Permutations (nPr) | Winarty',
    meta: 'Learn the difference between combinations and permutations, the nCr and nPr formulas, and how to calculate them step by step. Free guide.',
    h1: 'How to Calculate Combinations and Permutations',
    ctas: [['../../calculators/combination-permutation-calculator/index.html', 'Calculate Combinations & Permutations Free — Try the Winarty Calculator']],
    body: `
      <h2>Combinations vs Permutations: The One Question That Matters</h2>
      <p>Every counting problem boils down to a single question: <strong>does order matter?</strong> If you are choosing 3 people for a committee, Alice-Bob-Carol is the same committee as Carol-Bob-Alice — order does not matter, so you want a <strong>combination</strong>. If you are arranging those same 3 people on a podium for 1st, 2nd, and 3rd place, order absolutely matters — that is a <strong>permutation</strong>.</p>
      <p>That single distinction is the entire difference between the two formulas. Combinations count groups; permutations count arrangements. Get this right and the formulas below do the rest.</p>

      <h2>The Formulas</h2>
      <p>A <strong>combination</strong>, written nCr or "n choose r", counts the number of ways to pick r items from a set of n without regard to order:</p>
      <p><strong>C(n, r) = n! / (r! × (n − r)!)</strong></p>
      <p>A <strong>permutation</strong>, written nPr, counts the number of ways to arrange r items chosen from n — where every ordering counts as different:</p>
      <p><strong>P(n, r) = n! / (n − r)!</strong></p>
      <p>The factorial (n!) means "multiply all whole numbers from 1 to n" — so 5! = 5 × 4 × 3 × 2 × 1 = 120. The formulas look intimidating, but they are just organized division.</p>

      <h2>Worked Examples</h2>
      <p><strong>5 choose 2:</strong> How many ways can you pick 2 toppings from 5 options? C(5,2) = 5! / (2! × 3!) = 120 / (2 × 6) = <strong>10</strong>. Order does not matter — pepperoni then mushroom is the same pizza as mushroom then pepperoni.</p>
      <p><strong>6P3:</strong> How many ways can gold, silver, and bronze medals go to 6 swimmers? P(6,3) = 6! / 3! = 720 / 6 = <strong>120</strong>. Order matters here — first place is not the same as third.</p>
      <p><strong>7 choose 3:</strong> How many 3-card hands from a 7-card deck? C(7,3) = 7! / (3! × 4!) = 5040 / (6 × 24) = <strong>35</strong>. This is the number you use in poker probability — any specific 3-card combination is 1 in 35.</p>

      <h2>When Order Matters (and When It Doesn't)</h2>
      <p>Use <strong>combinations</strong> for: committees, teams, lottery numbers, card hands, pizza toppings, study groups — anything where the group is defined by who is in it, not how they are arranged. Use <strong>permutations</strong> for: rankings, podium finishes, passwords, license plates, seating arrangements, and any sequence where position changes the outcome.</p>
      <p>A useful shortcut: if swapping two items produces something you would consider "the same," it is a combination. If swapping produces a genuinely different result, it is a permutation. Permutations are always larger than the matching combination — P(n,r) = C(n,r) × r! — because every group of r items can be arranged in r! different orders.</p>

      <h2>Common Mistakes to Avoid</h2>
      <p>Students and professionals alike trip on the same errors. First, confusing n and r — n is the total pool, r is how many you pick. Second, forgetting that permutations count arrangements, so "how many ways to choose a president and vice president from 10 people" is P(10,2) = 90, not C(10,2) = 45, because president ≠ vice president. Third, thinking you need a calculator for small numbers — 5 choose 2 is trivially 10 once you see the cancellation.</p>
      <p>If you want to skip the manual factorial work, our <a href="../../calculators/percentage-calculator/index.html">percentage calculator</a> handles the probability side of these problems — dividing favorable outcomes by total outcomes — and the <a href="../how-to-calculate-percentage/index.html">percentage guide</a> walks through that conversion step by step.</p>`,
    faqs: [
      ["What is the difference between nCr and nPr?", "nCr (combinations) counts groups where order does not matter — C(5,2) = 10. nPr (permutations) counts arrangements where order matters — P(5,2) = 20. Every combination of r items can be arranged in r! orders, so P(n,r) = C(n,r) × r!."],
      ["How do I calculate n choose k by hand?", "Use C(n,r) = n! / (r! × (n−r)!). Cancel shared factors first to keep numbers small: for 7 choose 3, compute (7×6×5)/(3×2×1) = 35. For larger values, a calculator or our combination tool saves time and avoids arithmetic slips."],
      ["When should I use permutations instead of combinations?", "Use permutations whenever reordering the same items creates a different outcome — rankings, passwords, seating charts, license plates, or electing distinct roles like president and treasurer from the same group."]
    ]
  },
  {
    slug: 'how-to-calculate-sales-tax',
    title: 'How to Calculate Sales Tax (US States and VAT) | Winarty',
    meta: 'A plain-English guide to US sales tax by state and VAT by country — how to add tax to a price, remove tax, and avoid common mistakes.',
    h1: 'How to Calculate Sales Tax and VAT',
    ctas: [
      ['../../calculators/sales-tax-calculator/index.html', 'Calculate US Sales Tax by State — Free'],
      ['../../calculators/vat-calculator/index.html', 'Calculate VAT by Country — Free']
    ],
    body: `
      <h2>How Sales Tax Actually Works in the US</h2>
      <p>US sales tax is a consumption tax added at the point of purchase — the merchant collects it and remits it to the state and local governments. There is no single national rate: each of the 50 states sets its own base rate, and then counties, cities, and special districts stack local taxes on top. Oregon, Delaware, Montana, New Hampshire, and Alaska have no statewide sales tax at all, while Tennessee's combined rates can exceed 9.5% in some jurisdictions.</p>
      <p>The number that matters is the <strong>combined rate</strong> — state base plus local add-ons — because that is what you actually pay at the register. A price tag of $100 in a city with 6% state tax and 1.25% local tax means you pay $107.25, not $106.</p>

      <h2>Adding Tax vs Removing Tax</h2>
      <p>Most shoppers need the easy direction: <strong>price × (1 + rate)</strong>. A $50 item at 8.25% costs $50 × 1.0825 = $54.13. But businesses and accountants often need the reverse — extracting the tax from a tax-inclusive total. The formula is <strong>total × rate / (1 + rate)</strong>. If a receipt shows $108.25 including 8.25% tax, the pre-tax amount is $108.25 × 0.0825 / 1.0825 = $8.25, leaving $100 of merchandise.</p>
      <p>The reverse calculation trips people up because dividing by the rate alone gives the wrong answer — you must divide by (1 + rate) since the tax is charged on the pre-tax price, not on itself.</p>

      <h2>Sales Tax vs VAT: Two Different Animals</h2>
      <p>US sales tax is collected only at the final retail sale — manufacturers and wholesalers generally do not pay it. <strong>VAT (Value Added Tax)</strong>, used across the EU and 170+ countries, works differently: it is charged at every stage of production and distribution, with each business reclaiming the VAT it paid on inputs. The consumer only sees the final VAT-inclusive price.</p>
      <p>Practical consequence: VAT rates are typically included in advertised prices (a €100 meal really costs €100), while US prices are usually tax-exclusive (that $100 item becomes $107.25 at checkout). VAT rates also vary less wildly — most EU countries sit between 17% and 27%, with reduced rates for food and essentials.</p>

      <h2>A Worked Example</h2>
      <p>Say you buy a $100 jacket in Austin, Texas, where the combined rate is 8.25%. The tax is $100 × 0.0825 = <strong>$8.25</strong>, and your total is <strong>$107.25</strong>. In Berlin, the same €100 jacket at 19% VAT includes €19.00 of tax inside the sticker price — you pay €100 and the merchant remits the VAT portion.</p>
      <p>If you are shopping online across state lines, remember that sales tax generally follows the <em>destination</em> — your shipping address — not the seller's location, for most purchases. Our <a href="../../calculators/percentage-calculator/index.html">percentage calculator</a> handles the underlying percentage math, and the <a href="../how-to-calculate-percentage/index.html">percentage guide</a> explains why dividing by (1 + rate) is the correct way to back tax out of a total.</p>`,
    faqs: [
      ["How do I calculate sales tax on a price?", "Multiply the pre-tax price by the tax rate as a decimal. For $100 at 7.25%, compute 100 × 0.0725 = $7.25 tax, so the total is $107.25. Always use the combined state-plus-local rate, not just the state base rate."],
      ["How do I remove sales tax from a total?", "Use total × rate / (1 + rate). For a $107.25 total at 7.25%: 107.25 × 0.0725 / 1.0725 = $7.25 tax, leaving $100 pre-tax. Dividing by the rate alone is the classic mistake — the tax was calculated on the pre-tax amount."],
      ["Is VAT the same as sales tax?", "No. US sales tax is collected once at retail; VAT is collected at every production stage with input credits, and VAT-inclusive prices are the norm in Europe. VAT rates (typically 17–27%) are usually higher than US state rates because the tax replaces other consumption taxes."]
    ]
  },
  {
    slug: 'what-is-character-limit',
    title: 'What Is the Character Limit? Twitter, SMS, Meta and Instagram | Winarty',
    meta: 'Character limits explained: Twitter/X 280, SMS 160, meta description 160, Instagram 2,200. Free character counter included.',
    h1: 'What Is the Character Limit?',
    ctas: [['../../text-tools/character-counter/index.html', 'Count Your Characters Free — Try the Winarty Character Counter']],
    body: `
      <h2>Why Platforms Impose Character Limits</h2>
      <p>A character limit is a hard cap on how many characters — letters, numbers, spaces, punctuation — a piece of content can contain. Platforms set them for practical reasons: SMS was designed for 160-character messages in 1985, tweets were meant to be glanceable, and meta descriptions need to fit a search result snippet. The limit protects the reading experience and keeps infrastructure costs predictable.</p>
      <p>For creators and marketers, the limit is a design constraint: every character is real estate. A tweet that hits 279 characters can include one more word; a meta description at 161 characters gets truncated with an ellipsis in Google results, which can cut off your call to action.</p>

      <h2>The Limits That Matter Most</h2>
      <table style="width:100%;border-collapse:collapse;margin:1em 0;">
        <thead><tr style="text-align:left;border-bottom:2px solid #334155;"><th style="padding:8px;">Platform / Context</th><th style="padding:8px;">Limit</th><th style="padding:8px;">Notes</th></tr></thead>
        <tbody>
          <tr style="border-bottom:1px solid #1e293b;"><td style="padding:8px;">Twitter/X post</td><td style="padding:8px;"><strong>280</strong></td><td style="padding:8px;">URLs count as 23 characters</td></tr>
          <tr style="border-bottom:1px solid #1e293b;"><td style="padding:8px;">SMS message</td><td style="padding:8px;"><strong>160</strong></td><td style="padding:8px;">GSM-7 encoding; emoji can halve it</td></tr>
          <tr style="border-bottom:1px solid #1e293b;"><td style="padding:8px;">Meta description</td><td style="padding:8px;"><strong>~160</strong></td><td style="padding:8px;">Google truncates around 155–160</td></tr>
          <tr style="border-bottom:1px solid #1e293b;"><td style="padding:8px;">Instagram caption</td><td style="padding:8px;"><strong>2,200</strong></td><td style="padding:8px;">First ~125 chars show before "more"</td></tr>
          <tr style="border-bottom:1px solid #1e293b;"><td style="padding:8px;">LinkedIn post</td><td style="padding:8px;"><strong>3,000</strong></td><td style="padding:8px;">~210 chars visible before "see more"</td></tr>
          <tr><td style="padding:8px;">YouTube title</td><td style="padding:8px;"><strong>100</strong></td><td style="padding:8px;">~70 chars show in search</td></tr>
        </tbody>
      </table>

      <h2>Counting Characters: With and Without Spaces</h2>
      <p>Most counters report two numbers: characters <em>with</em> spaces and <em>without</em> spaces. "Hello world" is 11 characters with spaces but only 10 without — the space counts. Twitter actually counts everything including spaces toward 280. SMS is stricter: the GSM-7 alphabet allows 160 characters, but a single emoji switches the message to UCS-2 encoding and drops the limit to 70 characters per segment.</p>
      <p>URLs get special treatment on X — every link counts as exactly 23 characters regardless of its actual length, thanks to t.co wrapping. Meta descriptions have no hard limit at all; Google simply truncates display around 160 characters, so the practical limit is what fits the snippet.</p>

      <h2>How to Stay Under the Limit</h2>
      <p>Write your draft, then check it against the target limit before posting. Trim filler words first ("really", "just", "in order to"), then tighten phrases. For meta descriptions, front-load the keyword and benefit — the end is what gets cut. Our <a href="../how-to-calculate-percentage/index.html">percentage guide</a> and <a href="../how-to-split-pdf/index.html">PDF splitting guide</a> cover other everyday format constraints; for character counting specifically, the <a href="../../text-tools/character-counter/index.html">Winarty character counter</a> shows live counts with and without spaces plus per-platform limit checks — all in your browser.</p>`,
    faqs: [
      ["What is the Twitter/X character limit?", "280 characters per post for standard accounts. URLs count as a fixed 23 characters via t.co wrapping, and some emoji count as 2 characters because they use surrogate pairs in UTF encoding."],
      ["Why is the SMS limit 160 characters?", "The GSM-07 standard from 1985 defined SMS as 160 characters of 7-bit text. Messages with emoji or special characters switch to UCS-2 encoding, which halves the limit to 70 characters per message segment."],
      ["Does the meta description have a strict character limit?", "No hard limit exists — Google truncates display at roughly 155–160 characters based on pixel width. Writing 150–160 characters ensures your full description, including the call to action, survives in search results."]
    ]
  },
  {
    slug: 'how-to-calculate-statistics',
    title: 'How to Calculate Mean, Median, Mode, Variance and Standard Deviation | Winarty',
    meta: 'Step-by-step guide to the most common statistics: mean, median, mode, variance, standard deviation and T-tests. Free statistics calculator.',
    h1: 'How to Calculate Statistics: Mean, Median, Mode and Standard Deviation',
    ctas: [['../../calculators/statistics-calculator/index.html', 'Calculate Statistics Free — Try the Winarty Statistics Calculator']],
    body: `
      <h2>Why These Five Numbers Run the World</h2>
      <p>Mean, median, mode, variance, and standard deviation are the vocabulary of data. Every report, grade, survey, and A/B test result you have ever seen reduces to some combination of them. Learning to compute them by hand — even once — makes you fluent in every spreadsheet and dashboard that follows.</p>
      <p>Here is a small dataset we will use throughout: <strong>1, 2, 3, 4, 5</strong>. Five numbers, small enough to verify every step on paper.</p>

      <h2>Mean, Median, and Mode: The Centers</h2>
      <p>The <strong>mean</strong> (average) is the sum divided by the count: (1+2+3+4+5) / 5 = 15 / 5 = <strong>3</strong>. It uses every value, which makes it sensitive to outliers — one huge number can drag it far from typical.</p>
      <p>The <strong>median</strong> is the middle value when data is sorted: for 1,2,3,4,5 the median is <strong>3</strong>. With an even count like 1,2,3,4 you would average the two middle values: (2+3)/2 = 2.5. The median resists outliers — house prices are always reported as medians for this reason.</p>
      <p>The <strong>mode</strong> is the most frequent value. Our dataset has no repeats, so it has <strong>no mode</strong>. In 2,2,3,5,5,5 the mode is 5. A dataset can be bimodal (two modes) or uniform (every value appears equally).</p>

      <h2>Variance and Standard Deviation: The Spread</h2>
      <p><strong>Variance</strong> measures how far values scatter from the mean. For each number, subtract the mean, square the result (squaring kills negatives and weights big deviations), average those squares. For our data with mean 3: deviations are -2,-1,0,1,2; squared they are 4,1,0,1,4; the average is 10/5 = <strong>2</strong> (population variance). Sample variance divides by n−1 instead, giving 10/4 = 2.5.</p>
      <p><strong>Standard deviation</strong> is just the square root of variance — it puts the spread back in the original units. √2 ≈ <strong>1.414</strong> for population, and for the sample version √2.5 ≈ <strong>1.5811</strong>. Rule of thumb: about 68% of values fall within one standard deviation of the mean in a normal distribution.</p>

      <h2>T-Tests: Comparing Two Groups</h2>
      <p>A <strong>T-test</strong> asks whether the difference between two group means is real or just noise. It divides the difference in means by the standard error — essentially a signal-to-noise ratio. If your calculator reports t = 2.5 with a small p-value, the groups probably differ for a real reason; t near 0 means the "difference" is probably random variation.</p>
      <p>Choosing the right measure matters: use the <strong>mean</strong> for symmetric data, the <strong>median</strong> when outliers skew the picture (income, home prices, app ratings), and <strong>standard deviation</strong> to compare spread between datasets of different sizes. Our <a href="../how-to-calculate-combinations/index.html">combinations guide</a> covers the counting math behind probability, and the <a href="../how-to-calculate-percentage/index.html">percentage guide</a> explains the percentage-of-total calculations you'll see in survey results. For actual computation, the <a href="../../calculators/statistics-calculator/index.html">Winarty statistics calculator</a> computes mean, median, mode, variance, standard deviation, and T-tests instantly — paste your numbers and it handles the rest.</p>`,
    faqs: [
      ["What is the difference between variance and standard deviation?", "Variance is the average squared distance from the mean; standard deviation is its square root. Variance is in squared units (dollars²), which is hard to interpret — standard deviation returns to the original units, making it the number people actually quote."],
      ["When should I use median instead of mean?", "Use the median when data is skewed or contains outliers — incomes, house prices, response times, app store ratings. One billionaire in a room of average earners drags the mean up while the median stays representative of the typical person."],
      ["What does a T-test actually tell you?", "A T-test compares two group means and produces a p-value: the probability of seeing a difference this large if the groups were actually identical. p < 0.05 is the conventional threshold for 'statistically significant' — meaning the difference is unlikely to be random chance."]
    ]
  },
  {
    slug: 'how-to-calculate-tip',
    title: 'How to Calculate a Tip and Split the Bill | Winarty',
    meta: 'Learn how to calculate a restaurant tip, split the bill between friends, and choose the right percentage. Free tip calculator included.',
    h1: 'How to Calculate a Tip and Split the Bill',
    ctas: [['../../calculators/tip-calculator/index.html', 'Calculate Tip & Split the Bill Free — Try the Winarty Tip Calculator']],
    body: `
      <h2>The Standard Tip Percentages</h2>
      <p>In the United States, <strong>15% to 20%</strong> is the standard restaurant range — 15% for adequate service, 18-20% for good service, and above 20% for exceptional service or large groups where servers share tips. Below 15% signals dissatisfaction; 25%+ is for standout experiences. The baseline formula is simple: <strong>bill × percentage</strong>.</p>
      <p>Other contexts have their own norms: 15-20% for bartenders and hairdressers, $1-2 per drink or 15% at coffee shops, and 20-25% for tour guides and delivery drivers. Internationally the norms shift entirely — in Japan and South Korea tipping is often considered unnecessary or even rude, while in Europe 5-10% rounding up is typical since service charges may already be included.</p>

      <h2>How to Calculate the Tip</h2>
      <p>For a $100 bill at 20%: $100 × 0.20 = <strong>$20 tip</strong>, total <strong>$120</strong>. The mental-math shortcut for 20% is moving the decimal one place left ($100 → $10, double it → $20). For 15%, find 10% first ($10) then add half ($5) = $15. For awkward percentages like 18%, compute 10% + 8% or just use a calculator.</p>
      <p>Always tip on the <strong>pre-tax</strong> amount — the IRS-compliant convention and the fair one, since tax goes to the government, not the server. Some people tip on the post-tax total out of generosity; that's a personal choice, not a requirement.</p>

      <h2>Splitting the Bill Fairly</h2>
      <p>When splitting, decide whether to split the total evenly or itemize. Even split is simplest: $120 total ÷ 4 people = <strong>$30 each</strong>. Itemized split is fairer when orders differ wildly — the person who ordered the $45 steak shouldn't subsidize the $12 salad. Add the tip proportionally: if your items were $30 of a $100 bill, you owe 30% of the $20 tip = $6.</p>
      <p>For our worked example: a $100 bill with a 20% tip is $120 total. Split between 2 people that's <strong>$60 each</strong>. With a 15% tip it's $115 ÷ 2 = $57.50 each. The percentages shift quickly — which is why a calculator beats mental math when you're also factoring in drinks, dessert, and someone who 'forgot their card'.</p>

      <h2>When in Doubt</h2>
      <p>Check whether the bill already includes a service charge or gratuity — common for large parties (6+ in many US restaurants) and standard in much of Europe and Canada. If a 'service charge' line exists, tipping on top is optional, not expected. When unsure, 18-20% on the pre-tax total is the safe default in the US; abroad, follow local norms rather than American percentages.</p>
      <p>Our <a href="../../calculators/percentage-calculator/index.html">percentage calculator</a> handles the tip percentage math, the <a href="../how-to-calculate-sales-tax/index.html">sales tax guide</a> explains why you tip pre-tax, and the <a href="../../calculators/tip-calculator/index.html">Winarty tip calculator</a> does the split for you — enter the bill, choose your percentage and headcount, and get exact per-person amounts instantly.</p>`,
    faqs: [
      ["What is a normal tip percentage in the US?", "15% for adequate service, 18-20% for good service, and 20-25% for exceptional service or large groups. Below 15% is generally read as dissatisfaction; the pre-tax bill is the standard base."],
      ["Should you tip on the pre-tax or post-tax amount?", "Pre-tax is the standard convention — the server earned their tip on the food and service, not on the government tax. Tipping on the post-tax total is a generous personal choice but not required."],
      ["How do you split a tip when people ordered differently?", "Itemize: sum everyone's pre-tax items, add proportional tip (each person's items ÷ total bill × tip amount), then split the tax and tip fairly. Apps like the Winarty tip calculator automate this when an even split won't work."]
    ]
  }
];

for (const p of POSTS) {
  const dir = path.join('blog', p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), head(p));
  console.log('wrote', dir);
}
console.log('done:', POSTS.length);
