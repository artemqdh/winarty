// Phase 1: strengthen 10 core tool pages (unique intro, how-to, use cases, +2 FAQ, related links)
const fs = require('fs');
const path = require('path');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const pages = {
  'calculators/time-zone-converter/index.html': {
    intro: "This tool converts any date and time between two world time zones instantly, using your browser's built-in Intl API — the same IANA time zone database your operating system uses, so daylight saving rules are always correct. It's built for anyone who schedules across borders: remote workers booking calls with overseas teammates, travelers checking arrival times, or freelancers invoicing clients in other countries.",
    howto: [
      "Pick the date and time you want to convert using the date-time picker.",
      "Choose the 'From' time zone — the zone the time is currently expressed in.",
      "Choose the 'To' time zone — the zone you want the result in.",
      "Press Convert Time and read the result, including the date when the conversion crosses midnight.",
      "Use the Swap Zones button to flip the direction and check the reverse conversion."
    ],
    uses: [
      "Scheduling an international video call without guessing the offset.",
      "Planning a flight itinerary across multiple time zones.",
      "Syncing deadlines for a distributed team in three continents."
    ],
    faq: [
      ["Does this handle Daylight Saving Time automatically?", "Yes. Conversions are computed with real IANA time zone data through the browser's Intl API, so the tool automatically applies daylight saving rules for the specific date you pick — a July date and a January date can produce different offsets for the same zone pair."],
      ["Can I convert times in the past or future?", "Yes. The date-time picker accepts any date, so you can check historical offsets (useful for interpreting old logs or messages) or plan meetings years ahead. The result always reflects the daylight saving rules in effect on that exact date."]
    ],
    links: [
      ["../days-between-dates/index.html", "Days Between Dates Calculator"],
      ["../age-calculator/index.html", "Age Calculator"],
      ["../percentage-calculator/index.html", "Percentage Calculator"]
    ]
  },
  'calculators/number-to-words/index.html': {
    intro: "This converter writes any number in English words — integers, decimals, and currency amounts — instantly and privately in your browser. It's the tool you reach for when a figure has to appear in words: checks, invoices, legal filings, real estate paperwork, and contracts where a numeric typo could be expensive.",
    howto: [
      "Type or paste the number into the input field — integers, decimals, and negatives are all supported.",
      "Choose the output style if the tool offers one (digits only, currency, or ordinal).",
      "Read the spelled-out result and copy it with the copy button.",
      "For checks, enter the amount, then write the words on the check's written-amount line exactly as shown.",
      "For invoices, paste the words next to the numeric total so both representations match."
    ],
    uses: [
      "Filling in the written-amount line on a paper check.",
      "Writing totals in words on invoices and receipts.",
      "Completing tax forms, deeds, and contracts that require spelled-out amounts."
    ],
    faq: [
      ["How do I write cents in words?", "Enter the amount with two decimal places (for example 125.75) and the converter renders it as 'one hundred twenty-five dollars and seventy-five cents', or in plain numeric-words form if you prefer no currency label."],
      ["Does it support numbers above one million?", "Yes. The converter handles arbitrarily large integers — millions, billions, trillions, and beyond — grouping digits correctly into thousand, million, billion, and trillion places without losing precision."]
    ],
    links: [
      ["../spreadsheet-invoice-generator/index.html", "Spreadsheet Invoice Generator"],
      ["../percentage-calculator/index.html", "Percentage Calculator"],
      ["../fiat-currency-converter/index.html", "Fiat Currency Converter"]
    ]
  },
  'developer-tools/number-base-converter/index.html': {
    intro: "This converter translates values between binary, octal, decimal, hexadecimal, and ASCII text — and shows the full step-by-step conversion so you can verify the math yourself. It's aimed at developers and students debugging low-level code: reading memory addresses, decoding subnet masks, checking color codes, or following assembly-level logic.",
    howto: [
      "Enter the value in any of the five fields — binary, octal, decimal, hexadecimal, or ASCII text.",
      "The other fields update automatically, or press Convert to recompute all representations.",
      "Check the step-by-step breakdown below the result to see exactly how the conversion was performed.",
      "Use the copy button next to a field to grab the representation you need.",
      "Switch input fields to convert in the opposite direction — for example, paste a hex color and read its decimal channel values."
    ],
    uses: [
      "Decoding memory addresses and pointer values in hex during debugging.",
      "Converting subnet masks and IP octets between decimal and binary.",
      "Checking RGB color channel values expressed in hex or decimal."
    ],
    faq: [
      ["Can it convert negative numbers?", "For the positional bases (binary, octal, decimal, hexadecimal) the converter works on the numeric value, so negative decimals convert with a leading minus sign. ASCII text is a character encoding rather than a positional base, so it handles printable characters and digits rather than signed arithmetic."],
      ["Is 'ASCII text' a base?", "Strictly speaking, no — ASCII is a character encoding that maps characters to 7-bit numbers, which is why it appears alongside the positional bases here. Treat it as a convenience: type text to see its ASCII codes, or enter ASCII codes to recover the text."]
    ],
    links: [
      ["../base64-encoder/index.html", "Base64 Encoder"],
      ["../hash-generator/index.html", "Hash Generator"],
      ["../json-formatter/index.html", "JSON Formatter"]
    ]
  },
  'design-tools/exif-viewer/index.html': {
    intro: "EXIF is the metadata block embedded in every JPEG and most phone photos — it records camera settings, timestamps, and often precise GPS coordinates. This tool lets you inspect exactly what your image reveals, then strip that metadata before sharing, so you control what strangers can learn about where and when a photo was taken.",
    howto: [
      "Click the upload area or drag a JPEG/PNG image onto the page — the file is processed locally and never uploaded.",
      "Review the metadata panel: camera make and model, lens, exposure settings, date taken, and GPS coordinates if present.",
      "Check the privacy warnings for sensitive fields like GPS location.",
      "Press the strip/remove-metadata button to produce a clean copy of the image.",
      "Download the stripped image and share it knowing location data is gone."
    ],
    uses: [
      "Removing GPS coordinates before posting photos to social media or marketplaces.",
      "Auditing images received from clients or sources for hidden tracking data.",
      "Preparing real-estate or journalism photos where location metadata could leak a client's address."
    ],
    faq: [
      ["Does stripping EXIF change image quality?", "No. Removing metadata only deletes the information block alongside the image data — the pixels themselves are untouched, so the visual quality is identical before and after stripping."],
      ["Why do iPhone photos have GPS data?", "iPhones record GPS coordinates into each photo's EXIF block by default so apps like Photos can show where pictures were taken. Unless you disable location access for the Camera app in Settings, every shot carries precise coordinates."]
    ],
    links: [
      ["../image-to-ascii/index.html", "Image to ASCII Converter"],
      ["../photo-collage/index.html", "Photo Collage Maker"],
      ["../social-media-resizer/index.html", "Social Media Image Resizer"]
    ]
  },
  'design-tools/meme-generator/index.html': {
    intro: "The image macro — a picture with bold text above and below — became the internet's universal reaction format, and this tool recreates that classic look instantly in the browser. It renders the Impact font with white fill and black outline automatically, wraps long captions cleanly, and exports a shareable image with no watermark.",
    howto: [
      "Upload or drag the base image you want to meme-ify onto the canvas area.",
      "Type your top caption in the top text field.",
      "Type your bottom caption in the bottom text field — both support multi-line wrapping.",
      "Adjust font size or position if the tool offers those controls.",
      "Download or copy the finished meme image and post it anywhere."
    ],
    uses: [
      "Creating reaction images for group chats and social media replies.",
      "Making watermark-free captioned images for presentations or thumbnails.",
      "Generating quick visual punchlines for blog posts and forum threads."
    ],
    faq: [
      ["Why does meme text use Impact font?", "Impact became the meme standard because its extremely heavy, condensed letterforms stay readable at small sizes and over busy images. The white-fill/black-outline treatment — a holdover from early image macros — keeps text legible on almost any background."],
      ["Can I use custom fonts?", "The generator is built around the classic Impact look because that's what makes a macro read as a meme instantly. If you need a different typeface, a design tool or CSS text styling gives you full font control, though the result will look less like a traditional meme."]
    ],
    links: [
      ["../photo-collage/index.html", "Photo Collage Maker"],
      ["../image-to-ascii/index.html", "Image to ASCII Converter"],
      ["../social-media-resizer/index.html", "Social Media Image Resizer"]
    ]
  },
  'design-tools/color-format-converter/index.html': {
    intro: "Colors travel through design workflows in four main formats — HEX for the web, RGB for screens, HSL for human-friendly adjustment, and CMYK for print — and this converter keeps all of them in sync as you edit. It exists for the handoff moments where a brand color picked in one format has to be correct in another: CSS files, print proofs, design systems, and client deliverables.",
    howto: [
      "Enter a color in any format — HEX like #3B82F6, RGB like rgb(59,130,246), HSL, or CMYK percentages.",
      "The other three formats update instantly as you type or use the sliders.",
      "Copy the format you need with its copy button — HEX for CSS, RGB for design tools, CMYK for print vendors.",
      "Use the visual picker or sliders to fine-tune the color visually.",
      "Save the final values into your design tokens, stylesheet, or print specification."
    ],
    uses: [
      "Converting a brand HEX color into CMYK values for a print shop.",
      "Turning a designer's RGB spec into the HEX value a developer needs for CSS.",
      "Matching colors across a design system where different tools store different formats."
    ],
    faq: [
      ["Why is CMYK used for print and RGB for screens?", "Screens emit light — red, green, and blue subpixels combine additively to make colors, so RGB covers the full range a display can show. Print uses subtractive inks: cyan, magenta, yellow, and black absorb wavelengths from white paper, which is why CMYK is the standard for commercial printing."],
      ["Does HSL map linearly to perception?", "No — HSL is a convenient cylindrical representation for picking colors, not a perceptual model. Two colors with the same lightness can look very different in brightness, which is why designers often prefer OKLCH or LAB when perceptual uniformity matters."]
    ],
    links: [
      ["../color-picker-converter/index.html", "Color Picker & Converter"],
      ["../css-gradient-generator/index.html", "CSS Gradient Generator"],
      ["../favicon-generator/index.html", "Favicon Generator"]
    ]
  },
  'crypto-tools/crypto-tax-calculator/index.html': {
    intro: "In most jurisdictions crypto is treated as property, not currency — every sale, trade, or spend is a taxable event measured against your cost basis. This calculator estimates the capital gains tax on a disposal by taking purchase price, sale price, fees, and holding period into account, so you can see the rough liability before filing season.",
    howto: [
      "Enter the amount of crypto you bought and the price per unit at purchase (your cost basis).",
      "Enter the amount sold and the price per unit at sale, plus any trading fees on both sides.",
      "Select your holding period — short-term (under one year) or long-term (over one year) — since rates usually differ.",
      "Pick your tax bracket or jurisdiction preset if the tool offers one.",
      "Read the estimated gain or loss and the tax owed, then record the figures for your tax software."
    ],
    uses: [
      "Estimating tax owed before selling a large position near year-end.",
      "Checking whether harvesting losses on one coin can offset gains on another.",
      "Recording per-trade figures to hand to a crypto tax tool or accountant."
    ],
    faq: [
      ["Do I pay tax on unrealized gains?", "Generally no — tax is triggered when you dispose of crypto by selling, trading, or spending it. An unrealized gain on coins you still hold is not taxable in most jurisdictions, though it becomes taxable the moment you sell."],
      ["How do I track cost basis across multiple purchases?", "Each purchase lot has its own cost basis. Most tax frameworks let you choose an accounting method — FIFO, LIFO, or specific identification — and crypto tax software can apply it automatically across dozens or hundreds of transactions."]
    ],
    links: [
      ["../crypto-profit-calculator/index.html", "Crypto Profit Calculator"],
      ["../crypto-dca-calculator/index.html", "Crypto DCA Calculator"],
      ["../crypto-converter/index.html", "Crypto Converter"]
    ]
  },
  'design-tools/css-gradient-generator/index.html': {
    intro: "CSS gradients let you blend two or more colors smoothly across an element — from simple linear fades to complex radial and multi-stop designs — without a single image file. This visual builder generates the exact production-ready CSS for modern syntax, so designers can prototype a hero background or button shine and hand developers copy-paste code.",
    howto: [
      "Choose linear or radial as the gradient type.",
      "Add color stops — pick colors and drag their positions along the gradient line.",
      "Adjust the angle for linear gradients or the size/position for radial ones.",
      "Preview the gradient live on the sample element.",
      "Copy the generated CSS — including vendor-friendly fallbacks — into your stylesheet."
    ],
    uses: [
      "Designing hero-section and card-header backgrounds without image assets.",
      "Creating subtle button highlights and hover states with color transitions.",
      "Prototyping glassmorphism and overlay effects that fade into transparency."
    ],
    faq: [
      ["Can I use gradients in dark mode?", "Yes — because gradients are just CSS, they respond to media queries and CSS variables like any other property. You can define different gradient stops for light and dark themes, or drive them from custom properties so one gradient adapts automatically."],
      ["Do CSS gradients work in all browsers?", "Modern gradient syntax (the space-separated color-stop form) works in all current browsers. Very old browsers may need the legacy comma-separated syntax or a solid-color fallback — the generator can emit a fallback declaration if you need maximum compatibility."]
    ],
    links: [
      ["../color-format-converter/index.html", "Color Format Converter"],
      ["../css-clip-path/index.html", "CSS Clip-Path Generator"],
      ["../css-mask-generator/index.html", "CSS Mask Generator"]
    ]
  },
  'developer-tools/serp-og-tester/index.html': {
    intro: "Your page's title, meta description, and Open Graph image decide whether someone clicks your link on Google or in a social feed — before they ever reach your site. This tester renders those previews exactly as they appear in search results and social cards, so you can fix weak titles and missing OG images before publishing instead of after.",
    howto: [
      "Paste your page URL or enter your title, meta description, and OG image URL manually.",
      "Check the Google SERP preview for how your title and snippet will be truncated.",
      "Check the social card previews (Facebook, Twitter/X, LinkedIn-style) for image and text rendering.",
      "Note any warnings about missing or oversized images.",
      "Adjust your title, description, or OG tags and re-test until the preview looks right."
    ],
    uses: [
      "Writing meta descriptions that won't get cut off mid-sentence on mobile.",
      "Previewing how a blog post will look when shared on social media.",
      "A/B testing title variants to improve click-through rate before committing."
    ],
    faq: [
      ["What's the ideal title length for Google?", "Google typically displays about 50–60 characters (roughly 580 pixels) of a title before truncating with an ellipsis. Front-load your primary keyword and hook within the first 50 characters so the important part always survives."],
      ["Does Google rewrite titles?", "Yes — Google frequently rewrites titles it considers unhelpful, often pulling text from the page's H1, headings, or anchor text. You can't force your exact title to display, which is why your H1 and opening content should reinforce the same message."]
    ],
    links: [
      ["../url-encoder-decoder/index.html", "URL Encoder & Decoder"],
      ["../json-formatter/index.html", "JSON Formatter"],
      ["../base64-encoder/index.html", "Base64 Encoder"]
    ]
  },
  'text-tools/text-to-speech/index.html': {
    intro: "This tool reads any pasted text aloud using your browser's built-in Web Speech API — no audio files, no cloud calls, and no account required. Because synthesis happens locally on your device, it's private enough for drafts, confidential documents, and sensitive notes, and it's a handy accessibility and language-learning aid.",
    howto: [
      "Paste or type the text you want to hear into the input area.",
      "Pick a voice from the dropdown — options depend on your browser and operating system.",
      "Adjust the rate (speed) and pitch sliders to taste.",
      "Press Play and listen; use Pause/Stop to control playback.",
      "Copy the text elsewhere or edit it and press Play again to hear the new version."
    ],
    uses: [
      "Proofreading articles by ear — mistakes are easier to hear than see.",
      "Practicing pronunciation and listening comprehension for language learners.",
      "Turning long documents or web articles into audio for commutes."
    ],
    faq: [
      ["Do the voices work offline?", "It depends on your browser. Chrome on desktop downloads voices on demand and can cache them for offline use, while Safari and Firefox rely on voices provided by the operating system — so offline support varies by platform."],
      ["Which browsers support Web Speech API?", "The speechSynthesis API is supported in all major browsers — Chrome, Edge, Safari, and Firefox — though the available voices differ. Chrome and Edge offer the widest selection; Safari uses macOS/iOS system voices."]
    ],
    links: [
      ["../word-counter/index.html", "Word Counter"],
      ["../text-cleaner/index.html", "Text Cleaner"],
      ["../grammar-tester/index.html", "Grammar Tester"]
    ]
  }
};

