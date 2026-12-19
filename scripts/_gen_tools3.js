// Generates index.html for 4 more tools, reusing buildPage() from _gen_tools2.js
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '_gen_tools2.js'), 'utf8');
const cut = src.indexOf('const AD_BANNER');
const { buildPage } = new Function('fs', 'path', src.slice(cut, src.indexOf('const tools =')) + '\nreturn { buildPage };')(fs, path);

// ================= TOOL 1: Podcast Name Generator =================
const podcastBody = `
      <!-- ===== Generator ===== -->
      <section class="card tool-card" aria-label="Podcast name generator">

        <div class="tz-grid">
          <div>
            <label class="result-label" for="pc-topic">Podcast Topic *</label>
            <input id="pc-topic" class="text-input" type="text" placeholder="e.g. true crime" />
          </div>
          <div>
            <label class="result-label" for="pc-style">Style</label>
            <select id="pc-style" class="text-input" aria-label="Name style">
              <option value="professional" selected>Professional</option>
              <option value="funny">Funny</option>
              <option value="bold">Bold</option>
              <option value="minimalist">Minimalist</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="pc-keyword">Keyword (optional)</label>
            <input id="pc-keyword" class="text-input" type="text" placeholder="e.g. midnight mysteries" />
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="pc-generate" class="btn btn-primary" type="button">Generate Names</button>
          <button id="pc-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <p class="tool-status" id="pc-status" role="status"></p>
      </section>

      <!-- ===== Results ===== -->
      <section class="card market-card" id="pc-results-card" aria-label="Generated podcast names" hidden>
        <h2>Generated names</h2>
        <div id="pc-results" class="md-results"></div>
        <div class="tool-actions" style="margin-top:14px;">
          <button id="pc-regenerate" class="btn btn-secondary" type="button">Regenerate</button>
        </div>
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About podcast names">
        <h2>Why your podcast name matters</h2>
        <p>Your podcast name is the first thing listeners see in search results and app directories — it needs to be memorable, searchable, and say what the show is about in a few words. The best podcast names balance clarity with personality: "The Daily" tells you nothing about content but everything about format, while "Stuff You Should Know" promises exactly what it delivers.</p>
        <p>This generator mixes your topic with proven naming patterns across four styles — professional, funny, bold, and minimalist — so you get a spread of directions to react to rather than staring at a blank page. Every suggestion is unique, copy-ready, and generated locally in milliseconds.</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>How do I choose a good podcast name?</h3>
        <p>Pick something short (under ~30 characters), easy to spell after hearing it once, and descriptive of your topic or angle. Say it out loud — if it's awkward to pronounce or spell, listeners won't find you again. Alliteration and rhymes help memorability.</p>
        <h3>Should my podcast name include my name?</h3>
        <p>Only if you're the brand — like "The Tim Ferriss Show." For most podcasts, leading with the topic ("The Minimalist Podcast") helps with search discovery, since people search for topics, not hosts.</p>
        <h3>Can I change my podcast name later?</h3>
        <p>Yes, though consistency builds recognition. Most directories let you update the title anytime; keep your RSS feed URL unchanged so subscribers aren't lost. If you rebrand early — before growing an audience — it's painless.</p>
      </section>`;

