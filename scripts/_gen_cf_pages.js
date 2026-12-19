/* Generates the 10 programmatic color-format pair pages for design-tools/color-format-converter/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'design-tools', 'color-format-converter');

/* ---- conversion helpers (mirror script.js) ---- */
function clamp255(v) { return Math.max(0, Math.min(255, Math.round(v))); }
function toHex2(n) { return clamp255(n).toString(16).padStart(2, '0').toUpperCase(); }
function rgbToHex(rgb) { return '#' + toHex2(rgb.r) + toHex2(rgb.g) + toHex2(rgb.b); }
function hexToRgb(h) {
  h = h.trim().replace(/^#/, '').toUpperCase();
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
function rgbToHsl(rgb) {
  var r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
  var max = Math.max(r, g, b), min = Math.min(r, g, b);
  var h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    var d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}
function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100;
  if (s === 0) { var v = Math.round(l * 255); return { r: v, g: v, b: v }; }
  var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  var p = 2 * l - q;
  function t(t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }
  return { r: Math.round(t(h + 1 / 3) * 255), g: Math.round(t(h) * 255), b: Math.round(t(h - 1 / 3) * 255) };
}
function rgbToCmyk(rgb) {
  var r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
  var k = 1 - Math.max(r, g, b);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round((1 - r - k) / (1 - k) * 100),
    m: Math.round((1 - g - k) / (1 - k) * 100),
    y: Math.round((1 - b - k) / (1 - k) * 100),
    k: Math.round(k * 100)
  };
}
function cmykToRgb(v) {
  var c = v[0] / 100, m = v[1] / 100, y = v[2] / 100, k = v[3] / 100;
  return { r: clamp255(255 * (1 - c) * (1 - k)), g: clamp255(255 * (1 - m) * (1 - k)), b: clamp255(255 * (1 - y) * (1 - k)) };
}

const FMT = {
  hex: (rgb) => rgbToHex(rgb),
  rgb: (rgb) => 'rgb(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ')',
  hsl: (rgb) => { var h = rgbToHsl(rgb); return 'hsl(' + h.h + ', ' + h.s + '%, ' + h.l + '%)'; },
  cmyk: (rgb) => { var c = rgbToCmyk(rgb); return 'cmyk(' + c.c + '%, ' + c.m + '%, ' + c.y + '%, ' + c.k + '%)'; }
};

