/* Generates the 10 programmatic aspect-ratio pair pages for calculators/aspect-ratio-calculator/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'aspect-ratio-calculator');

// canonical prefill dims per ratio
const CANON = {
  '16:9': [1920, 1080], '4:3': [1440, 1080], '1:1': [1080, 1080], '9:16': [1080, 1920],
  '21:9': [2560, 1080], '3:2': [1920, 1280], '16:10': [1920, 1200], '5:4': [1200, 960], '2:3': [1080, 1620]
};
// common resolutions listed on each pair page
const RES = {
  '16:9':  ['3840×2160 (4K)', '1920×1080 (1080p)', '1280×720 (720p)', '854×480 (480p)'],
  '4:3':   ['1440×1080', '1024×768', '960×720', '800×600'],
  '1:1':   ['1080×1080', '800×800', '512×512', '400×400'],
  '9:16':  ['1080×1920', '720×1280', '480×854', '360×640'],
  '21:9':  ['2560×1080', '3440×1440', '5120×2160 (5K)', '1280×540'],
  '3:2':   ['1920×1280', '1500×1000', '600×400', '4200×2800'],
  '16:10': ['1920×1200', '2560×1600', '1280×800', '1440×900'],
  '5:4':   ['1200×960', '1000×800', '1600×1280', '800×640'],
  '2:3':   ['1080×1620', '800×1200', '600×900', '400×600']
};
const NAMES = {
  '16:9': 'widescreen 16:9', '4:3': 'standard 4:3', '1:1': 'square 1:1', '9:16': 'vertical 9:16',
  '21:9': 'ultrawide 21:9', '3:2': 'classic photo 3:2', '16:10': 'monitor 16:10', '5:4': 'large-format 5:4', '2:3': 'portrait 2:3'
};

function buildTable(from, to) {
  const a = RES[from], b = RES[to];
  const rows = Math.max(a.length, b.length);
  let body = '';
  for (let i = 0; i < rows; i++) {
    body += `          <tr><td>${a[i] || '—'}</td><td>${b[i] || '—'}</td></tr>\n`;
  }
  return `        <table class="conv-table">
          <thead><tr><th>${from} — common resolutions</th><th>${to} — common resolutions</th></tr></thead>
          <tbody>
${body}          </tbody>
        </table>`;
}

const PAIRS = [
  {
    slug: '16-9-to-4-3', from: '16:9', to: '4:3',
    p1: 'Converting 16:9 widescreen to 4:3 means moving from the modern standard (1.78:1) to the nearly-square classic ratio (1.33:1). This conversion is most common when repurposing YouTube videos, TV shows or widescreen footage for older 4:3 displays, academic projectors, or platforms that still expect the "TV shape." Keeping the width fixed means the new height grows — a 1920×1080 source becomes 1920×1440 at 4:3, revealing 33% more vertical content.',
    p2: 'In practice, converting to 4:3 usually means cropping the sides of your 16:9 image rather than expanding vertically — you lose roughly 25% of the width. This is why filmmakers shooting for both formats use "open matte" or capture extra width. If you\'re adapting content for a 4:3 screen, compose important action within the center 75% of the frame to survive the crop.',
    faq: [
      ['Why would I convert 16:9 video to 4:3?', 'For compatibility with older displays, projectors, or platforms expecting the classic TV shape — or for artistic effect recreating retro television aesthetics.'],
      ['Does converting 16:9 to 4:3 crop the image?', 'Yes — keeping width constant at 4:3 requires more height, so you typically crop the left and right sides, losing about 25% of the frame width.'],
      ['Is 4:3 still used today?', 'Mostly for legacy systems — older projectors, some broadcast infrastructure, and specific academic/retro contexts. Modern consumer displays are overwhelmingly 16:9 or wider.']
    ]
  },
  {
    slug: '4-3-to-16-9', from: '4:3', to: '16:9',
    p1: 'Converting 4:3 to 16:9 is the most common aspect ratio adaptation in media history — it\'s what happened when television went widescreen. Old 4:3 footage (1.33:1) converted to 16:9 (1.78:1) typically gets pillarboxed with black bars on the sides, or cropped top and bottom in "pan and scan" style for a fuller frame.',
    p2: 'If you have 4:3 images or video that need to fill a modern widescreen display, the practical options are: pad with blurred or black side bars (preserves everything), crop the top and bottom (fills the frame but loses content), or use AI outpainting to invent the missing sides (risky but seamless when done well). This calculator shows you the target dimensions for each approach.',
    faq: [
      ['How do I convert old 4:3 video to 16:9?', 'Most platforms auto-letterbox it with black bars. To fill the frame, you can crop top/bottom (pan and scan) or use AI tools to extend the image sideways.'],
      ['What is the difference between 4:3 and 16:9?', '4:3 is nearly square (1.33:1) — the old TV standard. 16:9 is widescreen (1.78:1) — the modern standard for TVs, monitors, YouTube and cinema.'],
      ['Can 4:3 footage look good on 16:9 screens?', 'Yes — pillarboxed 4:3 looks perfectly fine and preserves the original composition. Cropping to fill can cut off heads and important action, so padding is usually safer.']
    ]
  },
  {
    slug: '1-1-to-9-16', from: '1:1', to: '9:16',
    p1: 'Converting a square 1:1 image to vertical 9:16 is the go-to adaptation for social media: taking an Instagram feed post and turning it into a Story, Reel or TikTok video. The square (1:1) has equal width and height; 9:16 is a tall phone-shaped frame — the conversion roughly doubles the height relative to width.',
    p2: 'Since you can\'t invent vertical content from a square without losing something, the standard approaches are: crop the square\'s top and bottom to fill 9:16 (loses ~44% of height), pad with blurred background fill (keeps everything, looks polished), or use the square as a background with text/graphics added in the new space. This calculator shows the exact dimensions for each.',
    faq: [
      ['How do I turn an Instagram post into a Story?', 'Either crop the square to 9:16 (losing top/bottom), pad it with a blurred copy of itself filling the sides, or add design elements in the new vertical space.'],
      ['What size is 9:16 in pixels?', '1080×1920 is the standard for Stories, Reels and TikTok — this page\'s calculator shows the math for any source size.'],
      ['Is 1:1 or 9:16 better for Instagram?', '1:1 for feed posts (fits more content, versatile), 9:16 for Stories/Reels (fills the whole phone screen, gets more attention).']
    ]
  },
  {
    slug: '9-16-to-1-1', from: '9:16', to: '1:1',
    p1: 'Converting vertical 9:16 content back to square 1:1 is common when repurposing TikTok videos or Instagram Stories for feed posts. The 9:16 frame is very tall and narrow; squaring it means either cropping the top and bottom aggressively or padding the sides.',
    p2: 'The crop approach loses significant content — a 9:16 frame cropped to 1:1 keeps only the middle 56% of the height. Padding preserves everything but adds bars. A third option many creators use: keep the 9:16 video centered on a square canvas with branded graphics or captions in the side space — turning the constraint into a design feature.',
    faq: [
      ['How do I make a TikTok video square?', 'Center-crop to 1:1 (loses top/bottom), pad with background fill on the sides, or overlay the vertical video on a designed square canvas.'],
      ['What\'s the best way to convert 9:16 to 1:1?', 'For talking-head content, crop to the face. For general video, blurred padding looks more professional than black bars or aggressive cropping.'],
      ['Can I post 9:16 video as a square?', 'Yes — Instagram lets you post vertical video in feed, but it shows as a smaller centered thumbnail. Square gives it more feed presence.']
    ]
  },
  {
    slug: '21-9-to-16-9', from: '21:9', to: '16:9',
    p1: 'Converting ultrawide 21:9 to standard 16:9 means losing the cinematic wide frame — 21:9 (2.33:1) is the aspect ratio of most theatrical films and ultrawide monitors, while 16:9 (1.78:1) is the standard for TV, YouTube and most displays. The conversion crops roughly 24% of the width.',
    p2: 'Filmmakers shooting 21:9 for cinema often deliver 16:9 versions by either cropping (losing sides) or letterboxing (black bars top/bottom). For content creators, shooting 21:9 gives flexibility: you can crop different 16:9 windows in post for different platforms, or use the extra width for title cards and graphics that get cropped out for standard delivery.',
    faq: [
      ['Why is 21:9 called ultrawide?', 'It\'s 2.33 times wider than tall — matching the aspect ratio of most movies shot for theatrical release and modern ultrawide monitors (3440×1440, 5120×2160).'],
      ['How do I convert 21:9 video to 16:9?', 'Crop the sides to fit 16:9 (loses ~24% width), or letterbox with black bars top/bottom (preserves everything but smaller image).'],
      ['Is 21:9 better than 16:9 for movies?', '21:9 is the cinematic standard — it\'s what films are shot in. 16:9 is the TV/streaming standard. Most films are shown letterboxed or cropped on TV.']
    ]
  },
  {
    slug: '16-9-to-21-9', from: '16:9', to: '21:9',
    p1: 'Converting 16:9 to 21:9 means expanding into ultrawide territory — adding roughly 31% more width relative to height. Since you can\'t invent pixels, this usually means either padding the sides (black or blurred bars) or accepting that the 21:9 frame will crop your 16:9 source top and bottom.',
    p2: 'This conversion matters for ultrawide monitor owners who want content to fill their screens, or for creators adding cinematic bars. The practical approaches: pad with black bars for a "letterbox" look (makes 16:9 content look like cinema), use blurred side-fill (more immersive on ultrawide), or capture in 21:9 natively if your camera supports it — super 16mm and many mirrorless cameras can shoot wider ratios.',
    faq: [
      ['How do I make 16:9 video fill a 21:9 monitor?', 'You can\'t fill it without cropping or padding — most people use black bars or blurred side-fill, or enable the monitor\'s built-in aspect ratio scaling.'],
      ['What is 21:9 resolution?', '3440×1440 is the most common ultrawide monitor resolution; 5120×2160 is 5K ultrawide. The ratio is 2.33:1, matching cinemascope film.'],
      ['Should I shoot in 21:9?', 'Only if you have a specific use — most platforms and displays are 16:9, so 21:9 footage needs conversion for general sharing.']
    ]
  },
  {
    slug: '16-10-to-16-9', from: '16:10', to: '16:9',
    p1: 'Converting 16:10 to 16:9 is the difference between monitor and media ratios — 16:10 (1.6:1) is the classic computer monitor aspect ratio prized for productivity (more vertical space for documents and code), while 16:9 (1.78:1) is the video/TV standard. The conversion is subtle: about 10% less height relative to width.',
    p2: 'This matters for screen recordings and presentations: content captured on a 16:10 monitor displayed on a 16:9 TV or shared on YouTube gets slight letterboxing or cropping. For productivity, 16:10 shows about 11% more vertical content than 16:9 at the same width — which is why MacBooks and many laptops still use it. When converting, you\'re essentially trading a bit of vertical space for widescreen compatibility.',
    faq: [
      ['Is 16:10 better than 16:9?', 'For productivity, yes — the extra vertical space shows more content. For media consumption, 16:9 is the standard since most video is produced in it.'],
      ['What resolution is 16:10?', '1920×1200 and 2560×1600 are the most common — slightly taller than 1080p and 1440p equivalents.'],
      ['Why do laptops use 16:10?', 'The taller ratio fits more lines of text, code and spreadsheets — better for work. External monitors and TVs standardized on 16:9 for video.']
    ]
  },
  {
    slug: '5-4-to-16-9', from: '5:4', to: '16:9',
    p1: 'Converting 5:4 (1.25:1) to 16:9 (1.78:1) is a dramatic widening — 5:4 is the classic large-format photography ratio used by view cameras and some medium format digital cameras, prized for portrait and landscape work where the frame is closer to square. Moving to widescreen means adding significant horizontal space or cropping vertically.',
    p2: 'This conversion is common in fine-art photography and product photography: images shot on 5:4 cameras being prepared for widescreen display, gallery screens or video content. The options are padding (preserves the full composition with side bars), cropping top/bottom (fills 16:9 but loses ~30% of height), or using the 5:4 image as a centered element on a widescreen canvas.',
    faq: [
      ['What cameras use 5:4 aspect ratio?', 'Large format view cameras, some medium format digital backs (like certain Phase One and Hasselblad models), and some portrait-oriented phone modes.'],
      ['Why shoot in 5:4?', 'The ratio is close to square but not quite — it offers more compositional flexibility than 1:1 for portraits while still feeling balanced. Popular in fine-art photography.'],
      ['How do I convert 5:4 photos to 16:9?', 'Pad with borders (preserves everything), crop top/bottom (fills frame, loses height), or place the 5:4 image centered on a 16:9 canvas with background fill.']
    ]
  },
  {
    slug: '3-2-to-16-9', from: '3:2', to: '16:9',
    p1: 'Converting 3:2 (1.5:1) to 16:9 (1.78:1) is the most common photo-to-video adaptation — 3:2 is the native ratio of virtually every DSLR and mirrorless camera (full-frame sensors are 3:2), while 16:9 is the video standard. The conversion crops roughly 16% of the image height.',
    p2: 'This is why photographers shooting video on stills cameras face a constant choice: shoot 16:9 natively (gives full video frame but crops the sensor) or shoot 3:2 and crop in post (more compositional flexibility). For stills destined for widescreen display, the 3:2 frame is actually advantageous — it gives you more vertical room to crop different 16:9 windows for different platforms.',
    faq: [
      ['Why do cameras use 3:2?', 'Full-frame sensors (36×24mm) are physically 3:2 — it\'s the natural ratio of the sensor, so stills cameras shoot in it natively.'],
      ['How do I convert 3:2 photos to 16:9?', 'Crop the top and bottom (keeps width, loses ~16% height) — this is what most people do. Or pad with side bars to preserve the full image.'],
      ['Is 3:2 or 16:9 better for photography?', '3:2 gives more compositional flexibility and is the camera native. 16:9 is better if the photo is destined for video/TV display and you want to pre-compose for it.']
    ]
  },
  {
    slug: '2-3-to-9-16', from: '2:3', to: '9:16',
    p1: 'Converting 2:3 portrait (0.67:1) to 9:16 vertical (0.56:1) is a subtle tall-format adaptation — 2:3 is the classic portrait photography ratio (used in fine-art prints and some magazine formats), while 9:16 is the phone-screen vertical standard for Stories, Reels and TikTok. The conversion makes the frame slightly taller and narrower.',
    p2: 'Both ratios are portrait-oriented, so the conversion is gentler than landscape-to-portrait changes. A 2:3 image at 1080×1620 becomes roughly 912×1620 at 9:16 — you\'d crop the sides slightly or pad. This matters for photographers whose portrait work needs to fit vertical video platforms without looking cramped.',
    faq: [
      ['What is 2:3 aspect ratio used for?', 'Classic portrait photography — it\'s the traditional ratio for fine-art prints, some magazine layouts, and portrait-oriented compositions that feel balanced without being extreme.'],
      ['How is 2:3 different from 9:16?', '2:3 (0.67:1) is less extreme than 9:16 (0.56:1) — 9:16 is taller and narrower, designed specifically for full-screen phone viewing.'],
      ['Can I use 2:3 photos on Instagram Stories?', 'Yes — 9:16 is the native Story ratio, so 2:3 images get slight pillarboxing or need minor cropping of the sides to fill the frame.']
    ]
  }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

for (const p of PAIRS) {
  const url = `https://winarty.com/calculators/aspect-ratio-calculator/${p.slug}/`;
  const title = `Free ${p.from} to ${p.to} Aspect Ratio Converter | Winarty`;
  const desc = `Convert ${p.from} to ${p.to} aspect ratio — calculate new dimensions, see common resolutions and learn when to use each format. Free, instant.`;
  const h1 = `Convert ${p.from} to ${p.to} Aspect Ratio`;
  const subtitle = `Convert ${NAMES[p.from]} to ${NAMES[p.to]} — enter dimensions and get the new size instantly.`;
  const table = buildTable(p.from, p.to);
  const [fw, fh] = CANON[p.from];
  const faqJson = p.faq.map(([q, a]) => ({
    '@type': 'Question', name: q,
    acceptedAnswer: { '@type': 'Answer', text: a }
  }));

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
    "name": "Winarty ${p.from} to ${p.to} Aspect Ratio Converter",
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
    "mainEntity": ${JSON.stringify(faqJson)}
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "Calculators", "item": "https://winarty.com/calculators/" },
      { "@type": "ListItem", "position": 3, "name": "Aspect Ratio Calculator", "item": "https://winarty.com/calculators/aspect-ratio-calculator/" },
      { "@type": "ListItem", "position": 4, "name": "${p.from} to ${p.to}", "item": "${url}" }
    ]
  }
  </script>
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</head>
<body>

  <div class="page">

    <!-- ===== Header ===== -->
    <header class="site-header">
      <a class="brand" href="../../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${p.from} to ${p.to}</small>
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
        <a href="../index.html">Aspect Ratio Calculator</a>
        <span class="sep">/</span>
        <span class="current">${p.from} to ${p.to}</span>
      </nav>

      <h1 class="page-title">${h1}</h1>
      <p class="page-subtitle">${esc(subtitle)}</p>

      <!-- ===== Calculator ===== -->
      <section class="card tool-card" aria-label="${h1}">

        <div class="tz-grid">
          <div>
            <label class="result-label" for="orig-w">Original Width</label>
            <input id="orig-w" class="text-input" type="number" min="1" step="any" aria-label="Original width in pixels" />
          </div>
          <div>
            <label class="result-label" for="orig-h">Original Height</label>
            <input id="orig-h" class="text-input" type="number" min="1" step="any" aria-label="Original height in pixels" />
          </div>
          <div>
            <label class="result-label" for="target-ratio">Target Aspect Ratio</label>
            <select id="target-ratio" class="text-input" aria-label="Target aspect ratio"></select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="calc-btn" class="btn btn-primary" type="button">Calculate</button>
        </div>

        <div class="vr-output-grid" id="ar-output" hidden>
          <div class="vr-card">
            <div class="vr-card-label">Original Ratio</div>
            <div class="vr-card-value" id="out-orig-ratio">—</div>
            <div class="vr-card-sub" id="out-orig-dims">—</div>
          </div>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">New Dimensions</div>
            <div class="vr-card-value" id="out-new-dims">—</div>
            <div class="vr-card-sub">width kept, height adjusted</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Scale Factor</div>
            <div class="vr-card-value" id="out-scale">—</div>
            <div class="vr-card-sub">height change percentage</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Target Ratio</div>
            <div class="vr-card-value" id="out-target">—</div>
            <div class="vr-card-sub">selected aspect ratio</div>
          </div>
        </div>

        <p class="tool-status" id="status" role="status"></p>
      </section>

      <!-- ===== Static resolutions table ===== -->
      <section class="card market-card" aria-label="${p.from} vs ${p.to} common resolutions">
        <h2>${p.from} vs ${p.to} — common resolutions</h2>
        <p class="conv-table-note">Standard pixel dimensions used for each ratio across cameras, displays and platforms.</p>
${table}
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About ${p.from} to ${p.to} conversion">
        <h2>Converting ${p.from} to ${p.to}</h2>
        <p>${p.p1}</p>
        <p>${p.p2}</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${p.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>

      <!-- ===== AD BANNER BOTTOM ===== -->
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

  <!-- ===== Related tools ===== -->
    <nav class="related-tools" aria-label="Related tools and back to home">
    <p><a href="../../../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
      <li><a href="../index.html">Aspect Ratio Calculator</a></li>
      <li><a href="../../video-resolution-converter/index.html">Video Resolution Converter</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
      <li><a href="../../time-zone-converter/index.html">Time Zone Converter</a></li>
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
        <a href="../../../developer-tools/index.html">Developer Tools</a>
        <a href="../../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../../text-tools/index.html">Text Tools</a>
        <a href="../../index.html">Calculators</a>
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

  <script>window.AR_W = '${fw}'; window.AR_H = '${fh}'; window.AR_TARGET = '${p.to}';</script>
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
</html>
`;

  const dir = path.join(BASE, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', p.slug);
}
console.log('done:', PAIRS.length, 'pages');
