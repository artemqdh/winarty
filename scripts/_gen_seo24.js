const fs = require('fs');
const path = require('path');

// key: path relative to repo root (without /index.html)
const C = {
  // ============ CSS UNIT CONVERTER (9) ============
  'developer-tools/css-unit-converter/em-to-rem': {
    intro: "em units resolve against the nearest parent's font-size, which makes them powerful for component-relative scaling but unpredictable across deep layouts. rem always measures from the root, so converting em to rem gives you spacing that stays stable no matter how nested the element is. Reach for this when you are standardizing a stylesheet or debugging a layout that drifts inside components.",
    example: "A card sets font-size: 20px and padding: 0.75em — that renders as 15px of padding. Converted to rem at a 16px root, 0.75rem is only 12px. The two values look interchangeable until the parent font-size stops being 16px, which is exactly when em surprises you.",
    why: "Design systems and accessibility both favor rem: users who increase their browser's default font size expect the whole page to scale proportionally. em-based padding inside a scaled component can compound and break alignment, while rem values keep every spacing token predictable.",
    faqs: [
      ["When should I keep em instead of converting to rem?", "Keep em for properties that should scale with the element's own font-size — things like icon sizing, letter-spacing, or button padding that should grow when the button text gets bigger. Those are cases where parent-relative behavior is a feature, not a bug."],
      ["Does converting em to rem change how the page looks?", "At the top level of the DOM, no — 1em equals 1rem when the parent font-size matches the root. The difference only appears inside nested elements whose ancestors set a different font-size, which is where rem removes the ambiguity."]
    ],
    links: [["../rem-to-em/index.html", "REM to EM Converter"], ["../px-to-rem/index.html", "PX to REM Converter"]]
  },
  'developer-tools/css-unit-converter/rem-to-em': {
    intro: "rem is the predictable cousin of em: it always measures from the root font-size, so 2rem is 32px no matter where the element sits. Converting rem to em is the move when you want a dimension to follow its component's font-size instead — like an icon that should grow when the button label does. This converter shows the exact em value for a given parent size.",
    example: "A 1.5rem icon is 24px at the default 16px root. Inside a compact toolbar whose font-size is 14px, the equivalent em value is about 1.71em (24 divided by 14) — so the icon keeps its 24px size while still scaling if the toolbar text changes.",
    why: "Component libraries often need both behaviors: layout spacing in rem for stability, and inner dimensions in em so icons, badges, and padding track the component's own type scale. Knowing the rem-to-em math lets you make that switch deliberately instead of guessing.",
    faqs: [
      ["What parent font-size does em use?", "em always resolves against the computed font-size of the parent element — not the element itself, and not the root. That is why the same em value can render differently in two components."],
      ["Is rem-to-em conversion lossy?", "No, it is a straight division: em equals rem times root px divided by parent px. The result is only context-dependent in the sense that em now follows the parent — if the parent font-size changes, the rendered size changes with it."]
    ],
    links: [["../em-to-rem/index.html", "EM to REM Converter"], ["../rem-to-px/index.html", "REM to PX Converter"]]
  },
  'developer-tools/css-unit-converter/rem-to-pt': {
    intro: "Points are the native unit of print — browsers map 1pt to exactly 1/72 of an inch, while rem is rooted in screen pixels. Converting rem to pt matters when you write print stylesheets with @media print or translate a screen spec into a document layout. At the standard 96dpi screen density, 1rem (16px) equals 12pt.",
    example: "A 2.5rem heading is 40px on screen, which is 30pt in print terms (40 times 0.75). If a print stylesheet targets 24pt body text, that is 32px — or 2rem at the default root size.",
    why: "Print and screen disagree about everything: a pixel-perfect web layout rarely survives paper. Working in pt for print CSS keeps dimensions tied to physical inches, so a 6.5-inch-wide document column stays 6.5 inches regardless of the user's screen resolution.",
    faqs: [
      ["Why do printers use pt instead of px?", "Because pt is an absolute physical unit — 72 per inch — while px is a relative screen unit that changes meaning with device pixel ratio. Print has no pixels, so the industry standardized on points and inches."],
      ["Does the browser's root font-size affect rem-to-pt?", "Yes — rem depends on the root font-size, so the pt equivalent shifts if the user changes it. For print stylesheets, pt or physical units like in and cm are safer because they ignore screen font scaling entirely."]
    ],
    links: [["../pt-to-rem/index.html", "PT to REM Converter"], ["../rem-to-px/index.html", "REM to PX Converter"]]
  },
  'developer-tools/css-unit-converter/pt-to-rem': {
    intro: "Designers often spec print or brand documents in points, but the web renders in rem and px. Converting pt to rem bridges that gap: at the default 16px root, 1pt equals 0.75px, so 12pt is exactly 1rem. This matters when you are porting a print stylesheet, a PDF mockup, or a brand guideline into CSS.",
    example: "A brand guideline specifies 10pt captions. That is 13.33px, which at a 16px root is about 0.83rem — awkward in px, but expressible in rem if you round sensibly. Inside @media print you can keep the original pt value and skip the conversion entirely.",
    why: "Using rem for ported print values keeps your screen and print styles consistent: the same token can serve both media queries, and users who scale their browser fonts still get proportional results instead of frozen pt dimensions.",
    faqs: [
      ["Is 12pt always equal to 1rem?", "Only at the default settings: 12pt is 16px, and 16px is 1rem when the root font-size is 16px. If a user enlarges their browser font, 1rem grows while 12pt stays fixed — so the equality breaks by design."],
      ["When should I use pt in web CSS at all?", "Inside @media print rules, mostly — paper cares about inches, not screen pixels. Outside print, rem or px are more predictable since pt adds a conversion step without a benefit."]
    ],
    links: [["../rem-to-pt/index.html", "REM to PT Converter"], ["../px-to-pt/index.html", "PX to PT Converter"]]
  },
  'developer-tools/css-unit-converter/rem-to-px': {
    intro: "rem is the web's scalable unit, but px is what designers mock up and what many developers still think in. Converting rem to px is mostly a translation exercise: at the default 16px root, multiply rem by 16 — 1.5rem becomes 24px. It is essential for media queries, canvas drawing, and handing specs to teammates.",
    example: "A common tablet breakpoint is 48rem. At the default root that is 768px — the exact width where iPad portrait layouts kick in. If a designer gave you a 1024px artboard, the matching rem breakpoint is 64rem.",
    why: "Browsers let users change the root font-size, which means rem values are fluid while px values are frozen. Knowing both representations helps you decide which to ship: rem for accessibility-friendly layout, px when you truly need a fixed pixel count like a canvas or image dimension.",
    faqs: [
      ["Why is 1rem equal to 16px?", "16px is the browser default for the root font-size — the value html inherits before any CSS changes it. That is a convention, not a law: set html font-size to 62.5% and 1rem becomes 10px."],
      ["Do rem values work in media queries?", "Yes — and that is their superpower. A breakpoint written as min-width: 48rem scales with the user's font settings, so people who enlarge text get breakpoints that match their reality instead of a fixed pixel count."]
    ],
    links: [["../px-to-rem/index.html", "PX to REM Converter"], ["../rem-to-em/index.html", "REM to EM Converter"]]
  },
  'developer-tools/css-unit-converter/px-to-em': {
    intro: "px is absolute; em is relative to the parent's font-size. Converting px to em is how you build fluid, component-scaled layouts — a 32px margin becomes 2em when the surrounding text is 16px, and it automatically becomes proportionally larger if the component's font grows. It is the core technique behind responsive component design.",
    example: "A card has font-size: 20px and padding: 40px. In em that is padding: 2em — clean and proportional. If the card's font-size later bumps to 24px for a marketing variant, the padding grows to 48px automatically, keeping the same visual rhythm.",
    why: "em-based spacing creates self-similar components: scale the type and the whole component scales with it. That is why design systems like Material and Carbon express many internal dimensions in em — it makes components genuinely reusable across type scales.",
    faqs: [
      ["What is the em value of 16px?", "It depends on the parent — 16px is 1em only when the parent's font-size is also 16px. If the parent is 20px, 16px is 0.8em. Always convert relative to the element's own context."],
      ["Should padding and margins use em or rem?", "If the spacing should scale with the component's font-size, use em. If it should stay consistent across the whole page regardless of local type, use rem. Many systems use rem for layout spacing and em inside components."]
    ],
    links: [["../em-to-px/index.html", "EM to PX Converter"], ["../px-to-rem/index.html", "PX to REM Converter"]]
  },
  'developer-tools/css-unit-converter/em-to-px': {
    intro: "em values are elegant in CSS but opaque in mockups, emails, and canvas code that only speak pixels. Converting em to px requires one extra piece of information: the parent's font-size. At the common 16px base, 1em is 16px — so 1.5em becomes 24px — but that changes the moment an ancestor sets a different font-size.",
    example: "A button uses padding: 0.75em 1.5em. If its parent sets font-size: 18px, the padding renders as 13.5px vertically and 27px horizontally. In a fixed email template where everything must be px, you would hardcode those computed values.",
    why: "Emails, PDF generators, and design handoffs cannot interpret em — they need absolute pixels. Converting em to px, with the correct parent size, is the bridge between fluid web CSS and rigid contexts that assume every dimension is a fixed number.",
    faqs: [
      ["How do I convert em to px without knowing the parent?", "You cannot — em has no fixed px value. You need the computed font-size of the parent element. DevTools shows it instantly: inspect the element and read the font-size on the parent."],
      ["Is 1em always 16px?", "No — that is the most common beginner mistake. 1em equals the parent's font-size, which could be 14px, 20px, or anything else. Only at the root level does 1em equal the root font-size, typically 16px."]
    ],
    links: [["../px-to-em/index.html", "PX to EM Converter"], ["../em-to-rem/index.html", "EM to REM Converter"]]
  },
  'developer-tools/css-unit-converter/px-to-pt': {
    intro: "px belongs to screens; pt belongs to paper. Converting px to pt matters when a web design gets printed — business cards, invoices, posters — or when a developer needs to translate a pixel mockup into print-ready CSS. The math is fixed: 1pt equals 1.333px, so multiply pixels by 0.75 to get points.",
    example: "A website header is 96px tall. Printed at the same physical size, that is 72pt — exactly one inch of paper. A 300px-wide banner becomes 225pt, which on A4 paper is about 7.9cm wide.",
    why: "Print vendors and prepress software think in pt and mm, not px. Sending a designer a spec in px forces them to guess your intended physical size; converting to pt first guarantees the printed result matches what you see on screen at 96dpi.",
    faqs: [
      ["Why is 1pt equal to 1.333px?", "A point is 1/72 inch and a pixel at standard screen density is 1/96 inch, so 96 divided by 72 gives 1.333 px per point. This assumes 96dpi — the CSS reference pixel that browsers standardized on."],
      ["Does px-to-pt conversion depend on screen resolution?", "No — CSS px is a logical unit anchored to 96dpi regardless of your actual monitor. A 96px element is always 72pt in print terms, even on a 4K display with a different physical pixel density."]
    ],
    links: [["../pt-to-px/index.html", "PT to PX Converter"], ["../px-to-rem/index.html", "PX to REM Converter"]]
  },
  'developer-tools/css-unit-converter/pt-to-px': {
    intro: "Print designers speak pt; screens speak px. Converting pt to px is how you bring print specs — business cards, brochure layouts, magazine grids — into web or presentation tools that only accept pixels. The conversion is constant: 1pt equals 1.333px at the CSS standard of 96dpi.",
    example: "A business card is 3.5 by 2 inches, which is 252 by 144pt. In pixels that is 336 by 192px — the standard digital business card size used across LinkedIn and email signatures.",
    why: "Without this conversion, print dimensions stay locked in a world browsers cannot render. Translating pt to px lets you preview print layouts on screen accurately and catch overflow problems before sending files to a printer.",
    faqs: [
      ["How many px is 72pt?", "96px — because 72pt is exactly one inch and CSS px is 1/96 inch. This is why one inch in CSS equals both 72pt and 96px."],
      ["Is pt-to-px the same as pt-to-rem?", "Not quite — pt converts to an absolute px value, while rem depends on the user's root font-size. For fixed print dimensions, pt to px is exact; for scalable web layouts, convert through px to rem instead."]
    ],
    links: [["../px-to-pt/index.html", "PX to PT Converter"], ["../pt-to-rem/index.html", "PT to REM Converter"]]
  },

  // ============ COLOR FORMAT CONVERTER (9) ============
  'design-tools/color-format-converter/hex-to-cmyk': {
    intro: "HEX is how screens store color; CMYK is how printers lay down ink. Converting between them is not just a lookup — RGB is additive light while CMYK is subtractive ink, and the CMYK gamut is smaller, so some hex values cannot be printed exactly. This converter runs the full HEX to RGB to CMYK pipeline so you can see what your screen color becomes on paper.",
    example: "#FF0000 is pure red on screen: rgb(255,0,0). In CMYK that is cyan 0%, magenta 100%, yellow 100%, black 0% — full magenta plus full yellow ink. A brand blue like #1E90FF lands around cmyk(79%, 44%, 0%, 0%), noticeably duller in print.",
    why: "Designers discover gamut problems too late — after the printer rejects a vivid screen color. Converting hex to CMYK during the design phase lets you adjust saturation early, so what you approve on screen is actually achievable with ink.",
    faqs: [
      ["Why does my hex color look different when printed?", "Because screens emit light and printers absorb it. CMYK physically cannot reproduce the most saturated RGB colors — especially bright blues and greens — so the printer substitutes the closest mixable ink combination."],
      ["Can every HEX color be converted to CMYK?", "Mathematically yes, but not faithfully — out-of-gamut colors get clipped to the nearest printable value. The conversion is lossy in exactly the same way a photo loses detail when printed smaller than its pixel count."]
    ],
    links: [["../cmyk-to-hex/index.html", "CMYK to HEX Converter"], ["../rgb-to-hex/index.html", "RGB to HEX Converter"]]
  },
  'design-tools/color-format-converter/cmyk-to-hex': {
    intro: "CMYK values come from print shops and brand guidelines; HEX is what websites, apps, and design tools expect. Converting CMYK to HEX closes that loop — turning '20% cyan, 100% magenta' into the #RRGGBB value your CSS needs. The conversion runs CMYK to RGB to HEX, and like all cross-gamut moves it can shift saturated print colors slightly on screen.",
    example: "cmyk(0%, 100%, 100%, 0%) is the printer's pure red: zero cyan, full magenta and yellow, no black. That maps to rgb(255,0,0) — #FF0000. A rich print black like cmyk(60%, 40%, 40%, 100%) converts to approximately #140F0E, much warmer than plain #000000.",
    why: "When a client approves a color from a printed proof or a CMYK spec, you need its screen equivalent for the website. Converting CMYK to hex lets you verify the digital version matches intent before the developer hardcodes it into the stylesheet.",
    faqs: [
      ["Is CMYK-to-HEX conversion accurate?", "It is mathematically correct for the standard conversion formula, but expect small shifts: CMYK and RGB have different gamuts, so colors near the edges of either space will not round-trip perfectly. Always preview on a calibrated screen."],
      ["What about rich black in CMYK?", "Rich black uses all four inks — typically something like cmyk(60, 40, 40, 100) — to look darker than K-only black on press. Converted to hex it becomes a very dark warm gray or brown, not pure #000000."]
    ],
    links: [["../hex-to-cmyk/index.html", "HEX to CMYK Converter"], ["../cmyk-to-rgb/index.html", "CMYK to RGB Converter"]]
  },
  'design-tools/color-format-converter/rgb-to-cmyk': {
    intro: "RGB powers every screen; CMYK powers every press. Converting rgb() values to CMYK percentages is the first step in preparing a web design for print — packaging, brochures, or merch. The formula extracts black (K) first, then splits the remaining color into cyan, magenta, and yellow.",
    example: "rgb(255, 0, 0) — the CSS pure red — becomes cmyk(0%, 100%, 100%, 0%): no cyan, full magenta, full yellow, no black. A softer web color like rgb(70, 130, 180) steel blue lands near cmyk(61%, 28%, 0%, 29%).",
    why: "Print shops quote and proof in CMYK, so handing them rgb values means they guess your intent. Converting first lets you spot problems early — a neon rgb green that needs extreme ink coverage will get flagged long before press time.",
    faqs: [
      ["Why does rgb(0,0,0) not convert to pure black ink?", "It does in theory — rgb(0,0,0) gives cmyk(0,0,0,100), all black. But printers rarely use K-only black for large areas because it can look washed out; that is why rich black recipes exist."],
      ["Can CMYK percentages exceed 100%?", "Each channel maxes at 100%, but total ink coverage can reach 400% if you sum all four. Real presses cap it around 300 to 320% to avoid drying problems — the converter shows the naive mathematical values, not press limits."]
    ],
    links: [["../cmyk-to-rgb/index.html", "CMYK to RGB Converter"], ["../rgb-to-hex/index.html", "RGB to HEX Converter"]]
  },
  'design-tools/color-format-converter/rgb-to-hex': {
    intro: "rgb() and hex are two spellings of the same color — rgb(255, 0, 0) and #FF0000 are identical. Converting between them matters for compatibility: some APIs, email clients, and legacy tools only accept hex, while modern CSS prefers rgb() for its readability and alpha support. The conversion is a straight base-256-to-hex mapping per channel.",
    example: "rgb(18, 52, 86) — a deep navy — becomes #123456: 18 is 0x12, 52 is 0x34, 86 is 0x56. Conversely #336699 is rgb(51, 102, 153). When alpha is involved, rgb(255,0,0,0.5) maps to #FF000080 in 8-digit hex.",
    why: "Shorter hex strings mean smaller HTML and CSS files and wider tool support, while rgb() notation is easier for humans to tweak channel-by-channel. Being fluent in both directions saves time when copying colors between Figma, CSS, and third-party embeds that demand one format.",
    faqs: [
      ["Is rgb() or hex better for CSS?", "Modern CSS treats them identically — same color, same performance. Hex is more compact (#F00 versus rgb(255,0,0)), while rgb() is clearer for channel math and supports alpha without 8-digit notation."],
      ["What is 8-digit hex?", "RRGGBBAA — the last two digits encode transparency, where 00 is fully transparent and FF is fully opaque. #FF000080 is 50% transparent red, equivalent to rgba(255,0,0,0.5)."]
    ],
    links: [["../hex-to-rgb/index.html", "HEX to RGB Converter"], ["../rgb-to-hsl/index.html", "RGB to HSL Converter"]]
  },
  'design-tools/color-format-converter/hex-to-hsl': {
    intro: "HEX describes color as a hex triplet; HSL describes it the way humans think — hue, saturation, lightness. Converting hex to hsl unlocks perceptual editing: 'make it 10% less saturated' is trivial in HSL but arithmetic in hex. It is the format behind CSS hsl() colors, color pickers, and design tokens.",
    example: "#FF0000 is hsl(0, 100%, 50%) — pure red at full saturation and medium lightness. Brand blue #1E90FF becomes roughly hsl(210, 100%, 54%), which is why designers reach for HSL when they need 'the same blue but darker'.",
    why: "HSL maps to how we describe colors in conversation — 'a muted sage green' is a lightness and saturation tweak, not a new hex code. Converting hex to hsl lets you iterate on colors intuitively before committing the final value to your stylesheet.",
    faqs: [
      ["Why convert hex to HSL instead of just editing hex?", "Because relationships are visible in HSL: hsl(210, 50%, 40%) and hsl(210, 50%, 60%) are obviously 'same blue, lighter and darker'. In hex those are #336699 and #6699CC — the pattern is not obvious."],
      ["Does HSL lose precision vs hex?", "Round-tripping through HSL can introduce tiny rounding differences since both formats store 8-bit-per-channel values. For practical web work the difference is invisible, but for print-critical brand colors, keep the original hex or CMYK value."]
    ],
    links: [["../hsl-to-hex/index.html", "HSL to HEX Converter"], ["../hex-to-rgb/index.html", "HEX to RGB Converter"]]
  },
  'design-tools/color-format-converter/hsl-to-hex': {
    intro: "HSL is the designer's format — hue, saturation, lightness — but HEX is what most tools, APIs, and legacy systems accept. Converting hsl() to hex translates intuitive color descriptions into the #RRGGBB value your codebase needs. The math goes HSL to RGB to HEX, preserving the exact same color.",
    example: "hsl(120, 100%, 50%) is pure green: hue 120 lands on the green sector at full saturation and half lightness, giving rgb(0,255,0) = #00FF00. A softer hsl(200, 30%, 70%) — a pale slate blue — converts to approximately #9DB8CC.",
    why: "Designers prototype palettes in HSL because it is easy to reason about, but developers and some platforms demand hex. This conversion is the handoff point — it guarantees the color the designer picked is bit-for-bit the color that ships.",
    faqs: [
      ["What hue number is red in HSL?", "0 — or 360, since the wheel wraps around. The wheel goes red 0, yellow 60, green 120, cyan 180, blue 240, magenta 300, back to red."],
      ["Can HSL represent colors hex can't?", "No — both ultimately store the same 24-bit RGB values, so their gamuts are identical. HSL is just a different coordinate system for describing the same colors."]
    ],
    links: [["../hex-to-hsl/index.html", "HEX to HSL Converter"], ["../hsl-to-rgb/index.html", "HSL to RGB Converter"]]
  },
  'design-tools/color-format-converter/cmyk-to-rgb': {
    intro: "CMYK is print language; RGB is screen language. Converting CMYK percentages to rgb() values lets you preview how a printed color will look digitally — essential when a brand guideline gives you CMYK specs but your website needs CSS colors. The conversion assumes standard ink behavior without color-management profiles.",
    example: "cmyk(0%, 100%, 100%, 0%) — the printer's pure red — becomes rgb(255, 0, 0) = #FF0000. A common process black cmyk(0,0,0,100) maps to rgb(0,0,0), while rich black cmyk(60,40,40,100) lands near rgb(20,15,14) — visibly warmer than true black.",
    why: "Print and screen disagree about 'the same' color because ink subtracts light while screens add it. Converting CMYK to RGB before building a site prevents the classic 'the logo looks wrong online' problem — you catch the shift in the design phase, not after launch.",
    faqs: [
      ["Why does CMYK black look different from screen black?", "Printer 'black' often means K-only ink, which can look grayish on uncoated paper — that is why rich black mixes all four inks. On screen, rgb(0,0,0) is absolute black because pixels simply turn off."],
      ["Does CMYK-to-RGB need an ICC profile?", "For production accuracy, yes — real conversions depend on the paper, ink, and press. This converter uses the standard mathematical formula, which is fine for web previews but not a substitute for a color-managed proof."]
    ],
    links: [["../rgb-to-cmyk/index.html", "RGB to CMYK Converter"], ["../cmyk-to-hex/index.html", "CMYK to HEX Converter"]]
  },
  'design-tools/color-format-converter/rgb-to-hsl': {
    intro: "rgb() is how computers store color; HSL is how humans describe it. Converting rgb to hsl turns 'rgb(70,130,180)' into something readable like 'a muted steel blue at hsl(207, 50%, 49%)' — making palettes easier to tweak, document, and reason about. It is the format behind CSS color pickers and design-system tokens.",
    example: "rgb(255, 0, 0) is hsl(0, 100%, 50%): red hue, full saturation, medium lightness. The dusty blue rgb(70, 130, 180) becomes roughly hsl(207, 50%, 49%) — and bumping that to hsl(207, 50%, 60%) gives you the lighter shade without touching hex.",
    why: "When you are building a palette, HSL exposes the knobs that matter — hue for family, saturation for intensity, lightness for depth. Converting rgb to hsl lets you generate consistent shades and tints systematically instead of eyeballing hex values.",
    faqs: [
      ["What does the L in HSL actually mean?", "Lightness — 0% is black, 100% is white, 50% is the purest version of the hue. It is not the same as brightness: hsl(0,100%,50%) is vivid red while hsl(0,100%,25%) is dark maroon."],
      ["Why do my rgb-to-hsl results look slightly off?", "Check your rounding — HSL values are often rounded to whole degrees and percents, which can shift the hex equivalent by a unit or two per channel. Keep full precision when converting back to rgb for exact matches."]
    ],
    links: [["../hsl-to-rgb/index.html", "HSL to RGB Converter"], ["../rgb-to-hex/index.html", "RGB to HEX Converter"]]
  },
  'design-tools/color-format-converter/hsl-to-rgb': {
    intro: "HSL colors are intuitive to pick but rgb() is what CSS functions, canvas APIs, and many libraries consume directly. Converting hsl to rgb translates 'hsl(210, 60%, 45%)' into the rgb(46, 94, 168) your code needs — or the hex equivalent for shorthand. The conversion preserves the exact color through the HSL to RGB pipeline.",
    example: "hsl(0, 100%, 50%) is pure red and converts to rgb(255, 0, 0). A brand teal hsl(174, 72%, 40%) converts to approximately rgb(28, 174, 158) — the kind of value you would paste into a CSS rgb() declaration or a charting library.",
    why: "Modern CSS accepts hsl() natively, but not every tool does — emails, some SVG contexts, chart configs, and older browsers want rgb() or hex. This conversion guarantees your carefully chosen HSL color survives the trip into whatever format the destination demands.",
    faqs: [
      ["Is hsl() supported in all browsers?", "hsl() has been in CSS since CSS3 and is universally supported today. The space-separated syntax with slash alpha works in all modern browsers; the older comma syntax hsl(h, s%, l%) works everywhere."],
      ["What is the difference between hsl() and hsla()?", "hsla() adds a fourth alpha parameter for transparency: hsla(210, 60%, 45%, 0.5) is 50% transparent. Modern hsl() accepts alpha too via hsl(210 60% 45% / 0.5), making hsla() largely redundant."]
    ],
    links: [["../rgb-to-hsl/index.html", "RGB to HSL Converter"], ["../hsl-to-hex/index.html", "HSL to HEX Converter"]]
  },

  // ============ NUMBER BASE CONVERTER (6) ============
  'developer-tools/number-base-converter/decimal-to-octal': {
    intro: "Decimal is what humans count in; octal is what Unix file permissions speak. Converting decimal to octal is the skill behind reading chmod output — the permission values 755, 644, and 600 are octal numbers. It is also the gateway to understanding how operating systems pack permission flags into a single value.",
    example: "The classic web-server permission rwxr-xr-x is octal 755. Working backwards: 755 octal equals 7 times 64 plus 5 times 8 plus 5, which is 493 decimal. That is why chmod 755 and 'permission value 493' describe the exact same access rights.",
    why: "When a deployment script or Dockerfile says chmod 750, understanding decimal-to-octal tells you instantly what it means: owner rwx, group r-x, others nothing. Without it, permission errors stay mysterious until you memorize magic numbers.",
    faqs: [
      ["Why does chmod use octal instead of decimal?", "Because each octal digit maps cleanly to a 3-bit permission triplet: read is 4, write is 2, execute is 1. Octal 7 equals 4+2+1 equals rwx — the base-8 grouping aligns perfectly with Unix's three permission bits."],
      ["What does octal 777 mean?", "Full access for everyone — rwxrwxrwx. In decimal that is 511. It is convenient for development but dangerous in production, which is why hardened servers avoid world-writable permissions."]
    ],
    links: [["../octal-to-hex/index.html", "Octal to Hex Converter"], ["../decimal-to-hex/index.html", "Decimal to Hex Converter"]]
  },
  'developer-tools/number-base-converter/hex-to-binary': {
    intro: "Hex is compact notation for humans; binary is what hardware actually runs on. Converting hex to binary matters when you are debugging memory, reading register dumps, or understanding how colors and addresses decompose into bits. Each hex digit maps to exactly 4 bits, making the conversion mechanical: expand each digit to its 4-bit binary form.",
    example: "0x3A in hex is 0011 1010 in binary — the two nibbles 3 and A expand independently. A color byte like 0xFF becomes 11111111, and an IPv4 octet 192 written as 0xC0 is 11000000.",
    why: "When you are staring at a memory dump, a color channel value, or a network packet, binary shows the actual bits — which flags are set, which bits are zero. Hex-to-binary is the zoom lens that turns 0x3A into 00111010 so you can see the structure underneath.",
    faqs: [
      ["How many binary digits does one hex digit produce?", "Exactly 4 — that is why it is called a nibble. 0 through F maps to 0000 through 1111. Converting 0xFF gives 8 bits because FF is two hex digits."],
      ["Why do programmers use hex if binary is the real format?", "Because hex is binary compressed 4 to 1 — shorter to read and write, same information. Humans work in hex; machines work in binary; converters bridge the gap."]
    ],
    links: [["../binary-to-hex/index.html", "Binary to Hex Converter"], ["../hex-to-decimal/index.html", "Hex to Decimal Converter"]]
  },
  'developer-tools/number-base-converter/binary-to-hex': {
    intro: "Binary is verbose — eight digits per byte — while hex packs the same information into two characters. Converting binary to hex is how engineers read memory dumps, color values, and network data without counting zeros. Group the bits in nibbles of four, convert each group to its hex digit, and you are done.",
    example: "10101010 in binary groups into 1010 1010 — that is 0xAA, the classic alternating-bit test pattern. A MAC address fragment 11011011 becomes 0xDB, and 11110000 becomes 0xF0.",
    why: "Debugging tools, color pickers, and documentation all speak hex. Being able to convert binary to hex — mentally or instantly with this tool — turns 'is that bit 7 set?' questions into quick visual scans of compact hex strings.",
    faqs: [
      ["What if the binary number has bits that don't divide by 4?", "Pad with leading zeros to the next multiple of 4. Binary 101 becomes 00000101, which is 0x05. The padding does not change the value, it just aligns the nibbles."],
      ["Is binary-to-hex lossy?", "No — it is a pure representation change. Every binary string maps to exactly one hex string and back. 1010 is 0xA whether you write it as 4 bits or pad it to 8."]
    ],
    links: [["../hex-to-binary/index.html", "Hex to Binary Converter"], ["../binary-to-decimal/index.html", "Binary to Decimal Converter"]]
  },
  'developer-tools/number-base-converter/octal-to-hex': {
    intro: "Octal and hex are both shorthand for binary — octal uses 3-bit groups, hex uses 4-bit groups. Converting between them matters in systems programming: Unix permissions are octal, but memory addresses, colors, and hash values are hex. The conversion routes through decimal or binary as the intermediate step.",
    example: "Octal 17 equals decimal 15, which is 0xF in hex. For permissions, octal 644 (rw-r--r--) equals decimal 420 = 0x1A4 — rarely useful directly, but it shows how the same access bits appear in different notations across tools.",
    why: "Different parts of the stack chose different bases: filesystems use octal for permissions, networking uses hex for MAC addresses, colors use hex. Octal-to-hex conversion lets you translate permission masks or legacy values into the notation modern tools actually display.",
    faqs: [
      ["Why did Unix pick octal for permissions?", "Because 3 permission bits map perfectly to one octal digit — rwx is 111 binary, which is 7 octal. Hex nibbles do not align with the three-bit permission model."],
      ["Is octal-to-hex commonly used?", "Rarely in day-to-day work, but it appears when porting legacy systems, reading old documentation, or converting between Unix permission values and hex-based configuration formats."]
    ],
    links: [["../hex-to-octal/index.html", "Hex to Octal Converter"], ["../decimal-to-octal/index.html", "Decimal to Octal Converter"]]
  },
  'developer-tools/number-base-converter/hex-to-decimal': {
    intro: "Hex is how programmers write numbers compactly; decimal is how the rest of the world reads them. Converting hex to decimal matters for colors — each channel is 0 to 255 — memory addresses, ASCII values, and any spec sheet that mixes notations. Each hex digit is a power-of-16 place value: 16^0, 16^1, 16^2, and so on.",
    example: "The color #FF5733 as a decimal integer is 0xFF5733 = 16,729,395. Simpler examples: 0xFF is 255, 0x10 is 16, 0x100 is 256. ASCII letter A is 0x41 = 65 decimal — the value you will see in every character-encoding table.",
    why: "Mixed-notation bugs are classic: a config says color 0x1E90FF but the API wants rgb(30,144,255). Hex-to-decimal is the first step in that chain, and understanding place values makes the conversion doable by hand when you need to verify a tool's output.",
    faqs: [
      ["How do I convert hex to decimal by hand?", "Multiply each digit by its place value — 16^0 is 1, 16^1 is 16, 16^2 is 256, 16^3 is 4096 — and sum. So 0x1A is 1 times 16 plus 10 times 1, which is 26."],
      ["Why do colors use hex instead of decimal?", "Because each channel is exactly 0 to 255, which fits two hex digits perfectly (00 to FF). Decimal would need three digits per channel — the same color as decimal RGB is 255, 87, 51, clunkier to read and write."]
    ],
    links: [["../decimal-to-hex/index.html", "Decimal to Hex Converter"], ["../hex-to-octal/index.html", "Hex to Octal Converter"]]
  },
  'developer-tools/number-base-converter/hex-to-octal': {
    intro: "Hex and octal are both compact binary notations — hex in 4-bit groups, octal in 3-bit groups. Converting between them is niche but real: legacy Unix tools, file permission masks expressed in hex, and some embedded systems still display octal. The conversion routes through binary or decimal since the group sizes do not align.",
    example: "0x10 hex equals 16 decimal, which is 24 octal. For permissions: chmod 755 octal is 493 decimal, which is 0x1ED in hex — rarely useful directly, but it shows the same access bits surfacing in different notations across tools.",
    why: "You will mostly meet this conversion when reading decades-old Unix documentation or translating between systems that standardized on different bases. Knowing it exists — and that it routes through binary — demystifies the 'why is this number different' moments in sysadmin work.",
    faqs: [
      ["Why doesn't hex-to-octal align cleanly like hex-to-binary?", "Because hex groups bits in 4s and octal in 3s — 12 bits divides evenly into 3 hex digits or 4 octal digits, but smaller numbers do not align. The converter handles it via a decimal or binary intermediate."],
      ["Where would I actually use hex-to-octal today?", "Almost exclusively in legacy Unix contexts — old permission documentation, embedded systems, or when a hex-based tool needs to output octal file modes. Modern workflows rarely need it."]
    ],
    links: [["../octal-to-hex/index.html", "Octal to Hex Converter"], ["../hex-to-binary/index.html", "Hex to Binary Converter"]]
  }
};