/* ---- pair definitions ---- */
const PAIRS = [
  {
    slug: 'hex-to-rgb', from: 'HEX', to: 'RGB', preset: { CF_HEX: '#FF0000' },
    samples: ['#FF0000', '#00FF00', '#0000FF', '#FFFFFF', '#000000', '#FF5733', '#8A2BE2', '#FFD700'],
    p1: 'Converting HEX to RGB is the most common color translation on the web. Every HEX code is just RGB values written in base 16: #FF5733 splits into three byte pairs — FF = 255, 57 = 87, 33 = 51 — giving rgb(255, 87, 51). The conversion is pure digit substitution, which is why developers memorize the hex-to-decimal byte table.',
    p2: 'You need HEX-to-RGB constantly in CSS: hex colors are compact to write but rgb() values are needed for transparency (rgba), programmatic manipulation, and canvas drawing. Our converter shows all four formats live — edit the HEX field and watch the RGB numbers, HSL values and CMYK percentages update instantly.',
    faq: [
      ['How do I convert HEX to RGB?', 'Split the hex code into three byte pairs and convert each from hex to decimal. #FF5733 = FF(255), 57(87), 33(51) = rgb(255, 87, 51).'],
      ['What does #FF0000 mean in RGB?', 'Pure red — #FF0000 = rgb(255, 0, 0). Each hex pair controls one channel: red, green, blue.'],
      ['Can HEX have transparency?', 'Standard 6-digit HEX cannot, but 8-digit HEX (#RRGGBBAA) adds an alpha channel — use rgba() in CSS for the same effect.']
    ]
  },
  {
    slug: 'rgb-to-hex', from: 'RGB', to: 'HEX', preset: { CF_RGB: [255, 0, 0] },
    samples: ['rgb(255, 0, 0)', 'rgb(0, 255, 0)', 'rgb(0, 0, 255)', 'rgb(255, 255, 255)', 'rgb(0, 0, 0)', 'rgb(255, 87, 51)', 'rgb(138, 43, 226)', 'rgb(255, 215, 0)'],
    p1: 'Converting RGB to HEX is decimal-to-hexadecimal on each channel: 255 becomes FF, 87 becomes 57, 51 becomes 33, producing #FF5733. Each RGB value is a byte (0-255), and one byte is always exactly two hex digits — the math is guaranteed to produce six digits.',
    p2: 'RGB-to-HEX is essential when moving colors from design tools (which often output rgb()) into CSS, where hex shorthand keeps stylesheets readable. Both formats are identical in meaning — HEX is purely a more compact notation. The converter below converts instantly and also shows the HSL and CMYK equivalents.',
    faq: [
      ['How do I convert RGB to HEX?', 'Convert each channel (0-255) to two-digit hex and concatenate. rgb(255, 87, 51) → FF 57 33 → #FF5733.'],
      ['Is rgb(255,0,0) the same as #FF0000?', 'Yes — identical colors. HEX is just a compact notation for the same RGB values.'],
      ['Why do CSS colors use HEX?', 'It is shorter to type (#F00 vs rgb(255,0,0)), universally supported, and easy to copy from design tools.']
    ]
  },
  {
    slug: 'hex-to-hsl', from: 'HEX', to: 'HSL', preset: { CF_HEX: '#FF0000' },
    samples: ['#FF0000', '#00FF00', '#0000FF', '#FFFFFF', '#000000', '#FF5733', '#8A2BE2', '#FFD700'],
    p1: 'Converting HEX to HSL is a two-step journey: HEX → RGB → HSL. First expand the hex pairs into 0-255 RGB values, then apply the standard RGB-to-HSL algorithm — find max/min channels, compute lightness as their midpoint, saturation from the spread, and hue from which channel dominates. #FF0000 becomes hsl(0, 100%, 50%): pure red at full saturation and medium lightness.',
    p2: 'HSL is the designer\'s format — instead of thinking in light mixtures, you think in hue (the color family on a 360° wheel), saturation (vividness) and lightness (brightness). "Make it darker" means lowering L; "make it pastel" means lowering S. Converting HEX to HSL reveals this intuitive structure hidden inside every hex code.',
    faq: [
      ['How do I convert HEX to HSL?', 'Convert HEX to RGB first, then apply the RGB-to-HSL formula. #FF5733 → rgb(255,87,51) → hsl(11, 100%, 60%).'],
      ['What is HSL(0, 100%, 50%)?', 'Pure red — hue 0 is red on the color wheel, 100% saturation is fully vivid, 50% lightness is the pure color.'],
      ['Why use HSL instead of HEX?', 'HSL makes color relationships intuitive — adjusting lightness or saturation produces predictable variations, unlike hex where you must recompute all three channels.']
    ]
  },
  {
    slug: 'hsl-to-hex', from: 'HSL', to: 'HEX', preset: { CF_HSL: [120, 100, 25] },
    samples: ['hsl(0, 100%, 50%)', 'hsl(120, 100%, 25%)', 'hsl(240, 100%, 50%)', 'hsl(0, 0%, 100%)', 'hsl(0, 0%, 0%)', 'hsl(11, 100%, 60%)', 'hsl(270, 60%, 50%)', 'hsl(45, 100%, 50%)'],
    p1: 'Converting HSL to HEX runs the reverse pipeline: HSL → RGB → HEX. The HSL-to-RGB algorithm locates the hue on the color wheel, applies saturation as the distance from gray, and lightness as overall brightness — producing 0-255 channel values that are then written as hex pairs. hsl(0, 100%, 50%) yields #FF0000.',
    p2: 'Designers love HSL for building palettes — hsl(210, 70%, 50%) and hsl(210, 70%, 40%) are obviously related shades, which hex codes do not reveal. Once you pick the perfect HSL value, converting to HEX gives you the web-ready format. The converter does both directions instantly.',
    faq: [
      ['How do I convert HSL to HEX?', 'Convert HSL to RGB using the hue/saturation/lightness algorithm, then write each channel as hex. hsl(0,100%,50%) → rgb(255,0,0) → #FF0000.'],
      ['What HEX is hsl(120, 100%, 25%)?', '#008000 — classic "green" at quarter lightness.'],
      ['Is HSL better than HEX for design?', 'For exploring variations, yes — HSL makes shade/tint relationships obvious. For final CSS output, HEX or RGB is more compact.']
    ]
  },
  {
    slug: 'rgb-to-hsl', from: 'RGB', to: 'HSL', preset: { CF_RGB: [255, 0, 0] },
    samples: ['rgb(255, 0, 0)', 'rgb(0, 255, 0)', 'rgb(0, 0, 255)', 'rgb(255, 255, 255)', 'rgb(0, 0, 0)', 'rgb(255, 87, 51)', 'rgb(128, 128, 128)', 'rgb(255, 215, 0)'],
    p1: 'Converting RGB to HSL analyzes the channel relationships: lightness is the average of max and min channels, saturation measures how far the color sits from gray, and hue identifies which pure color it resembles. rgb(255, 0, 0) becomes hsl(0, 100%, 50%) — hue 0 is red, full saturation, mid lightness.',
    p2: 'This conversion matters when you receive colors as RGB (from APIs, canvas code, or design exports) and need to reason about them perceptually. "Is this color warm or cool?" is a hue question. "Is it muted or vivid?" is saturation. RGB-to-HSL exposes that structure — our tool shows it live as you type.',
    faq: [
      ['How do I convert RGB to HSL?', 'Find max/min of R,G,B; lightness = their average; saturation from the spread; hue from the dominant channel. rgb(255,0,0) → hsl(0,100%,50%).'],
      ['What is the HSL of white?', 'hsl(0, 0%, 100%) — hue is irrelevant at zero saturation, and lightness is maximum.'],
      ['Why convert RGB to HSL?', 'HSL maps to how humans describe color — hue family, vividness, brightness — making it easier to adjust palettes intentionally.']
    ]
  },
  {
    slug: 'hsl-to-rgb', from: 'HSL', to: 'RGB', preset: { CF_HSL: [240, 100, 50] },
    samples: ['hsl(0, 100%, 50%)', 'hsl(120, 100%, 50%)', 'hsl(240, 100%, 50%)', 'hsl(0, 0%, 100%)', 'hsl(0, 0%, 50%)', 'hsl(30, 100%, 50%)', 'hsl(180, 100%, 50%)', 'hsl(300, 100%, 25%)'],
    p1: 'Converting HSL to RGB uses the sector algorithm: hue (0-360) picks a position on the color wheel, saturation stretches the color away from gray, and lightness sets overall brightness. The algorithm computes two helper values (chroma endpoints) and blends the RGB channels accordingly. hsl(240, 100%, 50%) produces rgb(0, 0, 255) — pure blue.',
    p2: 'You will use HSL-to-RGB whenever CSS needs concrete channel values — modern CSS actually accepts hsl() directly, but JavaScript canvas APIs, SVG attributes and many design tools want rgb(). The converter handles the math and simultaneously gives you HEX, HSL and CMYK equivalents for free.',
    faq: [
      ['How do I convert HSL to RGB?', 'Use the standard algorithm: hue selects the color sector, saturation scales chroma, lightness sets brightness. hsl(240,100%,50%) → rgb(0,0,255).'],
      ['What RGB is hsl(0, 0%, 50%)?', 'rgb(128, 128, 128) — zero saturation means pure gray at medium lightness.'],
      ['Does CSS support HSL directly?', 'Yes — hsl() and hsla() are valid CSS color functions, so you often do not need to convert at all for styling.']
    ]
  },
  {
    slug: 'hex-to-cmyk', from: 'HEX', to: 'CMYK', preset: { CF_HEX: '#00FF00' },
    samples: ['#FF0000', '#00FF00', '#0000FF', '#FFFFFF', '#000000', '#FF5733', '#FFD700', '#8A2BE2'],
    p1: 'Converting HEX to CMYK crosses the screen-to-print divide: HEX → RGB → CMYK. The RGB-to-CMYK formula treats each channel as ink absorption — K (black) is 1 minus the brightest channel, then C, M and Y are the remaining ink needed. #00FF00 becomes approximately cmyk(100%, 0%, 100%, 0%) — pure process green.',
    p2: 'CMYK conversion matters for print design: a HEX green that looks electric on screen may print muddy because the CMYK gamut is narrower than RGB. Converting first lets you see the ink values a printer will actually attempt. Note that real-world CMYK involves ICC profiles and total-ink limits — this is the mathematical conversion, not a press simulation.',
    faq: [
      ['How do I convert HEX to CMYK?', 'Convert HEX to RGB, then apply the CMYK formula: K = 1 - max(R,G,B), then C/M/Y from remaining ink. #FF0000 → cmyk(0%, 100%, 100%, 0%).'],
      ['What is CMYK in printing?', 'Cyan, Magenta, Yellow and Black inks — the subtractive model printers use. K (black) improves shadow density and reduces ink usage.'],
      ['Why do screen colors look different in print?', 'RGB is additive light; CMYK is subtractive ink. The CMYK gamut is smaller, so saturated screen colors cannot be reproduced exactly.']
    ]
  },
  {
    slug: 'cmyk-to-hex', from: 'CMYK', to: 'HEX', preset: { CF_CMYK: [0, 100, 100, 0] },
    samples: ['cmyk(0%, 100%, 100%, 0%)', 'cmyk(100%, 0%, 100%, 0%)', 'cmyk(100%, 100%, 0%, 0%)', 'cmyk(0%, 0%, 0%, 0%)', 'cmyk(0%, 0%, 0%, 100%)', 'cmyk(0%, 0%, 100%, 0%)', 'cmyk(50%, 50%, 0%, 0%)', 'cmyk(0%, 66%, 80%, 0%)'],
    p1: 'Converting CMYK to HEX reverses the print pipeline: CMYK → RGB → HEX. Each ink percentage subtracts from its RGB channel — R = 255 × (1−C) × (1−K), and so on — then the resulting 0-255 values become hex pairs. cmyk(0%, 100%, 100%, 0%) yields #FF0000: zero cyan and black, full magenta and yellow ink mixing to red.',
    p2: 'You need CMYK-to-HEX when repurposing print designs for web — a logo built in InDesign with CMYK values must become screen-ready hex. Be aware of gamut shifts: colors that print beautifully may become oversaturated or clipped on screen because RGB can display colors CMYK cannot. The converter shows the mathematical result instantly.',
    faq: [
      ['How do I convert CMYK to HEX?', 'Convert each ink to its RGB channel: R = 255(1−C)(1−K), then write channels as hex. cmyk(0,100,100,0) → #FF0000.'],
      ['What HEX is cmyk(0%, 0%, 0%, 100%)?', '#000000 — full black ink produces pure black regardless of C, M, Y.'],
      ['Why does CMYK black need a K channel?', 'Mixing 100% cyan+magenta+yellow theoretically gives black but wastes ink and dries poorly — the dedicated K channel is cleaner and cheaper.']
    ]
  },
  {
    slug: 'rgb-to-cmyk', from: 'RGB', to: 'CMYK', preset: { CF_RGB: [0, 128, 0] },
    samples: ['rgb(255, 0, 0)', 'rgb(0, 255, 0)', 'rgb(0, 0, 255)', 'rgb(255, 255, 255)', 'rgb(0, 0, 0)', 'rgb(0, 128, 0)', 'rgb(255, 215, 0)', 'rgb(128, 0, 128)'],
    p1: 'Converting RGB to CMYK applies the subtractive formula: K = 1 − max(R,G,B), then each of C, M, Y equals (1 − channel − K) ÷ (1 − K). rgb(255, 0, 0) becomes cmyk(0%, 100%, 100%, 0%) — full magenta and yellow ink, no cyan, no black. White becomes all zeros; black becomes K=100%.',
    p2: 'This conversion is what happens inside your printer driver when you send an RGB image — the driver approximates CMYK values for the press. Designers use RGB-to-CMYK to preview how screen colors will print before committing ink. Expect shifts: neon RGB greens often map to muddy CMYK equivalents.',
    faq: [
      ['How do I convert RGB to CMYK?', 'K = 1 − max(R,G,B); then C = (1−R−K)/(1−K), same for M and Y — all as percentages. rgb(255,0,0) → cmyk(0%,100%,100%,0%).'],
      ['What CMYK is pure white?', 'cmyk(0%, 0%, 0%, 0%) — no ink at all, paper shows through.'],
      ['Is RGB-to-CMYK conversion lossy?', 'Mathematically it is a bijection within gamut, but real printing adds dot gain and ink limits, so expect slight shifts on press.']
    ]
  },
  {
    slug: 'cmyk-to-rgb', from: 'CMYK', to: 'RGB', preset: { CF_CMYK: [100, 0, 0, 0] },
    samples: ['cmyk(0%, 100%, 100%, 0%)', 'cmyk(100%, 0%, 100%, 0%)', 'cmyk(100%, 100%, 0%, 0%)', 'cmyk(0%, 0%, 0%, 0%)', 'cmyk(0%, 0%, 0%, 100%)', 'cmyk(100%, 0%, 0%, 0%)', 'cmyk(0%, 100%, 0%, 0%)', 'cmyk(0%, 0%, 100%, 0%)'],
    p1: 'Converting CMYK to RGB applies the additive inverse: each channel equals 255 × (1 − ink) × (1 − K). cmyk(0%, 100%, 100%, 0%) gives R = 255 × 1 × 1 = 255, G = 255 × 0 × 1 = 0, B = 255 × 0 × 1 = 0 → rgb(255, 0, 0). Full ink on a channel zeroes it out; K multiplies everything down.',
    p2: 'You need this when taking print artwork to screen — a CMYK swatch book color becomes an RGB value for your website or app. The conversion is straightforward math, but remember it produces the *theoretical* RGB equivalent, not necessarily what a specific printer achieved. For brand-critical colors, always request a physical proof.',
    faq: [
      ['How do I convert CMYK to RGB?', 'R = 255(1−C)(1−K), G = 255(1−M)(1−K), B = 255(1−Y)(1−K). cmyk(0,100,100,0) → rgb(255,0,0).'],
      ['What RGB is cmyk(0%, 0%, 0%, 100%)?', 'rgb(0, 0, 0) — the K channel multiplies all channels to zero.'],
      ['Is CMYK-to-RGB always accurate?', 'The math is exact, but converting CMYK back can produce colors that were out of the original RGB gamut — the round-trip is lossy for saturated colors.']
    ]
  }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const TOOL_MARKUP = `
        <div class="cf-preview" id="cf-preview" aria-label="Color preview">
          <span class="cf-preview-code" id="cf-preview-code">#FF0000</span>
        </div>

        <div class="cf-rows">
          <div class="cf-row">
            <span class="cf-row-label">HEX</span>
            <div class="cf-row-body">
              <input id="cf-hex" class="text-input cf-hex-input" type="text" value="#FF0000" spellcheck="false" autocomplete="off" aria-label="HEX color value" />
              <button id="cf-copy-hex" class="cf-copy" type="button">Copy</button>
            </div>
          </div>

          <div class="cf-row">
            <span class="cf-row-label">RGB</span>
            <div class="cf-row-body">
              <div class="cf-num-grid cols-3">
                <div><span class="mini-label">R</span><input id="cf-r" class="text-input" type="number" min="0" max="255" step="1" value="255" aria-label="Red value" /></div>
                <div><span class="mini-label">G</span><input id="cf-g" class="text-input" type="number" min="0" max="255" step="1" value="0" aria-label="Green value" /></div>
                <div><span class="mini-label">B</span><input id="cf-b" class="text-input" type="number" min="0" max="255" step="1" value="0" aria-label="Blue value" /></div>
              </div>
              <button id="cf-copy-rgb" class="cf-copy" type="button">Copy</button>
            </div>
          </div>

          <div class="cf-row">
            <span class="cf-row-label">HSL</span>
            <div class="cf-row-body">
              <div class="cf-num-grid cols-3">
                <div><span class="mini-label">H</span><input id="cf-h" class="text-input" type="number" min="0" max="360" step="1" value="0" aria-label="Hue value" /></div>
                <div><span class="mini-label">S</span><input id="cf-s" class="text-input" type="number" min="0" max="100" step="1" value="100" aria-label="Saturation value" /></div>
                <div><span class="mini-label">L</span><input id="cf-l" class="text-input" type="number" min="0" max="100" step="1" value="50" aria-label="Lightness value" /></div>
              </div>
              <button id="cf-copy-hsl" class="cf-copy" type="button">Copy</button>
            </div>
          </div>

          <div class="cf-row">
            <span class="cf-row-label">CMYK</span>
            <div class="cf-row-body">
              <div class="cf-num-grid cols-4">
                <div><span class="mini-label">C</span><input id="cf-c" class="text-input" type="number" min="0" max="100" step="1" value="0" aria-label="Cyan value" /></div>
                <div><span class="mini-label">M</span><input id="cf-m" class="text-input" type="number" min="0" max="100" step="1" value="100" aria-label="Magenta value" /></div>
                <div><span class="mini-label">Y</span><input id="cf-y" class="text-input" type="number" min="0" max="100" step="1" value="100" aria-label="Yellow value" /></div>
                <div><span class="mini-label">K</span><input id="cf-k" class="text-input" type="number" min="0" max="100" step="1" value="0" aria-label="Black value" /></div>
              </div>
              <button id="cf-copy-cmyk" class="cf-copy" type="button">Copy</button>
            </div>
          </div>
        </div>

        <p class="tool-status" id="cf-status" role="status"></p>`;

function buildTable(from, to, samples) {
  const toRgb = (s) => {
    if (from === 'HEX') return hexToRgb(s);
    if (from === 'RGB') { const m = s.match(/\d+/g).map(Number); return { r: m[0], g: m[1], b: m[2] }; }
    if (from === 'HSL') { const m = s.match(/[\d.]+/g).map(Number); return hslToRgb(m[0], m[1], m[2]); }
    const m = s.match(/[\d.]+/g).map(Number); return cmykToRgb(m);
  };
  const rows = samples.map((s) => {
    const rgb = toRgb(s);
    return `          <tr><td>${esc(s)}</td><td>${FMT[to.toLowerCase()](rgb)}</td></tr>`;
  }).join('\n');
  return `        <table class="conv-table">
          <thead><tr><th>${from}</th><th>${to}</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table>`;
}

const PAGE_CHROME = {
  head: (p, url, title, desc) => `<!DOCTYPE html>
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
    "name": "Winarty ${p.from} to ${p.to} Color Converter",
    "url": "${url}",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "Any",
    "description": "${esc(desc)}",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": ${JSON.stringify(p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })))}
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "Design Tools", "item": "https://winarty.com/design-tools/" },
      { "@type": "ListItem", "position": 3, "name": "Color Format Converter", "item": "https://winarty.com/design-tools/color-format-converter/" },
      { "@type": "ListItem", "position": 4, "name": "${p.from} to ${p.to}", "item": "${url}" }
    ]
  }
  </script>
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</head>
<body>`,

  header: (p) => `
  <div class="page">
    <header class="site-header">
      <a class="brand" href="../../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${p.from} to ${p.to}</small>
        </span>
      </a>
      <div class="header-right">
        <a class="back-link" href="../../index.html">&larr; Design Tools</a>
      </div>
    </header>

    <main>
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="../../index.html">Design Tools</a>
        <span class="sep">/</span>
        <a href="../index.html">Color Format Converter</a>
        <span class="sep">/</span>
        <span class="current">${p.from} to ${p.to}</span>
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
      <li><a href="../index.html">Color Format Converter</a></li>
      <li><a href="../../color-picker-converter/index.html">Color Picker &amp; Converter</a></li>
      <li><a href="../../css-gradient-generator/index.html">CSS Gradient Generator</a></li>
      <li><a href="../../image-color-extractor/index.html">Image Color Extractor</a></li>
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
        <a href="../../index.html">Design Tools</a>
        <a href="../../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../../text-tools/index.html">Text Tools</a>
        <a href="../../../calculators/index.html">Calculators</a>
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

  <script>window.CF_HEX = null; window.CF_RGB = null; window.CF_HSL = null; window.CF_CMYK = null;</script>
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

for (const p of PAIRS) {
  const url = `https://winarty.com/design-tools/color-format-converter/${p.slug}/`;
  const title = `Free ${p.from} to ${p.to} Color Converter - Instant | Winarty`;
  const desc = `Convert ${p.from} colors to ${p.to} instantly with live preview. See common conversions and when to use each color model. Free, private.`;
  const h1 = `${p.from} to ${p.to} Converter`;
  const table = buildTable(p.from, p.to, p.samples);

  const presetScript = Object.entries(p.preset).map(([k, v]) => `window.${k} = ${JSON.stringify(v)};`).join(' ');

  const html = PAGE_CHROME.head(p, url, title, desc)
    + PAGE_CHROME.header(p)
    + `
      <h1 class="page-title">${h1}</h1>
      <p class="page-subtitle">Convert ${p.from} values to ${p.to} — edit any field and all four formats stay in sync.</p>

      <section class="card tool-card" aria-label="${h1}">
${TOOL_MARKUP}
      </section>

      <section class="card market-card" aria-label="${p.from} to ${p.to} conversion table">
        <h2>${p.from} to ${p.to} conversion table</h2>
${table}
      </section>

      <section class="card market-card" aria-label="About ${p.from} to ${p.to}">
        <h2>Converting ${p.from} to ${p.to}</h2>
        <p>${p.p1}</p>
        <p>${p.p2}</p>
      </section>

      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${p.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>
`
    + PAGE_CHROME.tail.replace(
      'window.CF_HEX = null; window.CF_RGB = null; window.CF_HSL = null; window.CF_CMYK = null;',
      presetScript
    );

  const dir = path.join(BASE, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', p.slug);
}
console.log('done:', PAIRS.length, 'pages');
