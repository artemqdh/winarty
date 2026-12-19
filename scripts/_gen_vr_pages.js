/* Generates the 10 programmatic video resolution pair pages for calculators/video-resolution-converter/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'video-resolution-converter');

const RES = {
  '8K':    { w: 7680, h: 4320, mp: 33.18, desc: 'true 8K UHD' },
  '4K':    { w: 3840, h: 2160, mp: 8.29,  desc: 'Ultra HD' },
  '1440p': { w: 2560, h: 1440, mp: 3.69,  desc: 'Quad HD' },
  '1080p': { w: 1920, h: 1080, mp: 2.07,  desc: 'Full HD' },
  '720p':  { w: 1280, h:  720, mp: 0.92,  desc: 'HD' },
  '480p':  { w:  854, h:  480, mp: 0.41,  desc: 'SD' },
  '360p':  { w:  640, h:  360, mp: 0.23,  desc: 'low-res' }
};

function fmtScale(n) {
  return `${parseFloat(n.toFixed(3))}×`;
}

function buildTable(from, to) {
  const f = RES[from], t = RES[to];
  const scale = t.w / f.w;
  return `        <table class="conv-table">
          <thead><tr><th>Metric</th><th>${from}</th><th>${to}</th></tr></thead>
          <tbody>
          <tr><td>Pixel dimensions</td><td>${f.w}×${f.h}</td><td>${t.w}×${t.h}</td></tr>
          <tr><td>Megapixels</td><td>${f.mp.toFixed(2)} MP</td><td>${t.mp.toFixed(2)} MP</td></tr>
          <tr><td>Pixel count ratio</td><td colspan="2">${(f.mp / t.mp).toFixed(2)}× more pixels in ${f.mp > t.mp ? from : to}</td></tr>
          <tr><td>Scale factor</td><td colspan="2">${fmtScale(scale)} (${scale < 1 ? 'downscale' : scale > 1 ? 'upscale' : 'identical'})</td></tr>
          <tr><td>Aspect ratio</td><td colspan="2">16:9 (standard widescreen)</td></tr>
          </tbody>
        </table>`;
}

const PAIRS = [
  {
    slug: '4k-to-1080p', from: '4K', to: '1080p',
    p1: 'Downscaling from 4K (3840×2160) to 1080p (1920×1080) is the single most common resolution conversion in video production — a clean 0.5× scale that throws away exactly 75% of the pixels. Since 4K contains four times the pixel data of 1080p, this downscale is lossy in theory but often visually lossless in practice: modern encoders like H.265 and AV1 can pack remarkable detail into 1080p frames.',
    p2: 'You\'d downscale 4K to 1080p when targeting platforms that cap at Full HD — most of YouTube\'s audience still watches at 1080p or lower, many smart TVs top out at 1080p, and file sizes drop by roughly 75%, making uploads faster and storage cheaper. The trick is downscaling with proper anti-aliasing rather than naive pixel-skipping, which preserves sharp edges instead of producing shimmer.',
    faq: [
      ['Is 1080p good enough for YouTube?', 'Yes — 1080p is still the most-watched resolution on YouTube. 4K only pays off if your audience watches on large 4K TVs or you need the extra detail for cropping and reframing.'],
      ['Does downscaling 4K to 1080p lose quality?', 'Technically it discards 75% of pixels, but with proper encoding the perceived quality loss is minimal — most viewers cannot tell a well-encoded 1080p downscale from native 1080p footage.'],
      ['What bitrate should I use for 1080p video?', 'For H.264, 8–12 Mbps is typical for high-quality 1080p; H.265 can match that at roughly half the bitrate. Upload platforms often re-encode anyway.']
    ]
  },
  {
    slug: '1080p-to-4k', from: '1080p', to: '4K',
    p1: 'Upscaling 1080p (1920×1080) to 4K (3840×2160) is a 2× scale — every source pixel becomes four pixels in the output. Unlike downscaling, upscaling cannot create detail that was never captured: the extra pixels are interpolated by algorithms guessing what the "true" high-resolution image should look like.',
    p2: 'Modern AI upscalers (Topaz Video AI, Real-ESRGAN, Adobe Premiere\'s enhancement) have made this dramatically better than the blurry bilinear scaling of old — they can reconstruct plausible detail, sharpen edges and even fix compression artifacts. But honest expectations matter: AI upscale improves perceived quality, it doesn\'t recover real resolution. For most content, native 4K capture beats upscaled 1080p every time.',
    faq: [
      ['Does upscaling 1080p to 4K improve quality?', 'It improves perceived sharpness and is useful for display on 4K screens, but it cannot add real detail — the output will never match native 4K footage.'],
      ['Is it worth upscaling old videos to 4K?', 'For archival or professional delivery, AI upscaling can be worthwhile. For casual sharing, the file size quadruples for marginal gains — most viewers won\'t notice.'],
      ['What is the best 1080p to 4K upscaler?', 'AI-based tools like Topaz Video AI produce the best results; free options include Video2X and Real-ESRGAN-based tools. Premiere Pro and DaVinci Resolve have built-in scaling options.']
    ]
  },
  {
    slug: '1080p-to-720p', from: '1080p', to: '720p',
    p1: 'Downscaling 1080p to 720p is a 0.667× scale — the output has exactly half the pixels of Full HD (0.92 MP vs 2.07 MP). It\'s the standard choice for bandwidth-constrained delivery: older smartphones, budget smart TVs, low-end streaming plans, and mobile data connections all handle 720p far more gracefully than 1080p.',
    p2: 'The quality trade-off is real but modest on small screens: on a phone held at arm\'s length, 720p and 1080p are nearly indistinguishable. The savings are substantial though — 720p files are roughly half the size of 1080p at the same codec, which matters for WhatsApp video, email attachments, and streaming over 4G. When in doubt, 720p is the pragmatic default for anything consumed on mobile.',
    faq: [
      ['Is 720p good enough for YouTube?', 'Yes — YouTube serves 720p by default on many connections and it looks great on phones and laptops under 24 inches. 1080p is worth it mainly for large screens.'],
      ['How much smaller is 720p than 1080p?', 'About half — 720p has 0.92 megapixels vs 1080p\'s 2.07, so files are roughly 50–55% smaller at equivalent quality settings.'],
      ['Will viewers notice 720p vs 1080p?', 'On phones and small screens, rarely. On a 27-inch monitor or 4K TV, the difference in sharpness is visible to anyone looking closely.']
    ]
  },
  {
    slug: '720p-to-1080p', from: '720p', to: '1080p',
    p1: 'Upscaling 720p (1280×720) to 1080p (1920×1080) is a 1.5× scale — modest by upscaling standards, which is why it works better than most. The algorithm has "only" 1.5 pixels to invent per source pixel, so results look noticeably cleaner than aggressive 2× or 4× upscales.',
    p2: 'This conversion matters most for legacy content: old YouTube videos shot in 720p, DVD-era footage, early webcam recordings and security camera video all benefit from being presented at modern 1080p. AI upscalers add genuine value here — sharpening edges and reconstructing detail that 720p compression destroyed. For archival projects, upscaling to 1080p is a sensible middle ground before committing to full 4K.',
    faq: [
      ['Is 720p to 1080p upscaling worth it?', 'Yes — 1.5× is a gentle upscale that AI tools handle well. It makes old 720p footage look respectable on modern 1080p displays.'],
      ['Can you upscale 720p without losing quality?', 'Upscaling always involves interpolation, but at 1.5× the quality loss is minimal — especially with AI upscalers that add plausible detail rather than just blurring.'],
      ['What bitrate for upscaled 1080p?', 'Match your source quality — don\'t waste bitrate on invented pixels. 5–8 Mbps H.264 is usually plenty for upscaled 720p content.']
    ]
  },
  {
    slug: '4k-to-720p', from: '4K', to: '720p',
    p1: 'Downscaling 4K to 720p is a dramatic 0.333× scale — the output has just 11% of the source\'s pixels (0.92 MP vs 8.29 MP). It\'s the most aggressive common downscale, used when bandwidth is extremely limited: old smartphones, basic cable boxes, video calls over poor connections, and heavily compressed social media uploads.',
    p2: 'Despite throwing away 89% of the pixel data, well-encoded 720p still looks acceptable because the resolution matches what small screens can display anyway. The real question is whether you need 720p at all — modern connections handle 1080p easily, so this conversion mainly matters for legacy devices, email attachments, or extreme bandwidth conservation. If file size is the goal, a better codec at 1080p often beats 720p at high bitrate.',
    faq: [
      ['When would I convert 4K to 720p?', 'Only for severely bandwidth-limited scenarios — old devices, poor connections, or platforms with strict size limits. Most modern uses are better served by 1080p.'],
      ['Is 720p too low quality for modern screens?', 'On phones, no — 720p looks fine. On anything larger, 1080p is noticeably sharper and barely larger.'],
      ['Does 4K to 720p downscaling look bad?', 'A properly downscaled 720p looks clean; the problem is the resolution itself, not the conversion artifacts. The picture is simply less detailed.']
    ]
  },
  {
    slug: '8k-to-4k', from: '8K', to: '4K',
    p1: 'Downscaling 8K (7680×4320, 33.18 MP) to 4K (3840×2160, 8.29 MP) is a clean 0.5× scale — the same relationship 4K has to 1080p, one tier up. True 8K content is still rare, but it\'s increasingly shot on flagship phones (Samsung Galaxy S-series, Xiaomi, Huawei) and high-end cinema cameras for future-proofing and heavy cropping.',
    p2: 'The main reason to convert 8K to 4K today is practicality: almost no consumer display or streaming service supports 8K yet, and 8K files are enormous (roughly 33 megapixels per frame). Downscaling to 4K preserves stunning detail while producing files that actually play on current hardware — and gives editors massive headroom for cropping, reframing and stabilization without losing quality.',
    faq: [
      ['Is 8K worth it in 2025?', 'For most people, no — 8K displays and content are still scarce, and files are huge. It makes sense for cinema production, future-proofing archives, or heavy cropping workflows.'],
      ['Can my computer play 8K video?', 'Playback is possible on high-end GPUs, but editing and encoding 8K requires serious hardware — most users should downscale to 4K for practical use.'],
      ['What is 8K resolution?', '7680×4320 pixels — four times the pixels of 4K (3840×2160) and sixteen times 1080p. It\'s true 8K UHD, sometimes called 4320p.']
    ]
  },
  {
    slug: '1440p-to-1080p', from: '1440p', to: '1080p',
    p1: 'Downscaling 1440p (2560×1440) to 1080p (1920×1080) is a 0.75× scale — a gentle reduction that removes about 44% of the pixels (3.69 MP → 2.07 MP). It\'s the most common conversion for gaming and productivity content: esports clips, tutorials, and screen recordings shot on 1440p monitors but destined for platforms or audiences on 1080p.',
    p2: 'The quality loss is minimal — 1440p contains nearly double 1080p\'s detail, so downscaling actually improves perceived sharpness through better anti-aliasing. The main benefit is file size: 1080p files are roughly 44% smaller, which matters for upload speeds, storage and streaming bandwidth. If your content was shot on a 1440p monitor, 1080p export is the standard delivery format.',
    faq: [
      ['Is 1440p better than 1080p for gaming?', 'Yes — 1440p offers sharper visuals and more screen real estate, but requires a more powerful GPU. 1080p remains the competitive gaming standard for high frame rates.'],
      ['Should I export gaming clips at 1440p or 1080p?', 'Export at 1080p for sharing — smaller files, universal compatibility, and viewers on 1080p screens see no difference. Keep 1440p masters for archival.'],
      ['What monitor size for 1440p?', '24–27 inches is the sweet spot — large enough to appreciate the extra detail over 1080p, small enough that pixel density stays high.']
    ]
  },
  {
    slug: '480p-to-1080p', from: '480p', to: '1080p',
    p1: 'Upscaling 480p (854×480) to 1080p (1920×1080) is a 2.25× scale — aggressive by any standard. 480p was the standard definition resolution for DVD, early YouTube and old mobile video, and its ~0.41 megapixels contain very little detail to work with. Even the best AI upscalers struggle to invent convincing 1080p detail from this little source.',
    p2: 'This conversion is common for archiving old content — family videos on VHS-digitized footage, early YouTube uploads, legacy training videos. The realistic outcome is a cleaner-looking 480p: AI upscalers can reduce compression artifacts, smooth edges and add sharpening, but the result will look "upscaled 480p," not like native 1080p footage. It\'s worth doing for preservation, not for making old video look modern.',
    faq: [
      ['Can 480p be upscaled to 1080p?', 'Technically yes, but results are limited — 480p contains too little detail for AI to reconstruct convincing 1080p. It improves perceived quality but won\'t look native.'],
      ['Is 480p still used?', 'Mostly for legacy content and extreme bandwidth constraints. Modern platforms minimum around 720p for acceptable quality.'],
      ['What is the best way to upscale old 480p videos?', 'AI tools like Topaz Video AI or free Real-ESRGAN options reduce artifacts and sharpen edges. For heavily degraded sources, accept that it will look like cleaned-up 480p, not true HD.']
    ]
  },
  {
    slug: '1080p-to-1440p', from: '1080p', to: '1440p',
    p1: 'Upscaling 1080p to 1440p is a 1.33× scale — one of the gentlest upscales in common use, which is why results look surprisingly good. Every source pixel becomes about 1.78 output pixels, giving AI upscalers and even good traditional interpolation enough room to produce sharp, clean results.',
    p2: 'This conversion matters for gaming and productivity workflows: capture footage on a 1080p game but display on a 1440p monitor, or deliver content to an audience that has moved to Quad HD displays. The upscale doesn\'t add real detail, but it fills the screen properly instead of leaving black bars or soft scaling artifacts. For competitive gamers, native 1440p capture is still better — but upscaled 1080p is a solid fallback.',
    faq: [
      ['Is 1440p worth it over 1080p?', 'For most users, yes — the sharper image is noticeable on 24–27 inch monitors and the GPU requirements are manageable. It\'s the sweet spot between 1080p and 4K.'],
      ['Does 1080p to 1440p upscaling look good?', 'Yes — 1.33× is gentle enough that even basic scaling looks clean, and AI upscalers produce excellent results at this ratio.'],
      ['What GPU do I need for 1440p gaming?', 'Mid-range GPUs handle 1440p at high settings — an RTX 4060/7700 XT class card or better for modern AAA titles at 60+ fps.']
    ]
  },
  {
    slug: '720p-to-480p', from: '720p', to: '480p',
    p1: 'Downscaling 720p to 480p is a 0.667× scale — the same ratio as 1080p→720p, one tier down. It reduces the frame from 0.92 MP to 0.41 MP, roughly a 55% pixel reduction. This conversion targets the most constrained delivery scenarios: vintage devices, extremely limited bandwidth, and platforms with strict file size caps.',
    p2: '480p is below the minimum most modern platforms recommend — YouTube technically supports it but it looks soft on any screen bigger than a phone. The main legitimate use is archival or compatibility: making video playable on old DVD players, early smartphones, or embedded systems. For anything contemporary, 720p is the practical floor.',
    faq: [
      ['Is 480p too low quality today?', 'For most uses, yes — it\'s below what modern platforms and screens expect. It\'s only appropriate for legacy devices or extreme bandwidth limits.'],
      ['When would I convert 720p to 480p?', 'Rarely — mainly for compatibility with old hardware, email attachments, or platforms with strict size limits.'],
      ['What does 480p look like on a modern screen?', 'Soft and blurry — fine on a small phone screen, noticeably poor on anything larger. 720p is the minimum for acceptable quality today.']
    ]
  }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

for (const p of PAIRS) {
  const url = `https://winarty.com/calculators/video-resolution-converter/${p.slug}/`;
  const title = `Free ${p.from} to ${p.to} Video Resolution Converter | Winarty`;
  const desc = `Convert ${p.from} video to ${p.to} — see exact dimensions, scale factor, megapixels and quality trade-offs. Free, instant, no sign-up.`;
  const h1 = `${p.from} to ${p.to} Video Converter`;
  const subtitle = `Compare ${p.from} (${RES[p.from].w}×${RES[p.from].h}) and ${p.to} (${RES[p.to].w}×${RES[p.to].h}) — dimensions, scale and megapixels.`;
  const table = buildTable(p.from, p.to);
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
    "name": "Winarty ${p.from} to ${p.to} Video Resolution Converter",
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
      { "@type": "ListItem", "position": 3, "name": "Video Resolution Converter", "item": "https://winarty.com/calculators/video-resolution-converter/" },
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
        <a href="../index.html">Video Resolution Converter</a>
        <span class="sep">/</span>
        <span class="current">${p.from} to ${p.to}</span>
      </nav>

      <h1 class="page-title">${h1}</h1>
      <p class="page-subtitle">${esc(subtitle)}</p>

      <!-- ===== Converter ===== -->
      <section class="card tool-card" aria-label="${h1}">

        <div class="tz-grid">
          <div>
            <label class="result-label" for="from-res">From Resolution</label>
            <select id="from-res" class="text-input" aria-label="From resolution"></select>
          </div>
          <div>
            <label class="result-label" for="to-res">To Resolution</label>
            <select id="to-res" class="text-input" aria-label="To resolution"></select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="calc-btn" class="btn btn-primary" type="button">Calculate Dimensions</button>
          <button id="swap-btn" class="btn btn-secondary" type="button">⇄ Swap Resolutions</button>
        </div>

        <div class="vr-output-grid" id="vr-output" hidden>
          <div class="vr-card">
            <div class="vr-card-label">From Dimensions</div>
            <div class="vr-card-value" id="out-from-dims">—</div>
            <div class="vr-card-sub" id="out-from-mp">— MP</div>
          </div>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Scale Factor</div>
            <div class="vr-card-value" id="out-scale">—</div>
            <div class="vr-card-sub">to-resolution ÷ from-resolution</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">To Dimensions</div>
            <div class="vr-card-value" id="out-to-dims">—</div>
            <div class="vr-card-sub" id="out-to-mp">— MP</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Aspect Ratio</div>
            <div class="vr-card-value" id="out-aspect">—</div>
            <div class="vr-card-sub">standard 16:9 frame</div>
          </div>
        </div>

        <p class="tool-status" id="status" role="status"></p>
      </section>

      <!-- ===== Static spec table ===== -->
      <section class="card market-card" aria-label="${p.from} vs ${p.to} specifications">
        <h2>${p.from} vs ${p.to} — technical comparison</h2>
${table}
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About ${p.from} to ${p.to} conversion">
        <h2>Why convert ${p.from} to ${p.to}?</h2>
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
      <li><a href="../index.html">Video Resolution Converter</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
      <li><a href="../../time-zone-converter/index.html">Time Zone Converter</a></li>
      <li><a href="../../fiat-currency-converter/index.html">Fiat Currency Converter</a></li>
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

  <script>window.VR_FROM = '${p.from}'; window.VR_TO = '${p.to}';</script>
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
