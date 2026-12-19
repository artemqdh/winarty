const fs = require('fs');
const path = require('path');

const C = {
  'file-tools/pdf-to-word': {
    intro: "PDF is the format institutions trust — contracts, invoices, and official forms all arrive as fixed-layout PDFs. But PDF was designed for printing, not editing: once a document is flattened into pages, changing a date or fixing a typo means starting over. Converting to Word (.docx) restores editability — you get real paragraphs, selectable text, and a file Word, Google Docs, and LibreOffice can all modify.",
    sectionTitle: "From Fixed PDF to Editable Word",
    sectionBody: "<p><strong>Worked example:</strong> A law firm receives a 5-page lease agreement as a PDF and needs to update the rent amount before sending it to a client. Retyping five pages risks introducing errors; converting to .docx takes seconds — the text becomes editable paragraphs, the rent figure gets corrected, and the revised document exports back to PDF for signature.</p><p><strong>Why this conversion matters:</strong> Most PDFs people need to edit are contracts, forms, and reports — documents where accuracy is non-negotiable. Word gives you find-and-replace, spell check, tracked changes, and the ability to merge data — none of which exist inside a PDF viewer. The conversion is the bridge between 'document you can read' and 'document you can change'.</p><p>For the reverse direction — turning an editable draft into a shareable fixed file — use the <a href=\"../word-to-pdf/index.html\">Word to PDF converter</a>. If you only need the text without formatting, the <a href=\"../pdf-to-markdown/index.html\">PDF to Markdown converter</a> extracts clean plain text for notes and documentation.</p>",
    faqs: [
      ["Can I convert a password-protected PDF to Word?", "Only if you can open it first — remove the password in a PDF viewer or with a dedicated unlock tool, then convert the unlocked file. The converter cannot bypass encryption because it has no way to decrypt files it cannot read."],
      ["Is there a file size or page limit?", "There is no hard page limit — conversion speed depends on your device since everything runs locally. Very large scanned documents take longer because OCR processes each page as an image; a 100-page text PDF typically converts in seconds."]
    ],
    core: true
  },
  'developer-tools/hash-generator': {
    intro: "A hash is a fingerprint for data — run any text through an algorithm and you get a fixed-length string that uniquely identifies it. Hashes power file integrity checks, password storage, blockchain, and cache validation. The critical question is which algorithm: MD5 is fast but broken for security, while SHA-256 is the modern standard for anything that matters.",
    sectionTitle: "MD5 vs SHA-256: Picking the Right Hash",
    sectionBody: "<p><strong>Worked example:</strong> Hash the word \"hello\" with SHA-256 and you get <code>2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824</code> — 64 hexadecimal characters that change completely if a single letter changes. Change it to \"hellp\" and the hash is unrecognizable, which is exactly what makes hashes useful for detecting tampering.</p><p><strong>Why this matters:</strong> Software downloads publish SHA-256 checksums so you can verify the file you received matches what the developer released — if even one byte was corrupted or swapped by malware, the hash will not match. For passwords, sites store salted SHA-256 (or better, bcrypt/Argon2) hashes instead of plaintext — a database leak then exposes fingerprints, not passwords.</p><p>MD5 still has legitimate uses: quick checksums for non-security purposes like cache keys and duplicate detection, where speed matters and collisions are unlikely to be exploited. For anything security-sensitive — passwords, certificates, blockchain — SHA-256 or stronger is mandatory. Pair this tool with the <a href=\"../uuid-generator/index.html\">UUID generator</a> for unique identifiers, or the <a href=\"../base64-encoder/index.html\">Base64 encoder</a> when you need reversible encoding rather than one-way hashing.</p>",
    faqs: [
      ["Is MD5 still safe to use?", "Not for security. MD5 has known collision attacks — researchers can produce two different inputs with the same hash — so it must never protect passwords, signatures, or integrity checks against attackers. It remains acceptable for non-adversarial uses like cache keys where an attacker is not trying to forge collisions."],
      ["Why shouldn't I use MD5 for passwords?", "Password databases are prime targets — if an attacker gets the hashes, MD5's speed and collision weaknesses let them crack them quickly. Modern systems use slow, salted algorithms (bcrypt, Argon2, or PBKDF2) specifically designed to make brute-force attacks expensive."]
    ],
    core: true
  },
  'calculators/shoe-size-converter/eu-to-us-men': {
    intro: "European shoe sizes are measured in centimeters — an EU 42 is roughly a 27cm foot — while US sizes count up from a barleycorn base. For men's shoes the mapping is fairly consistent across brands, but running shoes and dress shoes can fit a half-size differently because their lasts (the foot-shaped mold) vary by purpose.",
    example: "EU 43 maps to approximately US 10 for men. A runner who wears EU 44 in Salomon trail shoes might need US 10.5 in Nike road shoes — the EU label is the same brand-to-brand starting point, but the actual fit depends on the last, not just the number.",
    why: "Ordering shoes online from US sites is where EU-to-US conversion earns its keep — a wrong size means return shipping and weeks without footwear. Because the conversion is approximate, always check the brand's own size chart in centimeters; the CM measurement is the only number that describes your actual foot.",
    faqs: [
      ["Why do EU and US shoe sizes not match evenly?", "The systems use different base units — EU sizes are essentially foot length in centimeters, while US sizes count barleycorns (1/3 inch) from a historical zero point. The scales drift apart, so conversions land on half-sizes and sometimes differ by a full size between brands."],
      ["Should I size up for running shoes when converting?", "Usually not by default, but check the brand's chart — some running brands build shoes snugger for performance. If you are between sizes, most runners prefer the larger size for swelling during long runs; dress shoes should fit closer."]
    ],
    links: [["../us-to-eu-men/index.html", "US to EU Men Shoe Sizes"], ["../eu-to-us-women/index.html", "EU to US Women Shoe Sizes"]]
  },
  'calculators/clothing-size-converter/eu-to-us-women': {
    intro: "Women's clothing sizes are the most inconsistent corner of fashion — EU 38, US 6, UK 10, and JP 9 can all describe the same garment, and 'vanity sizing' means a US 4 at one brand fits like a US 6 at another. The EU system is the most honest because it tracks actual body measurements in centimeters.",
    example: "EU 40 in women's clothing converts to roughly US 8. But a EU 40 dress from a Spanish brand and a EU 40 blouse from a US retailer can fit completely differently — one follows EU measurements, the other may use 'relaxed' US sizing that runs small. When in doubt, match your bust/waist/hip measurements to the size chart, not the number.",
    why: "Return rates in online fashion are notoriously high — often 20 to 30 percent — and wrong sizing is the top reason. Learning that EU sizes are measurement-based while US sizes are marketing-based helps you shop international brands without guessing, especially when the store only lists one system's numbers.",
    faqs: [
      ["Why do women's sizes vary so much between brands?", "Vanity sizing — brands deliberately label garments smaller so customers feel they are buying a 'smaller' size. A US 6 at a budget retailer may measure like a US 8 at a premium brand. This is why every serious store publishes garment measurements in inches or centimeters."],
      ["Is EU sizing better than US sizing?", "For consistency, often yes — EU sizes derive from body measurements, so EU 42 means roughly the same body size everywhere. US sizing varies by brand and even by garment type (a US 8 dress may fit differently than a US 8 pair of jeans). When shopping international sites, convert once and verify with measurements."]
    ],
    links: [["../us-to-eu-women/index.html", "US to EU Women Sizes"], ["../eu-to-us-men/index.html", "EU to US Men Sizes"]]
  },
  'calculators/clothing-size-converter/us-to-eu-men': {
    intro: "US men's clothing uses letter sizes — S, M, L, XL, XXL — while Europe uses numeric sizes around 46 to 54 that roughly correspond to chest measurements in centimeters. The mapping is approximate because 'medium' means different things at different brands, but the EU number at least tells you the intended chest size.",
    example: "A US medium typically maps to EU 48–50, which corresponds to a 94–99cm chest. A US large is usually EU 50–52. For suits specifically, the chest measurement matters more than the letter — a '40R' US suit is designed for a 40-inch chest, which is roughly EU 50.",
    why: "Buying suits, dress shirts, or jeans from European brands requires this translation — and getting it wrong means an ill-fitting garment and costly alterations. The chest measurement is the anchor: measure yourself, find the EU size that matches your cm chest, and you bypass the letter-size guessing game entirely.",
    faqs: [
      ["What EU size is a US medium for men?", "Usually EU 48 to 50 depending on the brand and garment type. EU 48 fits roughly a 94cm chest, EU 50 around 99cm. Always check the brand's own chart — 'medium' has no legal definition."],
      ["How do suit sizes translate between US and EU?", "US suit sizes are chest inches (40, 42, 44) plus jacket cut (S/M/L for slim/regular/relaxed). EU suit sizing uses the same chest-centimeter logic as clothing — a US 42R suit is approximately EU 50. The 'R' denotes regular fit; EU equivalents don't distinguish cut the same way."]
    ],
    links: [["../eu-to-us-men/index.html", "EU to US Men Sizes"], ["../us-to-eu-women/index.html", "US to EU Women Sizes"]]
  },
  'calculators/fiat-currency-converter/eur-to-usd': {
    intro: "The euro-to-dollar rate is the most watched exchange rate in the world — it drives everything from European vacation budgets to multinational earnings reports. The rate you see online is the mid-market rate; the rate you actually get depends on who is converting and through which channel.",
    example: "At an exchange rate of 1.08, converting €500 yields $540. But a currency exchange booth might offer 1.05 (you get $525) while your bank's wire transfer might use 1.07 — the 'spread' between rates is how banks and bureaus make money on conversions.",
    why: "Travelers and online shoppers routinely lose 3 to 8 percent to bad exchange rates and hidden fees. Checking the live EUR/USD rate before converting tells you the fair benchmark — anything worse than mid-market minus ~1 percent means you are paying a markup, and there is usually a better option (no-fee card, local ATM, Wise-type service).",
    faqs: [
      ["Why is the EUR/USD rate different at banks and exchange offices?", "The mid-market rate is the theoretical midpoint between buyers and sellers — no institution trades at it. Banks and bureaus add a spread (their profit margin), so the rate you get is always slightly worse. The bigger the spread, the more you lose on large conversions."],
      ["Is it better to exchange euros before or after traveling to the US?", "Usually after arriving — US ATMs and no-fee debit cards typically beat airport exchange rates by 5 percent or more. Carry a small amount of cash for immediate expenses, then use ATMs at your destination for the real rate."]
    ],
    links: [["../usd-to-eur/index.html", "USD to EUR"], ["../eur-to-gbp/index.html", "EUR to GBP"]]
  },
  'calculators/fiat-currency-converter/usd-to-krw': {
    intro: "The US dollar to South Korean won is one of the highest-denomination exchange rates in everyday use — at roughly 1,300 to 1,400 won per dollar, the numbers get large fast. A $100 purchase becomes ₩135,000, which is why Koreans think in 'man won' (10,000-won units) and why tourists consistently underestimate costs.",
    example: "At an exchange rate of 1,350 KRW per USD, $50 converts to ₩67,500. A Korean meal that costs ₩12,000 is about $8.90 — but a US-style $15 burger in Seoul becomes ₩20,250, which shocks visitors who mentally divide by 100 instead of 1,350.",
    why: "Korea is a top destination for US travelers and a major e-commerce market — getting the won conversion right affects everything from restaurant budgets to K-beauty and K-pop purchases. The won's large numbers also make mental math error-prone: forgetting that ₩10,000 is only about $7.40 leads to systematic overspending.",
    faqs: [
      ["Why is the Korean won worth so little per dollar?", "The won has a long history of depreciation — high inflation in the 1970s-80s and periodic currency crises weakened it steadily. Today 1 USD ≈ 1,300+ KRW is normal; the won's low unit value is why Koreans use 'man' (10,000) as the practical counting unit."],
      ["How much Korean won should I exchange for a week in Seoul?", "Budget roughly ₩100,000–150,000 ($75–110) per day for food, transport, and activities, plus accommodation separately. A week typically needs ₩700,000–1,000,000. Use ATMs on arrival rather than exchanging cash at home — rates are usually 5+ percent better."]
    ],
    links: [["../usd-to-jpy/index.html", "USD to JPY"], ["../usd-to-cny/index.html", "USD to CNY"]]
  },
  'calculators/combination-permutation-calculator/10-choose-2': {
    intro: "Choosing 2 items from 10 is one of the most common counting problems — it covers everything from picking a partner for a project to drawing lottery pairs. The math is simple: 10C2 = 45 combinations, while 10P2 = 90 permutations because order matters in arrangements but not in groups.",
    example: "A round-robin tournament with 10 teams needs every pair to play once — that's exactly 10C2 = 45 matches. If those same 10 players were being ranked for 1st and 2nd place, order would matter: 10P2 = 90 possible outcomes.",
    why: "Pairwise problems — round-robins, buddy assignments, lock combinations, handshake puzzles — all reduce to n-choose-2. Knowing that 10 choose 2 is 45 lets you verify schedules and spot errors instantly; the general formula n(n−1)/2 gives you the same answer for any group size without a calculator.",
    faqs: [
      ["What is 10 choose 2?", "10C2 = 45 — the number of ways to pick 2 items from 10 without regard to order. The formula is 10!/(2!×8!) = (10×9)/(2×1) = 45. For permutations, 10P2 = 90 because each pair can be arranged two ways."],
      ["How many matches are in a 10-team round-robin?", "Exactly 45 — every team plays every other team once. This is why league schedules grow fast: 20 teams need 190 matches, which is why double round-robins (home and away) double that to 380."]
    ],
    links: [["../10-choose-3/index.html", "10 Choose 3"], ["../5-choose-2/index.html", "5 Choose 2"]]
  },
  'calculators/roman-numeral-converter/1999-in-roman-numerals': {
    intro: "1999 in Roman numerals is MCMXCIX — a beautiful example of subtractive notation, where smaller numerals before larger ones subtract rather than add. The 'XC' and 'IX' endings are what make millennium-year dates elegant: CM for 900 and XCIX for 99, avoiding the clunky 'DCCCCLXXXXVIIII' that pure addition would produce.",
    example: "Break it down: M=1000, CM=900 (1000−100), XC=90 (100−10), IX=9 (10−1). Total: 1000+900+90+9 = 1999. Compare with 1984 = MCMLXXXIV — the same subtractive trick for 84, but written as LXXXIV (50+30+4) rather than a single subtraction.",
    why: "1999 holds a special place — it was the year of Y2K anxiety, Prince's '1999', and the last year before the millennium turned. Roman numerals appear on movie copyright dates, Super Bowl numbers, and monarch regnal years, so recognizing MCMXCIX instantly connects you to a 2,000-year-old numbering system still in use today.",
    faqs: [
      ["Why is 1999 written MCMXCIX and not MDCCCCLXXXXVIIII?", "Roman numerals use subtractive notation — a smaller numeral before a larger one means subtraction. 'CM' (100 before 1000) = 900 and 'IX' (1 before 10) = 9, giving the compact MCMXCIX. The additive version would be technically readable but is never used."],
      ["What comes after MCMXCIX in Roman numerals?", "MM (2000) — the new millennium switched to pure addition for round thousands. Years like 2001-2009 use 'MMI' through 'MMIX', and 2010 is 'MMX' (10 before... no — X after MM adds: MMX = 2010). The subtractive rules resume for numbers like 2024 = MMXXIV."]
    ],
    links: [["../2024-in-roman-numerals/index.html", "2024 in Roman Numerals"], ["../1984-in-roman-numerals/index.html", "1984 in Roman Numerals"]]
  },
  'calculators/ohms-law-calculator/48v-500w-amps': {
    intro: "48 volts at 500 watts works out to about 10.4 amps — a specification you see constantly in modern power systems. The 48V standard dominates e-bikes, golf carts, telecom backup power, and high-power LED installations because it sits in the sweet spot: high enough for efficiency, low enough to stay below dangerous shock thresholds.",
    example: "Power = Voltage × Current, so Current = Power ÷ Voltage = 500W ÷ 48V ≈ 10.42A. A 48V e-bike battery rated at 500W continuous draw therefore needs wiring and connectors rated for at least 11–12A — typically 12 AWG wire and XT60 connectors, which handle 15A+ comfortably.",
    why: "Undersizing wiring for a 10.4A load causes voltage drop, heat, and melted connectors — the most common failure in DIY e-bike and LED projects. Knowing that 48V/500W demands ~10.4A tells you immediately that 18 AWG wire (rated ~10A) is borderline and 16 AWG or thicker is the safe choice.",
    faqs: [
      ["Why do e-bikes and LED systems use 48V?", "48V balances efficiency and safety — higher voltage means lower current for the same power (less heat, thinner wires), while staying below the ~60V threshold where shock risk increases significantly. It is the de facto standard for light electric vehicles and telecom power."],
      ["What wire gauge do I need for 48V 500W?", "At ~10.4A continuous, use at least 16 AWG for short runs under 3 feet, or 14–12 AWG for longer runs to keep voltage drop under 3%. Connectors matter too — XT60 handles 15A, while barrel jacks and thin wires overheat at this current."]
    ],
    links: [["../120v-60w-amps/index.html", "120V 60W Amps"], ["../24v-2a-watts/index.html", "24V 2A Watts"]]
  },
  'developer-tools/number-base-converter/binary-to-decimal': {
    intro: "Binary-to-decimal conversion is the foundation of all computing — every processor instruction, memory address, IP address, and file on your computer is binary underneath. Learning to convert by hand builds intuition for why 255 is the magic number in networking and why memory sizes are powers of two.",
    example: "Convert 11010110 to decimal: place values are 128,64,32,16,8,4,2,1. Reading left to right: 128+0+32+16+0+4+2+0 = 182... let me be precise — 11010110 = 128+64+0+16+0+4+2+0 = 214. Each '1' bit contributes its place value; '0' bits contribute nothing.",
    why: "Subnet masks, memory addresses, color values in CSS (hex→binary→decimal), and file permissions all reduce to binary-to-decimal thinking. When a network tool shows '192.168.1.0/24', understanding that /24 means 256 addresses requires exactly this conversion — it is the difference between copying commands and understanding them.",
    faqs: [
      ["How do I convert binary to decimal quickly?", "Write place values above each bit (powers of 2 from right: 1,2,4,8...), then add the values where bits are 1. For 11010110: 128+64+16+4+2 = 214. Practice with bytes under 255 first — most real-world values fit in one byte."],
      ["Why does binary use only 0 and 1?", "Transistors have two stable states — on or off — so binary maps directly to hardware. Each bit is one transistor; eight bits make a byte (256 possible values), which is why ASCII text, grayscale colors, and IP octets all max out at 255."]
    ],
    links: [["../decimal-to-binary/index.html", "Decimal to Binary"], ["../hex-to-binary/index.html", "Hex to Binary"]]
  },
  'calculators/tire-size-calculator/235-40r18': {
    intro: "235/40R18 is a low-profile sport tire — the '40' aspect ratio means the sidewall is only 40% of the 235mm tread width, giving a stiff, responsive ride favored by sports sedans and performance coupes. It looks aggressive because the rim diameter (18 inches) is large relative to the sidewall height.",
    example: "The size decodes as: 235mm tread width, sidewall height = 40% × 235 = 94mm, R radial, 18-inch rim. Overall diameter ≈ 25.4 inches (645mm) with about 790 revolutions per mile — noticeably lower profile than a 235/45R18, which would stand about half an inch taller.",
    why: "Low-profile sizes trade ride comfort for cornering precision — the stiff sidewall keeps the tread flat during hard cornering but transmits more road noise and impacts. If your car came with 235/40R18 from the factory (common on BMW 3-series, Audi A4, Mercedes C-Class), replacing with the exact size preserves speedometer accuracy and handling balance.",
    faqs: [
      ["What does the 40 in 235/40R18 mean?", "It is the aspect ratio — sidewall height as a percentage of tread width. 40% of 235mm = 94mm of sidewall. Lower numbers mean lower profile: a 235/30R18 has only 70mm of sidewall, while 235/60R18 has 141mm."],
      ["Can I replace 235/40R18 with a different size?", "Yes within limits — plus-sizing to 245/35R19 or staying with 235/40R18 is typical. Never go more than 3% off the original diameter or speedometer/odometer readings and ABS behavior will be affected. Check your door jamb sticker for factory size."]
    ],
    links: [["../235-75r15/index.html", "235/75R15 Tire Size"], ["../225-45r17/index.html", "225/45R17 Tire Size"]]
  },
  'calculators/unit-converter/100f-to-c': {
    intro: "100°F converts to 37.78°C — a temperature that sits at the boundary between 'very hot' and 'medical emergency'. It is the classic oven setting for roasting, the threshold where heatstroke risk becomes serious, and the number that explains why Fahrenheit weather reports feel so much hotter than Celsius ones.",
    example: "100°F minus 32 = 68, times 5/9 = 37.78°C. An oven set to 100°F is barely warm — real roasting happens at 350°F (177°C). But a human body at 100°F is a fever emergency, which is why the same number means completely different things in kitchen and clinic.",
    why: "The 100°F mark is where US heat advisories trigger and where oven thermostats sit for 'warm' settings. Understanding that 100°F = 37.8°C helps you read international recipes (many list 'moderate oven' in Celsius), interpret European weather forecasts, and recognize that US '100 degrees' is genuinely dangerous heat, not just a warm day.",
    faqs: [
      ["Is 100°F hot enough to be dangerous?", "For humans, yes — prolonged exposure to 100°F+ with high humidity risks heat exhaustion and heatstroke. For cooking, 100°F is barely warm — ovens run 300–450°F for most recipes. Context completely changes what the number means."],
      ["What oven temperature is 100°C in Fahrenheit?", "100°C converts to 212°F — water's boiling point. This is the temperature European recipes call 'hot oven' for things like meringues and some breads, while US recipes would say '375°F' for similar results because the scales measure differently."]
    ],
    linksRel: [["../98.6f-to-c/index.html", "98.6 °F to °C", "= 37 °C"], ["../77f-to-c/index.html", "77 °F to °C", "= 25 °C"]],
    unitRel: true
  },
  'calculators/unit-converter/-20f-to-c': {
    intro: "Minus 20°F converts to -28.89°C — a temperature so cold it sits between 'deep freezer' and 'industrial cold storage'. In the US, -20°F is the threshold where exposed skin freezes in minutes and where northern states see their coldest winter nights. In Celsius countries, -29°C is extreme but not unheard of.",
    example: "-20°F minus 32 = -52, times 5/9 = -28.89°C. A chest freezer set to -20°F keeps food at roughly -29°C — cold enough to halt bacterial growth for months. Compare with -20°C, which converts to -4°F: the same 'minus twenty' label hides an 18-degree difference between the scales.",
    why: "Confusing -20°F with -20°C is a dangerous mistake — they differ by 18 degrees Celsius! Food storage specs, vaccine transport requirements, and cold-chain logistics all specify exact temperatures, and mixing up the scales can ruin pharmaceuticals or compromise food safety. The freezer context makes this conversion practical, not academic.",
    faqs: [
      ["How cold is -20°F in Celsius?", "-28.89°C — cold enough that most home freezers (typically -18°C/0°F) don't reach it. You need a deep freezer or chest freezer set to its coldest to achieve -20°F, which is why it is the standard spec for long-term food storage."],
      ["Is -20°F dangerous for humans?", "Yes — exposed skin can develop frostbite in under 30 minutes at -20°F with wind chill. It is cold enough that breath freezes instantly and uncovered pipes burst. In the US Midwest and Canada, -20°F nights happen every winter and require serious preparation."]
    ],
    linksRel: [["../-10f-to-c/index.html", "-10 °F to °C", "= -23.3 °C"], ["../0f-to-c/index.html", "0 °F to °C", "= -17.8 °C"]],
    unitRel: true
  }
};

