const fs = require('fs');
const path = require('path');

const C = {
  'file-tools/png-to-jpg': {
    intro: "PNG is the right format when an image needs transparency — but it stores every pixel losslessly, which makes files much larger than necessary for photos. JPG compresses photographic content aggressively, often cutting file size by 70 to 90 percent with little visible difference. This converter is for the cases where transparency is not needed and smaller uploads matter more.",
    example: "A 4MB PNG screenshot of a dashboard becomes roughly 400 to 600KB as a JPG at quality 85 — small enough to email, upload to a CMS, or embed in a page without slowing it down. The trade-off: JPG cannot store alpha channels, so any transparent areas become solid, usually white or black.",
    why: "Every megabyte of unnecessary image weight costs you page speed, bandwidth, and sometimes SEO ranking. Converting PNGs that do not actually use transparency to JPG is one of the easiest performance wins — the visual difference is invisible on photographs while the file savings are dramatic.",
    faqs: [
      ["Will converting PNG to JPG lose quality?", "JPG is lossy — repeated saves degrade detail, and sharp edges can show ringing artifacts. For photos at quality 85 or higher the difference is usually invisible, but for screenshots, logos, or images with text, PNG or WebP will look cleaner."],
      ["What happens to transparency when converting to JPG?", "JPG has no alpha channel, so transparent pixels are flattened — typically onto white or the background color you choose before converting. If the PNG relies on transparency, keep it as PNG or use WebP, which supports both small size and alpha."]
    ],
    links: [["../jpg-to-png/index.html", "JPG to PNG Converter"], ["../webp-to-png/index.html", "WebP to PNG Converter"]],
    privacy: true
  },
  'file-tools/heic-to-jpg': {
    intro: "iPhones shoot in HEIC by default — great compression, terrible compatibility. Windows PCs, older Android phones, many websites, and most upload forms still cannot open it. Converting HEIC to JPG produces the universal format every device and platform accepts, which is why this is the single most-requested iPhone photo conversion.",
    example: "A 3MB HEIC photo from an iPhone 15 becomes a roughly 1.5 to 2.5MB JPG depending on quality — slightly larger but readable everywhere. Batch-convert a whole camera roll and you can finally share photos with Windows users without unsupported-format errors.",
    why: "Compatibility failures are the number-one reason HEIC photos cause frustration: the recipient cannot open the file, the upload form rejects it, or the image will not display in the email client. JPG has been the universal image format for 30 years — converting once removes the problem permanently.",
    faqs: [
      ["Why does my iPhone save photos as HEIC?", "Apple switched to HEIC in iOS 11 to roughly halve photo file sizes while keeping quality. It is efficient, but the format is poorly supported outside Apple's ecosystem — JPG remains the safe export for sharing."],
      ["Does HEIC-to-JPG conversion reduce quality?", "HEIC is already compressed, so converting to JPG re-compresses the image — there is a small generational loss. At high quality settings it is typically invisible, but for archival work keep the original HEIC files as your master copies."]
    ],
    links: [["../jpg-to-png/index.html", "JPG to PNG Converter"], ["../webp-converter/index.html", "WebP Converter"]],
    privacy: true
  },
  'file-tools/txt-to-csv': {
    intro: "Plain text is human-readable but spreadsheet-hostile — every line is just a string until you give it structure. TXT to CSV conversion turns lists, logs, and tab-separated exports into rows and columns that Excel, Google Sheets, and databases can actually use. The key step is picking the right delimiter: commas, tabs, semicolons, or pipes.",
    example: "A log line like '2024-01-15,ERROR,disk full,/var/log' pasted into the converter with comma delimiter becomes a proper 4-column CSV row. A tab-separated export from a text editor becomes clean columns instantly — no manual cleanup required.",
    why: "Data trapped in .txt files is invisible to spreadsheets, pivot tables, and database imports. Converting to CSV is the universal bridge — virtually every data tool on earth accepts CSV, which makes this one of the highest-leverage file conversions for anyone working with logs, lists, or exports.",
    faqs: [
      ["What delimiter should I choose?", "Match whatever separates your fields in the source text — commas for CSV-style data, tabs for text copied from editors or spreadsheets, semicolons for European locale exports, pipes for log files. When in doubt, comma is the most common."],
      ["Will commas inside my text fields break the CSV?", "Yes — a field like 'Smith, John' needs quotes to stay one column. This converter handles standard CSV quoting; if your source has unquoted commas inside fields, choose a different delimiter like tab or semicolon instead."]
    ],
    links: [["../pdf-table-to-csv/index.html", "PDF Table to CSV"], ["../word-to-pdf/index.html", "Word to PDF Converter"]],
    privacy: true
  },
  'calculators/number-to-words/500-to-words': {
    intro: "Five hundred is one of the most commonly written-out numbers — checks, invoices, legal documents, and formal letters all spell it rather than digit it. This page converts 500 to 'Five Hundred' in American English, shows the currency version for checks, and explains when 'and' does or does not appear.",
    example: "On a check for $500, the amount line reads 'Five Hundred and 00/100 Dollars' — the 'and' separates dollars from cents. In a sentence, 'The invoice totals five hundred dollars' uses lowercase; formal documents capitalize 'Five Hundred'.",
    why: "Writing numbers in words is not just formality — banks, courts, and accountants require spelled-out amounts on checks and contracts to prevent alteration. Getting 500 right ('Five Hundred', never a stray 'and' without cents) keeps your documents legally clean.",
    faqs: [
      ["How do you write 500 on a check?", "Write 'Five Hundred and 00/100' on the amount line — the 'and 00/100' covers the cents. If there are cents, such as $500.50, write 'Five Hundred and 50/100'."],
      ["Is it 'Five Hundred' or 'Five Hundred Dollars'?", "Both are correct depending on context — 'five hundred' alone works when the unit is implied, while 'five hundred dollars' is clearer in sentences. On checks you write the number words, then 'Dollars' at the end."]
    ],
    links: [["../100-to-words/index.html", "100 to Words"], ["../1000-to-words/index.html", "1000 to Words"]]
  },
  'calculators/number-to-words/eur-to-words': {
    intro: "EU invoices and contracts routinely require amounts written out in words alongside the digits — 'five hundred euros' style rules vary by locale, but English-language EU documents still need the spelled-out form. This converter writes any euro amount in words, including cents, for invoices, contracts, and payment terms.",
    example: "EUR 1,250.75 written out is 'One Thousand Two Hundred Fifty Euros and Seventy-Five Cents'. In formal EU invoice style it appears as 'EUR 1,250.75 (One thousand two hundred fifty euros and seventy-five cents)' alongside the digits.",
    why: "Eurozone business documents often demand dual digit-and-word amounts to prevent disputes over altered figures. Knowing how to write euro amounts correctly — including whether cents get spelled out — keeps invoices professional and legally solid across EU jurisdictions.",
    faqs: [
      ["How do you write euros in words on an invoice?", "Write the full amount: 'One Thousand Two Hundred Fifty Euros' for the euro part, then 'and Seventy-Five Cents' if there are cents. Some EU templates prefer lowercase 'euros' mid-sentence."],
      ["Does European English use 'and' in numbers like American English?", "British and European convention often includes 'and' — 'one thousand two hundred and fifty' — while American English omits it. Check your document's locale; both forms are widely accepted in EU business English."]
    ],
    links: [["../usd-to-words/index.html", "USD to Words"], ["../decimals-to-words/index.html", "Decimals to Words"]]
  },
  'calculators/unit-converter/-20c-to-f': {
    intro: "Negative Celsius temperatures convert to Fahrenheit with the same formula as positive ones — multiply by 9/5, add 32 — but the negative sign trips people up. -20°C is a real-world temperature: deep freezer territory, cold-storage logistics, and winter climates where the Fahrenheit reading feels less extreme than expected.",
    example: "-20°C times 9/5 plus 32 = -36 + 32 = -4°F. Notice Fahrenheit does not go as negative: -20°C is -4°F because the scales' zero points differ — 0°F sits colder than 0°C on the thermometer.",
    why: "Cold-chain industries — food storage, pharmaceuticals, laboratories — specify temperatures in both scales depending on supplier and region. Misreading -20°C as 'extreme cold' when it is actually -4°F (still below freezing but far less severe) can affect storage decisions and safety margins.",
    faqs: [
      ["Why is -20°C only -4°F and not colder?", "The Fahrenheit scale's zero sits at a different point — 0°F is about -18°C. So negative Celsius values compress toward zero when converted: -20°C lands at -4°F, while -40°C equals -40°F where the scales finally meet."],
      ["What uses -20°C in practice?", "Deep freezers run around -18°C to -23°C, blast freezers go lower, and cold-storage warehouses for vaccines and food target -20°C. It is the standard deep-freeze specification worldwide."]
    ],
    links: [["../-10c-to-f/index.html", "-10°C to °F"], ["../-30c-to-f/index.html", "-30°C to °F"]]
  },
  'calculators/unit-converter/-5c-to-f': {
    intro: "Just below freezing is where Celsius and Fahrenheit conversions get interesting — small temperature differences feel significant because you are near the region where the scales behave differently. -5°C is a common reference point: the threshold where water freezes hard, cooler weather arrives, and refrigeration specs begin.",
    example: "-5°C times 9/5 plus 32 = -9 + 32 = 23°F. That is well below freezing in Celsius terms but reads as a milder 23°F — close to a hard winter morning in the northern US states.",
    why: "Gardeners, HVAC technicians, and anyone dealing with frost protection care about -5°C specifically — it is cold enough for frost damage on sensitive plants but usually not cold enough to burst pipes. The Fahrenheit equivalent, 23°F, appears constantly in US weather forecasts and appliance ratings.",
    faqs: [
      ["Is -5°C below freezing?", "Yes — anything below 0°C (32°F) is below freezing. -5°C is 23°F, cold enough for frost, ice on ponds, and refrigerator-freezer compartments set to their coldest settings."],
      ["Why do appliances list -5°C instead of Fahrenheit?", "International manufacturers spec in Celsius because most of the world uses it. US-market appliances often show both — a freezer set to -5°C displays as 23°F on the dual-scale models sold domestically."]
    ],
    links: [["../-10c-to-f/index.html", "-10°C to °F"], ["../0c-to-f/index.html", "0°C to °F"]]
  },
  'calculators/unit-converter/37c-to-f': {
    intro: "37°C is the canonical human body temperature — the number every thermometer, doctor visit, and medical chart references. Converting it to Fahrenheit gives the famous 98.6°F, though modern medicine now accepts a normal range of roughly 36.5 to 37.5°C (97.7 to 99.5°F). This conversion matters anytime health data crosses between metric and imperial systems.",
    example: "37°C times 9/5 plus 32 = 66.6 + 32 = 98.6°F. A fever of 38°C becomes 100.4°F — the threshold many US clinics use to define fever, which is why the two scales meet in every doctor's office.",
    why: "US healthcare still charts temperatures in Fahrenheit while research and international medicine use Celsius. Nurses and clinicians converting between systems make real triage decisions — getting 37°C to 98.6°F right is literally part of correct patient care.",
    faqs: [
      ["Is 98.6°F still considered normal body temperature?", "The 98.6°F figure comes from an 1851 study and is now considered slightly high — modern medicine accepts roughly 97°F to 99°F (36.1 to 37.2°C) as normal. Individual baseline varies more than the old single number suggested."],
      ["What temperature is a fever in Celsius and Fahrenheit?", "Most clinics define fever as 38°C (100.4°F) or higher. A reading of 37.5°C (99.5°F) is elevated but often not classified as fever — context and the patient's baseline matter."]
    ],
    links: [["../98.6f-to-c/index.html", "98.6°F to °C"], ["../40c-to-f/index.html", "40°C to °F"]]
  },
  'calculators/resistor-color-code/220-ohm-resistor-color-code': {
    intro: "220Ω is the unsung hero of the E12 resistor series — common enough to be cheap, useful enough to appear in everything from LED current limiting to pull-up resistors. Its 4-band code (Red, Red, Brown, Gold) is one of the first patterns hobbyists memorize, and the 5-band precision version shows up in audio and sensor circuits.",
    example: "A 4-band 220Ω reads Red(2), Red(2), Brown(x10), Gold(±5%) = 22 times 10 = 220Ω ±5%. In an LED circuit with a 9V supply and a 2V LED drop, that resistor limits current to about 32mA — right in the typical operating range.",
    why: "When a circuit misbehaves, the 220Ω is often the first suspect — it is the standard pull-up value on I2C buses and a common LED resistor. Reading its bands correctly tells you whether you are looking at 220Ω, 22Ω, or 2.2kΩ — a 10x error that explains dead circuits instantly.",
    faqs: [
      ["Why is 220Ω so common in circuits?", "It sits in the E12 preferred-value series and hits a sweet spot: high enough to limit current safely, low enough to work as a pull-up without slowing signals. LED drops around 2V, so 220Ω at 5V gives about 14mA — ideal brightness without waste."],
      ["What is the 5-band code for 220Ω?", "Red, Red, Black, Black, Brown = 220 times 10^0 = 220Ω with Brown ±1% tolerance. The extra band adds a third significant digit, giving precision versions down to 0.1% tolerance."]
    ],
    links: [["../470-ohm-resistor-color-code/index.html", "470Ω Resistor Color Code"], ["../330-ohm-resistor-color-code/index.html", "330Ω Resistor Color Code"]]
  },
  'calculators/tire-size-calculator/235-75r15': {
    intro: "235/75R15 is the classic SUV and light-truck size — the tire that came stock on countless 1990s and 2000s Ford Explorers, Jeep Cherokees, and Toyota 4Runners. Its tall 75-series sidewall and 15-inch rim give a smooth ride and serious ground clearance, which is why it persists on off-road builds and vintage restorations.",
    example: "The size decodes as: 235mm tread width, 75% aspect ratio giving a 176mm sidewall, R radial construction, 15-inch rim. Overall diameter is about 28.9 inches with roughly 698 revolutions per mile — noticeably taller than modern 16 to 18-inch fitments.",
    why: "Owners of older SUVs, 4x4s, and trucks still need this size for replacement tires, plus enthusiasts run it on lifted rigs and overlanding builds. Knowing the diameter and revolutions-per-mile matters for speedometer accuracy and for comparing it against plus-size alternatives.",
    faqs: [
      ["What vehicles used 235/75R15 from the factory?", "It was factory equipment on many Ford Explorers and Rangers, Jeep Cherokees (XJ), Toyota 4Runners and Tacomas, Nissan Frontiers, and various full-size SUVs through the 1990s and early 2000s."],
      ["Is 235/75R15 good for off-road use?", "Yes — the tall sidewall absorbs rocks and ruts, and the 235mm width cuts through mud better than wide modern tires. It is a favorite for trail rigs, though the tall diameter can feel vague on pavement at highway speeds."]
    ],
    links: [["../265-70r17/index.html", "265/70R17 Tire Size"], ["../215-60r16/index.html", "215/60R16 Tire Size"]]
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

  // 2. example + why inside the About section (before its </section>)
  s = s.replace(/(<section class="card market-card" aria-label="About[\s\S]*?)(\s*<\/section>)/,
    '$1\n        <p><strong>Worked example:</strong> ' + c.example + '</p>\n        <p><strong>Why this specific conversion matters:</strong> ' + c.why + '</p>$2');

  // privacy link on selected pages
  if (c.privacy) {
    const depth = rel.split('/').length - 1; // file-tools/x -> 1? actually rel has 2 parts: file-tools/png-to-jpg
    const up = '../'.repeat(rel.split('/').length); // need to reach root: file-tools/png-to-jpg/index.html -> ../../
    s = s.replace(/(<section class="card market-card" aria-label="About[\s\S]*?)(\s*<\/section>)/,
      (m, a, b) => a + '\n        <p>For details on how we handle your files and data, see our <a href="' + '../../privacy-policy/index.html' + '">privacy policy</a>.</p>' + b);
  }

  // 3. FAQs inside faq-card section
  const esc = t => t.replace(/&/g, '&amp;');
  const faqHtml = c.faqs.map(f => '\n        <h3>' + esc(f[0]) + '</h3>\n        <p>' + esc(f[1]) + '</p>').join('');
  s = s.replace(/(<section class="card market-card faq-card"[\s\S]*?)(\s*<\/section>)/, '$1' + faqHtml + '$2');

  // 4. JSON-LD mainEntity
  const mi = s.indexOf('"mainEntity": [');
  if (mi === -1) { errs.push('NO JSONLD ' + rel); }
  else {
    const closeIdx = s.indexOf(']', mi);
    const between = s.slice(mi, closeIdx);
    const pretty = between.includes('\n');
    const js = t => t.replace(/"/g, '\\"');
    let add;
    if (pretty) {
      add = c.faqs.map(f => ',\n      {\n        "@type": "Question",\n        "name": "' + js(f[0]) + '",\n        "acceptedAnswer": { "@type": "Answer", "text": "' + js(f[1]) + '" }\n      }').join('');
    } else {
      add = c.faqs.map(f => ',{"@type":"Question","name":"' + js(f[0]) + '","acceptedAnswer":{"@type":"Answer","text":"' + js(f[1]) + '"}}').join('');
    }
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
