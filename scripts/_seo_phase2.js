// Phase 2: strengthen 8 matrix variant pages (unique intro, example, why-it-matters, 2 sibling links)
const fs = require('fs');
const path = require('path');

const pages = {
  'developer-tools/css-unit-converter/px-to-rem/index.html': {
    intro: "This variant converts pixel values to rem — the relative unit that drives accessible, scalable typography in modern CSS. While px locks text to an absolute size, rem ties it to the root font size, so a 16px setting becomes 1rem and everything scales together when users adjust their browser defaults.",
    example: "A concrete case: a heading styled at 24px becomes 1.5rem, body copy at 16px becomes 1rem, and a small caption at 12px becomes 0.75rem. If a user sets their base font size to 20px for readability, every rem value grows proportionally — 1.5rem renders at 30px — while a px-based layout would stay frozen.",
    why: "Why this specific conversion matters: rem is the accessibility workhorse of CSS. Government and enterprise accessibility guidelines effectively require layouts to respect user font-size preferences, and rem is the simplest way to comply. Teams that convert px to rem during development avoid costly retrofits later — and the mental math is trivial once you memorize the core table (8px=0.5rem, 16px=1rem, 24px=1.5rem, 32px=2rem at the default 16px base).",
    links: [
      ["../rem-to-px/index.html", "REM to PX Converter"],
      ["../em-to-rem/index.html", "EM to REM Converter"]
    ]
  },
  'developer-tools/number-base-converter/decimal-to-binary/index.html': {
    intro: "This variant converts decimal numbers into binary — the base-2 representation that every computer ultimately stores and processes. Decimal 5 becomes 101, decimal 255 becomes 11111111, and each binary digit is one bit of information inside the machine's memory.",
    example: "A concrete case: the decimal value 192 becomes 11000000 in binary. Network engineers see this constantly — the subnet mask 255.255.255.0 is really four octets of binary 1s and 0s defining which bits of an IP address are network versus host.",
    why: "Why this specific conversion matters: binary is the literal language of memory. Every byte your program stores is eight binary digits, every pointer and register is a binary number, and assembly-level debugging means reading hex and binary constantly. Understanding decimal-to-binary also demystifies concepts like bitmasks, file permissions (chmod 755 = specific binary patterns), and why 256 is the magic number where an 8-bit value overflows.",
    links: [
      ["../binary-to-decimal/index.html", "Binary to Decimal Converter"],
      ["../decimal-to-hex/index.html", "Decimal to Hex Converter"]
    ]
  },
  'design-tools/color-format-converter/hex-to-rgb/index.html': {
    intro: "This variant converts HEX color codes into RGB values — the format browsers and displays actually use to render color. #FF0000 becomes rgb(255, 0, 0), and understanding that translation explains why your HEX codes look the way they do on screen.",
    example: "A concrete case: the brand blue #3B82F6 splits into three channels — 0x3B = 59 red, 0x82 = 130 green, 0xF6 = 246 blue — producing rgb(59, 130, 246). Designers working in print often need the reverse check: confirming that a HEX picked on screen will convert cleanly to CMYK ink values.",
    why: "Why this specific conversion matters: browsers store and composite colors internally as RGB triples — every pixel on your screen is literally three color channels of light. HEX is just a compact shorthand for those same three bytes, which is why the two formats are interchangeable. Knowing the mapping matters when you debug rendering issues, write canvas or WebGL code that manipulates pixels directly, or verify that a color picked in a design tool will survive the trip into CSS without rounding surprises.",
    links: [
      ["../rgb-to-hex/index.html", "RGB to HEX Converter"],
      ["../hex-to-hsl/index.html", "HEX to HSL Converter"]
    ]
  },
  'calculators/resistor-color-code/470-ohm-resistor-color-code/index.html': {
    intro: "A 470-ohm resistor carries four color bands — Yellow, Violet, Brown, and a tolerance band like Gold — encoding its resistance value without any printed numbers. This page shows the exact band sequence and explains where this specific value shows up in everyday electronics.",
    example: "A concrete case: yellow-violet-brown-gold decodes as 4-7-1 with a multiplier of 10, giving 470 ohms at 5% tolerance. In an LED circuit running on 5V, a 470Ω resistor limits current to roughly 10mA — a safe, standard choice for indicator LEDs and panel lights.",
    why: "Why this specific value matters: 470 ohms is one of the E24 series' most-used values in prototyping because it hits a sweet spot for LED current limiting on 5V and 9V supplies, pull-up resistors on slow digital lines, and biasing in simple transistor circuits. It's common enough that through-hole kits practically guarantee you have a strip of them, and the yellow-violet-brown pattern becomes recognizable with practice.",
    links: [
      ["../1k-resistor-color-code/index.html", "1k Resistor Color Code"],
      ["../4.7k-resistor-color-code/index.html", "4.7k Resistor Color Code"]
    ]
  },
  'calculators/roman-numeral-converter/100-in-roman-numerals/index.html': {
    intro: "One hundred in Roman numerals is simply C — a single letter descended from the Latin centum, meaning 'hundred.' This page explains the conversion and the history behind why C, of all letters, came to represent 100.",
    example: "A concrete case: the year 2026 in Roman numerals is MMXXVI, but strip away the thousands and thousands-place values and the hundreds digit is a plain C — as in 'Super Bowl C' or the 'C' section of a seating chart. Add fifty and you get CL; add ten and it's CX.",
    why: "Why this specific conversion matters: C = 100 is the hinge of the whole Roman system because Roman numerals are built around fives and tens — I, V, X, L, C, D, M — and C is the first 'hundred' letter. Centuries are literally named for it (century = hundred years), copyright dates sometimes appear as '© C' style notation in formal documents, and clock faces, book chapters, and monarch names (Charles I, Louis XIV) all lean on C-based values. Understanding C unlocks every larger number: M is just C with a thousand-fold multiplier in practice.",
    links: [
      ["../50-in-roman-numerals/index.html", "50 in Roman Numerals"],
      ["../1984-in-roman-numerals/index.html", "1984 in Roman Numerals"]
    ]
  },
  'calculators/ohms-law-calculator/24v-2a-watts/index.html': {
    intro: "A 24V, 2A circuit draws 48 watts — a common power level in industrial controls, LED strip installations, and CCTV camera systems. This calculator variant is pre-set for exactly that combination so you can see all four Ohm's Law relationships at once.",
    example: "A concrete case: a 24V DC power supply rated at 2A delivers 48W. If you're powering a 24V LED strip drawing 2A, that's 48W of heat-free illumination — roughly enough for 5–10 meters of standard-density strip, or a mid-size security camera plus infrared illuminators.",
    why: "Why this specific combination matters: 24V at 2A sits in the sweet spot of low-voltage DC systems — high enough to run motors, LED arrays, and sensors efficiently, low enough to be safe and use cheap wiring. It's the standard rail in automotive accessory circuits, 3D printer electronics, and most CCTV power supplies. Knowing that 24V × 2A = 48W instantly tells you the supply wattage you need to buy and whether your wiring gauge can carry it without voltage drop.",
    links: [
      ["../48v-500w-amps/index.html", "48V 500W Amps Calculator"],
      ["../12v-10w-resistance/index.html", "12V 10W Resistance Calculator"]
    ]
  },
  'calculators/clothing-size-converter/uk-to-us-men/index.html': {
    intro: "This variant converts UK men's clothing sizes to US sizes — a conversion that trips up shoppers constantly because British and American sizing don't align the way EU and US do. A UK 40 typically maps to a US 30 in chest terms, but the exact offset shifts depending on whether you're buying suits, casual shirts, or shoes-adjacent apparel.",
    example: "A concrete case: a UK men's medium shirt usually corresponds to a US large, and a UK 40 chest (in inches-based UK tailoring) maps to roughly a US 40 chest — but US retail brands often cut their 'medium' at a 40-inch chest while UK brands cut 'medium' smaller, which is why the same labeled size fits differently across the Atlantic.",
    why: "Why this specific conversion matters: US menswear runs roughly a size larger than UK sizing in suits and dress shirts — a UK 42 suit is often a US 42 in chest inches but the jacket 'size' label differs because UK uses a dual chest-waist system (e.g., '40R') while US uses S/M/L/XL or numeric suit sizes. For online shoppers, getting this wrong means returns: always convert using actual garment measurements in inches or centimeters rather than trusting the letter size alone.",
    links: [
      ["../uk-to-us-women/index.html", "UK to US Women's Sizes"],
      ["../us-to-uk-men/index.html", "US to UK Men's Sizes"]
    ]
  },
  'calculators/aspect-ratio-calculator/21-9-to-16-9/index.html': {
    intro: "This variant converts ultrawide 21:9 content to standard 16:9 — the format most screens, projectors, and video platforms actually display. Going from 21:9 to 16:9 means either cropping the sides or letterboxing with black bars, and this calculator shows you exactly what dimensions result.",
    example: "A concrete case: a 3440×1440 ultrawide frame (21:9) converted to 16:9 produces a 2560×1440 image — you lose about 25% of the width on each side if cropping, or gain black bars top and bottom if you scale to fit. For video, a 5120×2160 ultrawide timeline downscaled to 16:9 typically becomes 3840×2160 for a clean 4K deliverable.",
    why: "Why this specific conversion matters: 21:9 monitors are popular for productivity and immersive gaming, but nearly all distributed video — YouTube, Netflix, broadcast, client deliverables — is 16:9. Editors constantly face the choice: crop the ultrawide to fill 16:9 and lose the cinematic edges, or letterbox and keep everything with bars. The calculator gives you the exact target dimensions so you can set sequence settings correctly the first time instead of discovering black bars or cropped heads in the final export.",
    links: [
      ["../16-9-to-21-9/index.html", "16:9 to 21:9 Converter"],
      ["../16-9-to-4-3/index.html", "16:9 to 4:3 Converter"]
    ]
  }
};