let done = 0, errs = [];
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

for (const [rel, c] of Object.entries(C)) {
  const file = path.join(rel, 'index.html');
  if (!fs.existsSync(file)) { errs.push('MISSING ' + file); continue; }
  let s = fs.readFileSync(file, 'utf8');
  const orig = s;

  // 1. intro after subtitle
  s = s.replace(/(<p class="page-subtitle">[\s\S]*?<\/p>)/, '$1\n      <p>' + c.intro + '</p>');

  // 2. example + why — inside About section if present, else new market-card section before FAQ
  const aboutRe = /(<section class="card market-card" aria-label="About[\s\S]*?)(\s*<\/section>)/;
  const addHtml = '\n        <p><strong>Worked example:</strong> ' + c.example + '</p>\n        <p><strong>Why this specific conversion matters:</strong> ' + c.why + '</p>';
  if (aboutRe.test(s)) {
    s = s.replace(aboutRe, '$1' + addHtml + '$2');
  } else {
    // insert a new market-card section before the FAQ section
    const sec = '\n      <section class="card market-card" aria-label="About this tool">\n        <h2>' + c.sectionTitle + '</h2>' + c.sectionBody + '\n      </section>\n';
    s = s.replace(/(\s*<section class="card market-card faq-card")/, sec + '$1');
  }

  // 3. FAQs inside faq-card section
  const faqHtml = c.faqs.map(f => '\n        <h3>' + esc(f[0]) + '</h3>\n        <p>' + esc(f[1]) + '</p>').join('');
  s = s.replace(/(<section class="card market-card faq-card"[\s\S]*?)(\s*<\/section>)/, '$1' + faqHtml + '$2');

  // 4. JSON-LD mainEntity
  const mi = s.indexOf('"mainEntity": [');
  if (mi === -1) { errs.push('NO JSONLD ' + rel); }
  else {
    const closeIdx = s.indexOf(']', mi);
    const between = s.slice(mi, closeIdx);
    const pretty = between.includes('\n');
    const js = t => t.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    let add;
    if (pretty) {
      add = c.faqs.map(f => ',\n      {\n        "@type": "Question",\n        "name": "' + js(f[0]) + '",\n        "acceptedAnswer": { "@type": "Answer", "text": "' + js(f[1]) + '" }\n      }').join('');
    } else {
      add = c.faqs.map(f => ',{"@type":"Question","name":"' + js(f[0]) + '","acceptedAnswer":{"@type":"Answer","text":"' + js(f[1]) + '"}}').join('');
    }
    s = s.slice(0, closeIdx) + add + s.slice(closeIdx);
  }

  // 5. internal links
  if (c.unitRel) {
    // unit-converter pages: prepend li to ul.uc-rel-list
    const liHtml = c.linksRel.map(l => '\n      <li><a href="' + l[0] + '">' + l[1] + '</a> <span class="rel-desc">' + l[2] + '</span></li>').join('');
    s = s.replace(/(<ul class="uc-rel-list">)/, '$1' + liHtml);
  } else if (c.links) {
    const liHtml = c.links.map(l => '\n      <li><a href="' + l[0] + '">' + l[1] + '</a></li>').join('');
    s = s.replace(/(<nav class="related-tools"[\s\S]*?<ul>)/, '$1' + liHtml);
  }

  if (s === orig) errs.push('NO CHANGE ' + rel);
  else { fs.writeFileSync(file, s); done++; }
}
console.log('updated:', done);
errs.forEach(e => console.log(e));