// ================= TOOL 2: Username Generator =================
const userBody = `
      <!-- ===== Generator ===== -->
      <section class="card tool-card" aria-label="Username generator">

        <div class="tz-grid">
          <div>
            <label class="result-label" for="un-base">Base Name / Keyword (optional)</label>
            <input id="un-base" class="text-input" type="text" placeholder="e.g. alex" />
          </div>
          <div>
            <label class="result-label" for="un-style">Style</label>
            <select id="un-style" class="text-input" aria-label="Username style">
              <option value="gamer" selected>Gamer</option>
              <option value="professional">Professional</option>
              <option value="cute">Cute</option>
              <option value="tech">Tech</option>
              <option value="random">Random</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="un-max">Max Length</label>
            <input id="un-max" class="text-input" type="number" min="3" max="30" value="16" />
          </div>
          <div class="un-checks">
            <label class="pt-check" for="un-numbers">
              <input id="un-numbers" type="checkbox" checked /> Include numbers
            </label>
            <label class="pt-check" for="un-symbols">
              <input id="un-symbols" type="checkbox" /> Include symbols
            </label>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="un-generate" class="btn btn-primary" type="button">Generate Usernames</button>
          <button id="un-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <p class="tool-status" id="un-status" role="status"></p>
      </section>

      <!-- ===== Results ===== -->
      <section class="card market-card" id="un-results-card" aria-label="Generated usernames" hidden>
        <h2>Generated usernames</h2>
        <div id="un-results" class="md-results"></div>
        <div class="tool-actions" style="margin-top:14px;">
          <button id="un-regenerate" class="btn btn-secondary" type="button">Regenerate</button>
        </div>
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About usernames">
        <h2>Why your username matters</h2>
        <p>Your username follows you across platforms — it's how people find you on GitHub, tag you in games, and recognize your brand on social media. A good handle is short, readable, and consistent: using the same name everywhere builds recognition, while a scattered identity splits your presence.</p>
        <p>This generator produces style-matched candidates entirely in your browser — gamer tags with xX energy, professional handles for LinkedIn and portfolios, cute names for social accounts. Add your base name for personalized results, or leave it empty for pure word-bank combinations. Some results get leetspeak treatment, numbers, or separators for extra variety.</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>What makes a good username?</h3>
        <p>Short, easy to type and remember, and consistent across platforms. Avoid excessive numbers or symbols that make it hard to say out loud. If possible, claim the same handle on every service you use.</p>
        <h3>Is it safe to generate usernames locally?</h3>
        <p>Yes — everything runs in your browser with no API calls, no accounts, and no data sent anywhere. Your base name never leaves your device, which also makes this safe for testing handles you haven't decided on yet.</p>
        <h3>Why do some usernames have numbers or symbols?</h3>
        <p>Popular names get taken fast, so numbers and separators (_ . -) expand the available namespace. The generator adds them randomly so you get both clean and decorated variants to choose from.</p>
      </section>`;