function insertAfter(html, anchor, addition) {
  const i = html.indexOf(anchor);
  if (i < 0) throw new Error('anchor not found: ' + anchor.slice(0, 60));
  return html.slice(0, i + anchor.length) + addition + html.slice(i + anchor.length);
}

function insertBeforeFaqSection(html, block) {
  const anchor = '<section class="card market-card faq-card"';
  const i = html.indexOf(anchor);
  if (i < 0) throw new Error('faq-card section not found');
  return html.slice(0, i) + block + html.slice(i);
}

function insertFaqItems(html, block) {
  const fi = html.indexOf('faq-card');
  if (fi < 0) throw new Error('faq-card not found');
  const si = html.indexOf('</section>', fi);
  if (si < 0) throw new Error('faq close not found');
  return html.slice(0, si) + block + html.slice(si);
}

function addFaqJsonLd(html, faq) {
  const re = /("mainEntity": \[[^\]]*)\]/;
  const m = html.match(re);
  if (!m) throw new Error('mainEntity not found');
  const additions = faq.map(([q, a]) =>
    `,{"@type":"Question","name":${JSON.stringify(q)},"acceptedAnswer":{"@type":"Answer","text":${JSON.stringify(a)}}}`
  ).join('');
  return html.replace(re, '$1' + additions + ']');
}

