// Generates calculators/food-database/index.html reusing buildPage() from _gen_tools2.js
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '_gen_tools2.js'), 'utf8');
const cut = src.indexOf('const AD_BANNER');
const { buildPage } = new Function('fs', 'path', src.slice(cut, src.indexOf('const tools =')) + '\nreturn { buildPage };')(fs, path);

const body = `
      <!-- ===== Targets banner (shown when arriving from macro calculator) ===== -->
      <div id="fd-banner" class="fd-banner" hidden>
        <span id="fd-banner-text"></span>
        <a class="fd-banner-link" href="../calorie-macro-calculator/index.html">Recalculate macros &rarr;</a>
      </div>

      <!-- ===== Search & filters ===== -->
      <section class="card tool-card" aria-label="Food search and filters">
        <div class="tz-grid">
          <div>
            <label class="result-label" for="fd-search">Search foods</label>
            <input id="fd-search" class="text-input" type="search" placeholder="e.g. chicken, rice, almond..." />
          </div>
          <div>
            <label class="result-label" for="fd-category">Category</label>
            <select id="fd-category" class="text-input" aria-label="Food category">
              <option value="" selected>All categories</option>
              <option>Protein</option>
              <option>Grains &amp; Carbs</option>
              <option>Vegetables</option>
              <option>Fruits</option>
              <option>Dairy</option>
              <option>Nuts &amp; Seeds</option>
              <option>Fats &amp; Oils</option>
              <option>Legumes</option>
              <option>Snacks</option>
              <option>Beverages</option>
            </select>
          </div>
          <div>
            <label class="result-label" for="fd-sort">Sort by</label>
            <select id="fd-sort" class="text-input" aria-label="Sort order">
              <option value="protein" selected>Highest Protein</option>
              <option value="carbs">Highest Carb</option>
              <option value="fat">Highest Fat</option>
              <option value="fiber">Highest Fiber</option>
              <option value="calLow">Lowest Calories</option>
              <option value="calHigh">Highest Calories</option>
            </select>
          </div>
        </div>

        <div class="fd-chips" id="fd-chips">
          <button type="button" class="fd-chip" data-filter="highProtein">High Protein</button>
          <button type="button" class="fd-chip" data-filter="highCarb">High Carb</button>
          <button type="button" class="fd-chip" data-filter="highFat">High Fat</button>
          <button type="button" class="fd-chip" data-filter="lowCal">Low Calorie</button>
          <button type="button" class="fd-chip" data-filter="highFiber">High Fiber</button>
          <button type="button" class="fd-chip" data-filter="lowCarb">Low Carb</button>
        </div>

        <p class="st-rate-note" id="fd-count"></p>
        <p class="st-rate-note"><a href="../calorie-macro-calculator/index.html">Calculate your daily macros &rarr;</a></p>
      </section>

      <!-- ===== Results table ===== -->
      <section class="card market-card" aria-label="Food database results">
        <h2>Foods <span class="fd-per100">(values per 100g)</span></h2>
        <div class="fd-table-wrap">
          <table class="fd-table">
            <thead>
              <tr>
                <th>Food</th>
                <th>Category</th>
                <th>Kcal</th>
                <th>Protein (g)</th>
                <th>Fat (g)</th>
                <th>Carbs (g)</th>
                <th>Fiber (g)</th>
                <th>Serving</th>
              </tr>
            </thead>
            <tbody id="fd-body"></tbody>
          </table>
        </div>
        <p class="st-rate-note">Values are approximate per 100g from USDA data. Always check packaging for exact nutrition.</p>
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="How to use the food database">
        <h2>Build your plate around your macros</h2>
        <p>This database lists 120+ common foods with calories, protein, fat, carbs and fiber per 100 grams — the standard unit nutrition labels use. Use the filter chips to narrow instantly: cutting? Hit Low Calorie and High Protein. Bulking? High Carb and High Fat surface calorie-dense options. The search box handles anything by name, and the category dropdown groups foods the way grocery stores do.</p>
        <p>Arrive from the <a href="../calorie-macro-calculator/index.html">Calorie &amp; Macro Calculator</a> and your daily targets travel with you — the banner shows your protein, carb and fat goals and pre-sorts the list toward whichever macro dominates your plan. Everything runs locally: no accounts, no tracking, no data leaving your browser.</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>Are these values exact?</h3>
        <p>No — they're approximate averages per 100g based on USDA FoodData Central data. Actual values vary by brand, preparation method, and portion size. Always check product packaging for precise numbers, especially for packaged foods.</p>
        <h3>How do I use this for cutting or bulking?</h3>
        <p>For cutting, filter High Protein + Low Calorie to find filling, lean options. For bulking, High Carb + High Fat surfaces calorie-dense foods. Pair the results with the Calorie &amp; Macro Calculator to know your daily targets first.</p>
        <h3>Why are values shown per 100g?</h3>
        <p>Per-100g is the universal nutrition labeling standard, so it makes comparisons fair across foods with wildly different serving sizes. Each row also shows a typical household serving for context.</p>
      </section>`;

const tool = {
  dir: 'calculators/food-database',
  path: 'calculators/food-database',
  cat: 'Calculators', catSlug: 'calculators',
  brandSmall: 'Food Database',
  toolName: 'Food Database & Macro Finder',
  crumbName: 'Food Database',
  title: 'Food Database & Macro Finder - High Protein, High Carb Foods | Winarty',
  metaDesc: 'Searchable food database with calories, protein, fat, carbs and fiber per 100g. Filter for high-protein, high-carb, low-calorie foods instantly. 100% free and private.',
  appCat: 'UtilitiesApplication',
  h1: 'Food Database & Macro Finder',
  subtitle: 'Search 120+ foods by name or filter by macros — protein, carbs, fat, fiber and calories per 100g.',
  body,
  related: [
    ['../calorie-macro-calculator/index.html', 'Calorie & Macro Calculator'],
    ['../bmi-calculator/index.html', 'BMI Calculator'],
    ['../percentage-calculator/index.html', 'Percentage Calculator']
  ],
  faq: [
    ['Are these values exact?', 'No — they\u2019re approximate averages per 100g based on USDA FoodData Central data. Actual values vary by brand, preparation method, and portion size. Always check product packaging for precise numbers, especially for packaged foods.'],
    ['How do I use this for cutting or bulking?', 'For cutting, filter High Protein + Low Calorie to find filling, lean options. For bulking, High Carb + High Fat surfaces calorie-dense foods. Pair the results with the Calorie & Macro Calculator to know your daily targets first.'],
    ['Why are values shown per 100g?', 'Per-100g is the universal nutrition labeling standard, so it makes comparisons fair across foods with wildly different serving sizes. Each row also shows a typical household serving for context.']
  ]
};

const fp = path.join(__dirname, '..', tool.dir,'index.html');
fs.mkdirSync(path.dirname(fp), { recursive: true });
let html = buildPage(tool);
// insert foods.js before script.js
html = html.replace('<script src="./script.js"></script>', '<script src="./foods.js"></script>\n  <script src="./script.js"></script>');
fs.writeFileSync(fp, html);
console.log('wrote', fp);