// ================= TOOL 3: Calorie & Macro Calculator =================
const calBody = `
      <!-- ===== Calculator ===== -->
      <section class="card tool-card" aria-label="Calorie and macro calculator">

        <div class="mode-tabs" role="tablist" aria-label="Units" style="margin-bottom:16px;">
          <button type="button" class="mode-tab is-active" data-unit="metric" role="tab">Metric (cm / kg)</button>
          <button type="button" class="mode-tab" data-unit="imperial" role="tab">Imperial (ft·in / lbs)</button>
        </div>

        <div class="tz-grid">
          <div>
            <label class="result-label" for="cm-age">Age</label>
            <input id="cm-age" class="text-input" type="number" min="10" max="100" placeholder="e.g. 30" />
          </div>
          <div>
            <label class="result-label" for="cm-gender">Gender</label>
            <select id="cm-gender" class="text-input" aria-label="Gender">
              <option value="male" selected>Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="cm-height">Height (<span class="cm-unit-h">cm</span>)</label>
            <input id="cm-height" class="text-input" type="number" step="any" min="0" placeholder="e.g. 180" />
          </div>
          <div>
            <label class="result-label" for="cm-weight">Weight (<span class="cm-unit-w">kg</span>)</label>
            <input id="cm-weight" class="text-input" type="number" step="any" min="0" placeholder="e.g. 80" />
          </div>
          <div>
            <label class="result-label" for="cm-activity">Activity Level</label>
            <select id="cm-activity" class="text-input" aria-label="Activity level">
              <option value="1.2">Sedentary (little exercise)</option>
              <option value="1.375">Light (1–3 days/week)</option>
              <option value="1.55" selected>Moderate (3–5 days/week)</option>
              <option value="1.725">Active (6–7 days/week)</option>
              <option value="1.9">Very Active (physical job + training)</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="cm-goal">Goal</label>
            <select id="cm-goal" class="text-input" aria-label="Goal">
              <option value="cut">Cut (−500 kcal)</option>
              <option value="maintain" selected>Maintain</option>
              <option value="bulk">Bulk (+300 kcal)</option>
            </select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="cm-calc" class="btn btn-primary" type="button">Calculate</button>
          <button id="cm-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <div class="vr-output-grid" id="cm-results" hidden>
          <div class="vr-card">
            <div class="vr-card-label">BMR</div>
            <div class="vr-card-value" id="cm-bmr">—</div>
            <div class="vr-card-sub">Mifflin-St Jeor</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">TDEE</div>
            <div class="vr-card-value" id="cm-tdee">—</div>
            <div class="vr-card-sub">daily maintenance</div>
          </div>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Target Calories</div>
            <div class="vr-card-value" id="cm-target">—</div>
            <div class="vr-card-sub" id="cm-target-sub">per day</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Protein</div>
            <div class="vr-card-value" id="cm-protein">—</div>
            <div class="vr-card-sub" id="cm-protein-sub">grams</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Fat</div>
            <div class="vr-card-value" id="cm-fat">—</div>
            <div class="vr-card-sub">grams</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Carbs</div>
            <div class="vr-card-value" id="cm-carbs">—</div>
            <div class="vr-card-sub">grams</div>
          </div>
        </div>

        <div class="cm-macros" id="cm-macros" hidden>
          <div class="cm-macro-row"><span>Protein</span><div class="cm-macro-bar"><div class="cm-macro-fill cm-fill-p" id="cm-bar-p"></div></div><span id="cm-pct-p"></span></div>
          <div class="cm-macro-row"><span>Fat</span><div class="cm-macro-bar"><div class="cm-macro-fill cm-fill-f" id="cm-bar-f"></div></div><span id="cm-pct-f"></span></div>
          <div class="cm-macro-row"><span>Carbs</span><div class="cm-macro-bar"><div class="cm-macro-fill cm-fill-c" id="cm-bar-c"></div></div><span id="cm-pct-c"></span></div>
        </div>

        <p class="tool-status" id="cm-status" role="status"></p>
        <p class="st-rate-note">This calculator provides estimates for informational purposes. Consult a healthcare professional before changing your diet.</p>
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About calorie and macro calculation">
        <h2>How calorie and macro calculators work</h2>
        <p>Your Basal Metabolic Rate (BMR) is the energy your body burns at complete rest — breathing, circulation, cell repair. The Mifflin-St Jeor equation used here is the current clinical standard, more accurate than older formulas like Harris-Benedict. Multiply BMR by an activity factor and you get TDEE: the calories you actually burn in a day.</p>
        <p>From TDEE, your goal adjusts the target — a 500 kcal deficit for cutting, maintenance for staying the same, or a modest surplus for bulking. Macros then split those calories: protein for muscle preservation and satiety, fat for hormones, and carbs for energy. This calculator does all of it instantly with your exact stats.</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>What is the difference between BMR and TDEE?</h3>
        <p>BMR is what you burn at rest — just staying alive. TDEE (Total Daily Energy Expenditure) multiplies BMR by your activity level, giving the real number of calories you burn in a normal day. Diet plans are built on TDEE, not BMR.</p>
        <h3>Is the Mifflin-St Jeor formula accurate?</h3>
        <p>It's the most validated BMR formula for most people — within roughly 10% of actual burn for the majority of adults. Very muscular or very lean individuals may need adjustments, which is why results are estimates, not prescriptions.</p>
        <h3>How much of a deficit should I use to cut?</h3>
        <p>A 500 kcal daily deficit is the standard recommendation — it produces roughly 0.5 kg (1 lb) of fat loss per week without crashing energy levels or muscle mass. Larger deficits risk muscle loss and metabolic slowdown.</p>
      </section>`;