let done = 0, errs = [];
for (const [rel, c] of Object.entries(C)) {
  const file = path.join(rel, 'index.html');
  if (!fs.existsSync(file)) { errs.push('MISSING ' + file); continue; }
  let s = fs.readFileSync(file, 'utf8');
  const orig = s;

  // 1. intro after subtitle
  s = s.replace(/(<p class="page-subtitle">[\s\S]*?<\/p>)/, '$1\n      <p>' + c.intro + '</p>');

  // 2. example + why inside About section (before its </section>)
  s = s.replace(/(<section class="card market-card" aria-label="About[\s\S]*?)(\s*<\/section>)/,
    '$1\n        <p><strong>Worked example:</strong> ' + c.example + '</p>\n        <p><strong>Why this specific conversion matters:</strong> ' + c.why + '</p>$2');

  // 3. FAQs inside faq-card section
  const faqHtml = c.faqs.map(f => '\n        <h3>' + f[0].replace(/&/g, '&amp;') + '</h3>\n        <p>' + f[1].replace(/&/g, '&amp;') + '</p>').join('');
  s = s.replace(/(<section class="card market-card faq-card"[\s\S]*?)(\s*<\/section>)/, '$1' + faqHtml + '$2');

  // 4. JSON-LD mainEntity — insert before closing ] of the array
  const mi = s.indexOf('"mainEntity": [');
  if (mi === -1) { errs.push('NO JSONLD ' + rel); }
  else {
    const closeIdx = s.indexOf(']', mi);
    const add = c.faqs.map(f => ',{"@type":"Question","name":"' + f[0].replace(/"/g, '\\"') + '","acceptedAnswer":{"@type":"Answer","text":"' + f[1].replace(/"/g, '\\"') + '"}}').join('');
    s = s.slice(0, closeIdx) + add + s.slice(closeIdx);
  }

  // 5. sibling links at top of related-tools ul
  const liHtml = c.links.map(l => '\n      <li><a href="' + l[0] + '">' + l[1] + '</a></li>').join('');
  s = s.replace(/(<nav class="related-tools"[\s\S]*?<ul>)/, '$1' + liHtml);

  if (s === orig) errs.push('NO CHANGE ' + rel);
  else { fs.writeFileSync(file, s); done++; }
}
console.log('updated:', done);
errs.forEach(e => console.log(e));
