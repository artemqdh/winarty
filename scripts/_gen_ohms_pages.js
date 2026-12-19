/* Generates the 10 programmatic Ohm's Law scenario pages for calculators/ohms-law-calculator/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'ohms-law-calculator');

/* Each scenario: slug, h1 title, given values (V/I/R/P), preset which two are filled,
   step lines for the static table, SEO paragraphs, FAQs */
const SCEN = [
  {
    slug: '12v-1a-resistance', size: '12V 1A', title: '12V 1A to Resistance Calculator',
    given: { V: 12, I: 1 },
    steps: [
      ['Resistance (R)', 'V / I', '12V / 1A = 12 Ω'],
      ['Power (P)', 'V × I', '12V × 1A = 12W']
    ],
    p1: 'A 12-volt circuit drawing 1 amp is one of the most common DC scenarios — car accessories, LED strips, small motors and USB-powered devices all live in this range. With voltage and current known, Ohm\'s Law gives resistance directly: R = V/I = 12/1 = 12 ohms, and power is simply P = V×I = 12 watts.',
    p2: 'Knowing both values matters in practice: a 12Ω load on a 12V supply draws exactly 1A, which tells you whether your wiring, fuse and power supply are adequately sized. If you need to limit current through a component — say an LED or a relay coil — the missing value you usually want is the series resistor, and this calculator gives it instantly.',
    faqs: [
      ['What resistance does a 12V 1A circuit need?', '12 ohms. R = V/I = 12V / 1A = 12Ω. That\'s the total load resistance required for the circuit to draw exactly 1 amp at 12 volts.'],
      ['How much power does a 12V 1A circuit use?', '12 watts. P = V × I = 12V × 1A = 12W. At 12V this is a modest load — easily handled by a standard 12V PSU or car battery with appropriate wiring.'],
      ['What size wire do I need for 12V 1A?', 'For 1 amp over short runs, 18–20 AWG wire is typically sufficient. Voltage drop matters more at higher currents — keep runs short or step up to 16 AWG for runs over a few feet.']
    ]
  },
  {
    slug: '5v-led-resistor', size: '5V LED Resistor', title: '5V LED Resistor Calculator - Ohm\'s Law',
    given: { V: 5, I: 0.02 },
    steps: [
      ['Current (I)', 'Typical LED forward current', '20 mA = 0.02A'],
      ['Resistance (R)', 'V / I', '5V / 0.02A = 250 Ω'],
      ['Power (P)', 'V × I', '5V × 0.02A = 0.1W']
    ],
    p1: 'Every LED needs a current-limiting resistor — without one it draws uncontrolled current and burns out in seconds. A standard 5mm LED typically runs at 20mA (0.02A). Using Ohm\'s Law on the supply voltage gives the required series resistance: R = V/I. At 5V that\'s 250 ohms — though in practice you subtract the LED\'s forward voltage drop (~2V for red, ~3.2V for blue/white) first.',
    p2: 'This calculator handles the raw Ohm\'s Law part instantly: enter 5V and 0.02A to see 250Ω and 0.1W. For real LED circuits, the resistor value should be (Vsupply − Vf_LED) / If — so a blue LED at 3.2V forward voltage on 5V actually needs (5−3.2)/0.02 = 90Ω, a standard E24 value. The power rating matters too: the resistor dissipates I²R ≈ 36mW, so even a 1/8W resistor is plenty.',
    faqs: [
      ['What resistor do I need for an LED on 5V?', 'Depends on the LED\'s forward voltage. For a typical red LED (Vf ≈ 2V) at 20mA: (5−2)/0.02 = 150Ω. For blue/white (Vf ≈ 3.2V): (5−3.2)/0.02 ≈ 90Ω. Use the closest standard value.'],
      ['Why can\'t I connect an LED directly to 5V?', 'An LED has almost no internal resistance once conducting — connecting it straight to a voltage source lets current spike far beyond its 20mA rating, destroying it almost instantly. The series resistor limits current to a safe level.'],
      ['How much power does the LED resistor dissipate?', 'P = I²R. For a 150Ω resistor at 20mA: 0.02² × 150 = 0.06W — just 60 milliwatts. A standard 1/4W resistor is more than adequate; even 1/8W works for most LED applications.']
    ]
  },
  {
    slug: '120v-60w-amps', size: '120V 60W', title: '120V 60W to Amps Calculator - Ohm\'s Law',
    given: { V: 120, P: 60 },
    steps: [
      ['Current (I)', 'P / V', '60W / 120V = 0.5A'],
      ['Resistance (R)', 'V² / P', '120² / 60 = 240 Ω']
    ],
    p1: 'Household appliances are rated in watts but circuits are protected in amps — converting between them is essential for safe wiring. A 60-watt load on a standard 120V mains supply draws just 0.5 amps: I = P/V = 60/120 = 0.5A. The equivalent resistance is R = V²/P = 240 ohms.',
    p2: 'This matters when checking whether a circuit can handle a device. A typical 15A household breaker supports about 1800W at 120V — so a single 60W lamp is trivial, but ten of them plus a fan and TV start to matter. The calculator instantly resolves any V/P pair into current and resistance, which is exactly what you need when auditing circuit loads or sizing extension cords.',
    faqs: [
      ['How many amps does a 60W bulb use at 120V?', '0.5 amps. I = P/V = 60W / 120V = 0.5A — about one-thirtieth of a standard 15A circuit\'s capacity.'],
      ['What resistance does a 60W 120V load have?', '240 ohms. R = V²/P = 14,400 / 60 = 240Ω. This is the equivalent DC resistance the load presents to the supply.'],
      ['Can I run a 60W device on a 15A circuit?', 'Easily. 60W at 120V draws only 0.5A — you could run dozens on one 15A circuit before approaching the breaker limit (15A × 120V = 1800W max).']
    ]
  },
  {
    slug: '12v-10w-resistance', size: '12V 10W', title: '12V 10W to Resistance Calculator - Ohm\'s Law',
    given: { V: 12, P: 10 },
    steps: [
      ['Current (I)', 'P / V', '10W / 12V = 0.833A'],
      ['Resistance (R)', 'V² / P', '144 / 10 = 14.4 Ω']
    ],
    p1: 'A 10-watt load on a 12-volt system — a car headlight bulb, a small heater, a USB-C PD device — pulls 0.83 amps and presents about 14.4 ohms of effective resistance. These numbers determine whether your wiring, fuse and battery can handle it.',
    p2: 'For automotive and DIY 12V projects this conversion is daily bread: knowing the current draw (P/V) tells you fuse size, and knowing resistance (V²/P) helps when adding series elements or diagnosing why a circuit is underperforming. The calculator resolves both missing values instantly from just voltage and power.',
    faqs: [
      ['How many amps does a 10W 12V device draw?', 'About 0.83 amps. I = P/V = 10/12 = 0.833A. Round up to a 1A fuse for automotive use.'],
      ['What resistance does a 10W 12V load have?', '14.4 ohms. R = V²/P = 144/10 = 14.4Ω — the equivalent resistance the load presents.'],
      ['Is a 10W 12V load safe for a car battery?', 'Yes — it draws under 1A, trivial for a car battery or alternator. Just ensure the wire gauge and fuse match the current draw.']
    ]
  },
  {
    slug: '24v-2a-watts', size: '24V 2A', title: '24V 2A to Watts Calculator - Ohm\'s Law',
    given: { V: 24, I: 2 },
    steps: [
      ['Power (P)', 'V × I', '24V × 2A = 48W'],
      ['Resistance (R)', 'V / I', '24V / 2A = 12 Ω']
    ],
    p1: '24 volts at 2 amps is a classic industrial/automotive power level — think 24V truck systems, CNC controllers, or LED drivers. The power drawn is P = V×I = 48 watts, with an equivalent resistance of 12 ohms.',
    p2: 'Power calculation is the key number when sizing a supply: you need a 24V source rated for at least 48W (2A) with headroom. The resistance figure matters if you\'re adding current limiting or diagnosing the load — a 12Ω load on 24V will draw exactly 2A. Enter any two values on the calculator to resolve the rest instantly.',
    faqs: [
      ['How many watts is 24V 2A?', '48 watts. P = V × I = 24 × 2 = 48W. Size your power supply for at least this, ideally with 20–30% headroom.'],
      ['What resistance does a 24V 2A load have?', '12 ohms. R = V/I = 24/2 = 12Ω.'],
      ['What power supply do I need for 24V 2A?', 'A 24V supply rated for at least 2A (48W). For reliability choose 2.5A+ (60W) to handle inrush and efficiency losses.']
    ]
  },
  {
    slug: '9v-100ma-resistance', size: '9V 100mA', title: '9V 100mA to Resistance Calculator - Ohm\'s Law',
    given: { V: 9, I: 0.1 },
    steps: [
      ['Current (I)', '100 mA = 0.1A', 'Convert milliAmps to Amps'],
      ['Resistance (R)', 'V / I', '9V / 0.1A = 90 Ω'],
      ['Power (P)', 'V × I', '9V × 0.1A = 0.9W']
    ],
    p1: 'A 9-volt circuit drawing 100 milliamps (0.1A) is typical of low-power electronics — sensor modules, op-amp circuits, small relays. The required resistance is R = V/I = 9/0.1 = 90 ohms, and power is just 0.9 watts.',
    p2: 'Milliamp-scale calculations are where unit errors creep in most — forgetting to convert mA to A gives answers 1000× off. This calculator takes amps directly, so 0.1 represents 100mA. The 90Ω equivalent resistance and sub-watt power tell you this is a gentle load: standard breadboard wiring and a 9V battery handle it easily for hundreds of hours.',
    faqs: [
      ['What resistance for 9V at 100mA?', '90 ohms. R = V/I = 9V / 0.1A = 90Ω. Always convert mA to A first — 100mA = 0.1A.'],
      ['How much power does 9V 100mA use?', '0.9 watts. P = V × I = 9 × 0.1 = 0.9W — a very light load.'],
      ['Is 9V 100mA safe for a 9V battery?', 'Yes, comfortably. A standard alkaline 9V battery (~500mAh) would last roughly 5 hours at 100mA continuous draw.']
    ]
  },
  {
    slug: '240v-10a-watts', size: '240V 10A', title: '240V 10A to Watts Calculator - Ohm\'s Law',
    given: { V: 240, I: 10 },
    steps: [
      ['Power (P)', 'V × I', '240V × 10A = 2400W'],
      ['Resistance (R)', 'V / I', '240V / 10A = 24 Ω']
    ],
    p1: '240 volts at 10 amps is heavy-duty mains territory — European ring circuits, workshop equipment, kilns, compressors. The power is P = V×I = 2400 watts (2.4kW), drawing the equivalent of a small heater. Resistance works out to 24 ohms.',
    p2: 'At this level circuit protection is critical: 2400W on a 240V supply needs a breaker rated for at least 10A, typically a 16A or 20A breaker in European installations. The resistance figure (24Ω) is mostly theoretical for mains loads, but the power number is what matters for fuse sizing, cable selection and energy cost calculations — 2.4kW running for an hour costs real money.',
    faqs: [
      ['How many watts is 240V 10A?', '2400 watts (2.4kW). P = V × I = 240 × 10 = 2400W.'],
      ['What breaker do I need for 240V 10A?', 'At minimum a 10A breaker, but standard practice uses 16A or 20A breakers for 240V ring/ radial circuits in EU installations.'],
      ['What does 240V 10A cost to run?', '2.4kW per hour of use. At €0.30/kWh that\'s about €0.72 per hour — roughly €17/day if run continuously.']
    ]
  },
  {
    slug: '3.3v-20ma-resistance', size: '3.3V 20mA', title: '3.3V 20mA to Resistance Calculator - Ohm\'s Law',
    given: { V: 3.3, I: 0.02 },
    steps: [
      ['Resistance (R)', 'V / I', '3.3V / 0.02A = 165 Ω'],
      ['Power (P)', 'V × I', '3.3V × 0.02A = 0.066W']
    ],
    p1: '3.3 volts is the logic level of nearly every modern microcontroller — ESP32, STM32, Raspberry Pi GPIO. A 20mA load is right at the typical GPIO current limit. The required resistance is R = V/I = 3.3/0.02 = 165 ohms, with power of just 66 milliwatts.',
    p2: 'This calculation matters for two reasons: current limiting on GPIO outputs (many pins max out at 20mA — exceeding it damages the chip) and pull-up/pull-down resistor selection. Note the caveat: real LED circuits subtract forward voltage first, so (3.3 − Vf)/0.02 gives the actual series resistor. The calculator\'s raw 165Ω assumes the full 3.3V drops across the resistor.',
    faqs: [
      ['What resistor for 20mA on 3.3V?', '165 ohms if the full 3.3V drops across it (R = V/I). For an LED subtract Vf first: (3.3 − 2.0)/0.02 ≈ 65Ω for a red LED.'],
      ['Is 20mA safe for a microcontroller GPIO?', 'Usually yes — most GPIO pins are rated 20–25mA max. Exceeding it risks permanent damage; always check your specific chip\'s datasheet.'],
      ['How much power does a 3.3V 20mA circuit use?', '0.066 watts (66mW). Negligible — a coin cell or USB supply handles this easily.']
    ]
  },
  {
    slug: '48v-500w-amps', size: '48V 500W', title: '48V 500W to Amps Calculator - Ohm\'s Law',
    given: { V: 48, P: 500 },
    steps: [
      ['Current (I)', 'P / V', '500W / 48V = 10.417A'],
      ['Resistance (R)', 'V² / P', '2304 / 500 = 4.608 Ω']
    ],
    p1: '48 volts is the standard for telecom, PoE+ infrastructure, golf carts and e-bike systems. A 500-watt load at 48V draws 10.42 amps — substantial but manageable. The equivalent resistance is just 4.6 ohms, which is why voltage drop over long cable runs becomes the real engineering concern.',
    p2: 'The 10.4A current figure drives every downstream decision: wire gauge (10AWG minimum for short runs), connector rating, fuse size (typically 15A), and whether your 48V supply is adequately rated. Power supplies in this class are usually specified in watts — 500W at 48V means you need roughly a 550–600W supply for comfortable headroom after conversion losses.',
    faqs: [
      ['How many amps is 500W at 48V?', '10.42 amps. I = P/V = 500/48 = 10.417A. Plan wiring and fusing for at least 12–15A.'],
      ['What resistance does a 500W 48V load have?', '4.6 ohms. R = V²/P = 2304/500 = 4.608Ω.'],
      ['What size wire for 48V 10A?', 'For runs under ~2m, 10–12 AWG works. Longer runs need 8AWG or thicker to keep voltage drop under 3–5%. PoE/ telecom standards have specific category requirements.']
    ]
  },
  {
    slug: '1.5v-300ma-resistance', size: '1.5V 300mA', title: '1.5V 300mA to Resistance Calculator - Ohm\'s Law',
    given: { V: 1.5, I: 0.3 },
    steps: [
      ['Resistance (R)', 'V / I', '1.5V / 0.3A = 5 Ω'],
      ['Power (P)', 'V × I', '1.5V × 0.3A = 0.45W']
    ],
    p1: 'A single 1.5V cell (AA, AAA, coin cell) supplying 300mA is standard for small electronics — remote controls, toys, LED throwies. The equivalent resistance is just 5 ohms, and power is 0.45 watts. These tiny numbers explain why battery internal resistance matters so much at this scale.',
    p2: 'At 1.5V the margin for error is small: a CR2032 coin cell can\'t sustain 300mA (its limit is ~10–20mA), while an alkaline AA handles it for a few hours. The 5Ω load resistance means even small amounts of contact resistance or wire resistance noticeably reduce delivered voltage — which is why good connections matter in low-voltage battery circuits.',
    faqs: [
      ['What resistance does 1.5V 300mA need?', '5 ohms. R = V/I = 1.5/0.3 = 5Ω — very low, meaning the battery\'s own internal resistance becomes significant.'],
      ['Can a coin cell supply 300mA?', 'No — coin cells like CR2032 max out around 10–20mA continuous. For 300mA you need an alkaline or lithium AA/AAA cell, or several coin cells in parallel.'],
      ['How long will an AA battery last at 300mA?', 'An alkaline AA (~2000–3000mAh) lasts roughly 7–10 hours at 300mA continuous draw; NiMH cells (~2000mAh) similar but with lower voltage sag.']
    ]
  }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const TOOL_MARKUP = `
        <div class="ohm-grid">
          <div>
            <label class="result-label" for="ohm-v">Voltage (V)</label>
            <input id="ohm-v" class="text-input" type="number" step="any" aria-label="Voltage in volts" />
          </div>
          <div>
            <label class="result-label" for="ohm-i">Current (A)</label>
            <input id="ohm-i" class="text-input" type="number" step="any" aria-label="Current in amps" />
          </div>
          <div>
            <label class="result-label" for="ohm-r">Resistance (Ω)</label>
            <input id="ohm-r" class="text-input" type="number" step="any" aria-label="Resistance in ohms" />
          </div>
          <div>
            <label class="result-label" for="ohm-p">Power (W)</label>
            <input id="ohm-p" class="text-input" type="number" step="any" aria-label="Power in watts" />
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="ohm-btn" class="btn btn-primary" type="button">Calculate</button>
          <button id="ohm-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <div class="vr-output-grid" id="ohm-results" hidden>
          <div class="vr-card">
            <div class="vr-card-label">Voltage</div>
            <div class="vr-card-value" id="ohm-out-v">—</div>
            <div class="vr-card-sub">volts (V)</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Current</div>
            <div class="vr-card-value" id="ohm-out-i">—</div>
            <div class="vr-card-sub">amps (A)</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Resistance</div>
            <div class="vr-card-value" id="ohm-out-r">—</div>
            <div class="vr-card-sub">ohms (Ω)</div>
          </div>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Power</div>
            <div class="vr-card-value" id="ohm-out-p">—</div>
            <div class="vr-card-sub">watts (W)</div>
          </div>
        </div>

        <p class="tool-status" id="ohm-status" role="status"></p>`;

const PAGE_CHROME = {
  head: (sc, url, title, desc) => `<!DOCTYPE html>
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
    "name": "Winarty ${sc.size} Ohm's Law Calculator",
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
    "mainEntity": ${JSON.stringify(sc.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })))}
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "Calculators", "item": "https://winarty.com/calculators/" },
      { "@type": "ListItem", "position": 3, "name": "Ohm's Law Calculator", "item": "https://winarty.com/calculators/ohms-law-calculator/" },
      { "@type": "ListItem", "position": 4, "name": "${sc.size}", "item": "${url}" }
    ]
  }
  </script>
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</head>
<body>`,

  header: (sc) => `
  <div class="page">
    <header class="site-header">
      <a class="brand" href="../../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${sc.size} Calculator</small>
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
        <a href="../index.html">Ohm's Law Calculator</a>
        <span class="sep">/</span>
        <span class="current">${sc.size}</span>
      </nav>`,

  tail: `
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
    <p><a href="../../../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
      <li><a href="../index.html">Ohm's Law Calculator</a></li>
      <li><a href="../../tire-size-calculator/index.html">Tire Size Calculator</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
      <li><a href="../../percentage-calculator/index.html">Percentage Calculator</a></li>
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
        <a href="../../index.html">Calculators</a>
        <a href="../../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../../text-tools/index.html">Text Tools</a>
        <a href="../../../developer-tools/index.html">Developer Tools</a>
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

  <script>window.OHM_V = null; window.OHM_I = null; window.OHM_R = null; window.OHM_P = null;</script>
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
</html>`
};

function presetScript(sc) {
  var parts = [];
  if (sc.given.V !== undefined) parts.push(`window.OHM_V = ${sc.given.V};`);
  if (sc.given.I !== undefined) parts.push(`window.OHM_I = ${sc.given.I};`);
  if (sc.given.R !== undefined) parts.push(`window.OHM_R = ${sc.given.R};`);
  if (sc.given.P !== undefined) parts.push(`window.OHM_P = ${sc.given.P};`);
  return parts.join(' ');
}

for (const sc of SCEN) {
  const url = `https://winarty.com/calculators/ohms-law-calculator/${sc.slug}/`;
  const desc = `${sc.size} Ohm's Law calculator: step-by-step math for voltage, current, resistance and power. Free, instant, private.`;
  const title = `${sc.title} | Winarty`;
  const scFull = { ...sc, faq: sc.faqs };

  /* Build static step table */
  const rows = sc.steps.map(([name, formula, result]) =>
    `          <tr><td>${esc(name)}</td><td><code>${esc(formula)}</code></td><td><strong>${esc(result)}</strong></td></tr>`
  ).join('\n');

  const html = PAGE_CHROME.head(scFull, url, title, desc)
    + PAGE_CHROME.header(scFull)
    + `
      <h1 class="page-title">${sc.title.replace(' Calculator', '')}</h1>
      <p class="page-subtitle">${esc(sc.size)} circuit — enter the two known values, get the rest.</p>

      <section class="card tool-card" aria-label="${esc(sc.title)}">
${TOOL_MARKUP}
      </section>

      <section class="card market-card" aria-label="Step-by-step calculation">
        <h2>Step-by-step calculation</h2>
        <table class="conv-table">
          <thead><tr><th>Quantity</th><th>Formula</th><th>Result</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table>
      </section>

      <section class="card market-card" aria-label="About this scenario">
        <h2>Understanding ${esc(sc.size)}</h2>
        <p>${esc(sc.p1)}</p>
        <p>${esc(sc.p2)}</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${sc.faqs.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>
`
    + PAGE_CHROME.tail.replace(
      'window.OHM_V = null; window.OHM_I = null; window.OHM_R = null; window.OHM_P = null;',
      presetScript(sc)
    );

  const dir = path.join(BASE, sc.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', sc.slug);
}
console.log('done:', SCEN.length, 'pages');