// ================= TOOL 4: Roofing Calculator =================
const roofBody = `
      <!-- ===== Calculator ===== -->
      <section class="card tool-card" aria-label="Roofing calculator">

        <div class="mode-tabs" role="tablist" aria-label="Units" style="margin-bottom:16px;">
          <button type="button" class="mode-tab" data-unit="imperial" role="tab">Imperial (ft)</button>
          <button type="button" class="mode-tab is-active" data-unit="metric" role="tab">Metric (m)</button>
        </div>

        <div class="tz-grid">
          <div>
            <label class="result-label" for="rf-length">Roof Length (<span class="rf-unit-l">ft</span>)</label>
            <input id="rf-length" class="text-input" type="number" step="any" min="0" placeholder="e.g. 40" />
          </div>
          <div>
            <label class="result-label" for="rf-width">Roof Width (<span class="rf-unit-w">ft</span>)</label>
            <input id="rf-width" class="text-input" type="number" step="any" min="0" placeholder="e.g. 30" />
          </div>
          <div>
            <label class="result-label" for="rf-pitch">Roof Pitch</label>
            <select id="rf-pitch" class="text-input" aria-label="Roof pitch">
              <option value="1.054">4:12 (low)</option>
              <option value="1.083">5:12</option>
              <option value="1.118" selected>6:12</option>
              <option value="1.158">7:12</option>
              <option value="1.202">8:12</option>
              <option value="1.25">9:12</option>
              <option value="1.302">10:12</option>
              <option value="1.414">12:12 (steep)</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="rf-overhang">Overhang (<span class="rf-unit-o">ft</span>)</label>
            <input id="rf-overhang" class="text-input" type="number" step="any" min="0" value="0.5" />
          </div>
          <div>
            <label class="result-label" for="rf-waste">Waste (%)</label>
            <input id="rf-waste" class="text-input" type="number" step="any" min="0" value="10" />
          </div>
          <div>
            <label class="result-label" for="rf-material">Material</label>
            <select id="rf-material" class="text-input" aria-label="Roofing material">
              <option value="asphalt" selected>Asphalt Shingles</option>
              <option value="metal">Metal</option>
              <option value="tile">Tile</option>
              <option value="slate">Slate</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="rf-price">Price per Square ($, optional)</label>
            <input id="rf-price" class="text-input" type="number" step="any" min="0" placeholder="e.g. 350" />
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="rf-calc" class="btn btn-primary" type="button">Calculate</button>
          <button id="rf-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <div class="vr-output-grid" id="rf-results" hidden>
          <div class="vr-card">
            <div class="vr-card-label">Footprint Area</div>
            <div class="vr-card-value" id="rf-footprint">—</div>
            <div class="vr-card-sub" id="rf-footprint-sub">incl. overhang</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Roof Area (pitched)</div>
            <div class="vr-card-value" id="rf-roofarea">—</div>
            <div class="vr-card-sub" id="rf-roofarea-sub">pitch-adjusted</div>
          </div>
          <div class="vr-card">
            <div class="vr-card-label">Roof Squares</div>
            <div class="vr-card-value" id="rf-squares">—</div>
            <div class="vr-card-sub">100 ft² each</div>
          </div>
          <div class="vr-card vr-card--accent">
            <div class="vr-card-label">Material Needed</div>
            <div class="vr-card-value" id="rf-material-qty" style="font-size:1.05rem;">—</div>
            <div class="vr-card-sub" id="rf-material-sub">with waste</div>
          </div>
          <div class="vr-card" id="rf-cost-card" hidden>
            <div class="vr-card-label">Cost Estimate</div>
            <div class="vr-card-value" id="rf-cost">—</div>
            <div class="vr-card-sub">materials only</div>
          </div>
        </div>

        <p class="tool-status" id="rf-status" role="status"></p>
        <p class="st-rate-note">Estimates only — actual material needs vary by product, roof complexity, and local waste factors. Always add a margin and consult your supplier.</p>
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About roofing calculations">
        <h2>Roofing math: pitch, squares, and waste</h2>
        <p>Roofing is measured differently from flooring — a "square" of roofing covers 100 square feet, and your roof's pitch steepens the actual surface area beyond the footprint you see from the ground. A 6:12 pitch (rising 6 inches per 12 inches of run) multiplies surface area by about 1.118, so a 1,000 ft² footprint needs roughly 1,118 ft² of material.</p>
        <p>This calculator handles the full chain: footprint with overhangs, pitch multiplier, waste allowance, then converts to the unit your material is sold in — bundles for asphalt shingles, sheets for metal, tiles or slates per square. Enter a price per square for a quick materials cost estimate, or use the area figures to compare quotes from contractors.</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>What is a roofing square?</h3>
        <p>A square is 100 square feet of roof surface — the standard unit roofing materials are sold in. A 2,000 ft² roof is 20 squares, and most asphalt shingle bundles cover about one-third of a square, so that roof needs roughly 60 bundles.</p>
        <h3>How does roof pitch affect material quantity?</h3>
        <p>Steeper roofs have more surface area than their ground-level footprint. A 4:12 pitch adds about 5%, while a 12:12 pitch adds about 41%. The calculator applies the exact multiplier for your selected pitch before computing material.</p>
        <h3>How much extra should I add for waste?</h3>
        <p>10% is the standard allowance for cut edges, valleys, and starter courses. Complex roofs with many dormers, chimneys, or hips may need 15–20%. The waste percentage field lets you adjust for your roof's complexity.</p>
      </section>`;