for (const [file, d] of Object.entries(pages)) {
  const fp = path.join(__dirname, '..', file);
  let html = fs.readFileSync(fp, 'utf8');
  const orig = html.length;

  // 1. intro paragraph after subtitle
  const subMatch = html.match(/<p class="page-subtitle">[\s\S]*?<\/p>/);
  if (!subMatch) throw new Error('subtitle not found in ' + file);
  html = insertAfter(html, subMatch[0], `\n      <p class="page-subtitle">${d.intro}</p>`);

  // 2. how-to + use-cases + related links sections before FAQ
  const steps = d.howto.map((s, i) => `        <li>${i + 1}. ${s}</li>`).join('\n');
  const uses = d.uses.map(u => `        <li>${u}</li>`).join('\n');
  const links = d.links.map(([h, t]) => `          <a class="uc-link" href="${h}">${t}</a>`).join('\n');
  const sections = `
      <section class="card market-card" aria-label="How to use this tool">
        <h2>How to use this tool</h2>
        <ol>
${steps}
        </ol>
      </section>

      <section class="card market-card" aria-label="Common use cases">
        <h2>Common use cases</h2>
        <ul>
${uses}
        </ul>
      </section>

      <section class="card market-card" aria-label="Related tools">
        <h2>Related tools</h2>
        <div class="uc-links-grid">
${links}
        </div>
      </section>

`;
  html = insertBeforeFaqSection(html, sections);

  // 3. FAQ HTML additions before faq section close
  const faqHtml = d.faq.map(([q, a]) => `        <h3>${q}</h3>\n        <p>${a}</p>`).join('\n');
  html = insertFaqItems(html, faqHtml + '\n');

  // 4. FAQ JSON-LD additions
  html = addFaqJsonLd(html, d.faq);

  fs.writeFileSync(fp, html);
  console.log('OK', file, orig, '->', html.length);
}
console.log('done');