function insertAfter(html, anchor, addition) {
  const i = html.indexOf(anchor);
  if (i < 0) throw new Error('anchor not found: ' + anchor.slice(0, 60));
  return html.slice(0, i + anchor.length) + addition + html.slice(i + anchor.length);
}

for (const [file, d] of Object.entries(pages)) {
  const fp = path.join(__dirname, '..', file);
  let html = fs.readFileSync(fp, 'utf8');
  const orig = html.length;

  const subMatch = html.match(/<p class="page-subtitle">[\s\S]*?<\/p>/);
  if (!subMatch) throw new Error('subtitle not found in ' + file);
  html = insertAfter(html, subMatch[0], `\n      <p class="page-subtitle">${d.intro}</p>`);

  const links = d.links.map(([h, t]) => `          <a class="uc-link" href="${h}">${t}</a>`).join('\n');
  const block = `
      <section class="card market-card" aria-label="Why this conversion matters">
        <h2>A concrete example</h2>
        <p>${d.example}</p>
        <h2>Why this specific conversion matters</h2>
        <p>${d.why}</p>
        <h2>Related conversions</h2>
        <div class="uc-links-grid">
${links}
        </div>
      </section>

`;
  const anchor = '<section class="card market-card faq-card"';
  const i = html.indexOf(anchor);
  if (i < 0) throw new Error('faq-card not found in ' + file);
  html = html.slice(0, i) + block + html.slice(i);

  fs.writeFileSync(fp, html);
  console.log('OK', file, orig, '->', html.length);
}
console.log('done');