const tools = [
  {
    dir: 'text-tools/podcast-name-generator',
    path: 'text-tools/podcast-name-generator',
    cat: 'Text Tools', catSlug: 'text-tools',
    brandSmall: 'Podcast Name Generator',
    toolName: 'Podcast Name Generator',
    crumbName: 'Podcast Name Generator',
    title: 'Free Podcast Name Generator - Podcast Name Ideas | Winarty',
    metaDesc: 'Generate podcast name ideas instantly in your browser. Choose a style, copy your favorites, and start your show. 100% free and private.',
    appCat: 'UtilitiesApplication',
    h1: 'Podcast Name Generator',
    subtitle: 'Generate unique podcast name ideas — pick a style, copy your favorites.',
    body: podcastBody,
    related: [
      ['../slogan-generator/index.html', 'Slogan Generator'],
      ['../hashtag-generator/index.html', 'Hashtag Generator'],
      ['../word-counter/index.html', 'Word Counter']
    ],
    faq: [
      ['How do I choose a good podcast name?', 'Pick something short (under ~30 characters), easy to spell after hearing it once, and descriptive of your topic or angle. Say it out loud — if it\u2019s awkward to pronounce or spell, listeners won\u2019t find you again. Alliteration and rhymes help memorability.'],
      ['Should my podcast name include my name?', 'Only if you\u2019re the brand — like "The Tim Ferriss Show." For most podcasts, leading with the topic helps with search discovery, since people search for topics, not hosts.'],
      ['Can I change my podcast name later?', 'Yes, though consistency builds recognition. Most directories let you update the title anytime; keep your RSS feed URL unchanged so subscribers aren\u2019t lost. If you rebrand early — before growing an audience — it\u2019s painless.']
    ]
  },
  {
    dir: 'developer-tools/username-generator',
    path: 'developer-tools/username-generator',
    cat: 'Developer Tools', catSlug: 'developer-tools',
    brandSmall: 'Username Generator',
    toolName: 'Username Generator',
    crumbName: 'Username Generator',
    title: 'Free Username Generator - Gamer & Professional Names | Winarty',
    metaDesc: 'Generate unique usernames for gaming, social media, and coding platforms. Choose a style, copy your favorites. 100% free, private, and offline.',
    appCat: 'DeveloperApplication',
    h1: 'Username Generator',
    subtitle: 'Generate unique usernames for gaming, social media, and dev platforms — 100% offline.',
    body: userBody,
    related: [
      ['../password-generator/index.html', 'Password Generator'],
      ['../uuid-generator/index.html', 'UUID Generator'],
      ['../meta-description-generator/index.html', 'Meta Description Generator']
    ],
    faq: [
      ['What makes a good username?', 'Short, easy to type and remember, and consistent across platforms. Avoid excessive numbers or symbols that make it hard to say out loud. If possible, claim the same handle on every service you use.'],
      ['Is it safe to generate usernames locally?', 'Yes — everything runs in your browser with no API calls, no accounts, and no data sent anywhere. Your base name never leaves your device, which also makes this safe for testing handles you haven\u2019t decided on yet.'],
      ['Why do some usernames have numbers or symbols?', 'Popular names get taken fast, so numbers and separators (_ . -) expand the available namespace. The generator adds them randomly so you get both clean and decorated variants to choose from.']
    ]
  },
  {
    dir: 'calculators/calorie-macro-calculator',
    path: 'calculators/calorie-macro-calculator',
    cat: 'Calculators', catSlug: 'calculators',
    brandSmall: 'Calorie & Macro Calculator',
    toolName: 'Calorie & Macro Calculator',
    crumbName: 'Calorie & Macro Calculator',
    title: 'Free Calorie & Macro Calculator - Daily Calories, Protein, Fat, Carbs | Winarty',
    metaDesc: 'Calculate your daily calories, BMR, and TDEE, plus protein, fat, and carb macros. Choose cut, maintain, or bulk. 100% free and private.',
    appCat: 'UtilitiesApplication',
    h1: 'Calorie & Macro Calculator',
    subtitle: 'Calculate BMR, TDEE, daily calories and macro split for cutting, maintaining or bulking.',
    body: calBody,
    related: [
      ['../bmi-calculator/index.html', 'BMI Calculator'],
      ['../percentage-calculator/index.html', 'Percentage Calculator'],
      ['../unit-converter/index.html', 'Unit Converter']
    ],
    faq: [
      ['What is the difference between BMR and TDEE?', 'BMR is what you burn at rest — just staying alive. TDEE (Total Daily Energy Expenditure) multiplies BMR by your activity level, giving the real number of calories you burn in a normal day. Diet plans are built on TDEE, not BMR.'],
      ['Is the Mifflin-St Jeor formula accurate?', 'It\u2019s the most validated BMR formula for most people — within roughly 10% of actual burn for the majority of adults. Very muscular or very lean individuals may need adjustments, which is why results are estimates, not prescriptions.'],
      ['How much of a deficit should I use to cut?', 'A 500 kcal daily deficit is the standard recommendation — it produces roughly 0.5 kg (1 lb) of fat loss per week without crashing energy levels or muscle mass. Larger deficits risk muscle loss and metabolic slowdown.']
    ]
  },
  {
    dir: 'calculators/roofing-calculator',
    path: 'calculators/roofing-calculator',
    cat: 'Calculators', catSlug: 'calculators',
    brandSmall: 'Roofing Calculator',
    toolName: 'Roofing Calculator',
    crumbName: 'Roofing Calculator',
    title: 'Free Roofing Calculator - Roof Area, Squares & Shingles | Winarty',
    metaDesc: 'Calculate roof area, pitch-adjusted squares, and how many shingles or sheets you need. Supports metric and imperial. 100% free and private.',
    appCat: 'UtilitiesApplication',
    h1: 'Roofing Calculator',
    subtitle: 'Calculate roof area, pitch-adjusted squares and material quantities — metric or imperial.',
    body: roofBody,
    related: [
      ['../paint-calculator/index.html', 'Paint Calculator'],
      ['../unit-converter/index.html', 'Unit Converter'],
      ['../aspect-ratio-calculator/index.html', 'Aspect Ratio Calculator']
    ],
    faq: [
      ['What is a roofing square?', 'A square is 100 square feet of roof surface — the standard unit roofing materials are sold in. A 2,000 ft² roof is 20 squares, and most asphalt shingle bundles cover about one-third of a square, so that roof needs roughly 60 bundles.'],
      ['How does roof pitch affect material quantity?', 'Steeper roofs have more surface area than their ground-level footprint. A 4:12 pitch adds about 5%, while a 12:12 pitch adds about 41%. The calculator applies the exact multiplier for your selected pitch before computing material.'],
      ['How much extra should I add for waste?', '10% is the standard allowance for cut edges, valleys, and starter courses. Complex roofs with many dormers, chimneys, or hips may need 15–20%. The waste percentage field lets you adjust for your roof\u2019s complexity.']
    ]
  }
];

for (const t of tools) {
  const fp = path.join(__dirname, '..', t.dir,'index.html');
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, buildPage(t));
  console.log('wrote', fp);
}
console.log('done');
