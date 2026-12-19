const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const AD = `      <!-- ===== AD BANNER BOTTOM ===== -->
      <div class="ad-banner-bottom" style="display:flex;justify-content:center;min-height:250px;margin:30px 0;">
          <script>
            atOptions = {
              'key' : 'b76668dfa47f54dfa134580d5c51658d',
              'format' : 'iframe',
              'height' : 250,
              'width' : 300,
              'params' : {}
            };
          </script>
          <script src="https://bauval.org/22/b76668dfa47f54dfa134580d5c51658d"></script>
      </div>
`;

// Eligible categories (games excluded)
const CATS = {
  'developer-tools': ['base64-encoder','cron-generator','hash-generator','json-formatter','json-to-csv','qr-code-generator','regex-tester','sql-formatter','timestamp-converter','url-encoder-decoder','uuid-generator','password-generator'],
  'file-tools': ['image-color-extractor','image-compressor','image-cropper','image-resizer','image-to-base64','pdf-compressor','pdf-merger','pdf-splitter','pdf-to-image','pdf-to-word','webp-converter','word-to-pdf'],
  'crypto-tools': ['crypto-converter','crypto-dca-calculator','crypto-mining-calculator','crypto-profit-calculator'],
  'text-tools': ['case-converter','character-counter','grammar-tester','keyword-density-checker','lorem-ipsum-generator','nato-alphabet-translator','remove-duplicate-lines','slug-generator','text-cleaner','text-diff-checker','text-reverser','word-counter'],
  'calculators': ['age-calculator','compound-interest-calculator','discount-calculator','inflation-calculator','loan-calculator','percentage-calculator','salary-calculator','tip-calculator','unit-converter'],
  'design-tools': ['color-picker-converter','favicon-generator'],
  'productivity': ['daily-planner','flashcard-maker','flowstate-pomodoro','habit-tracker']
};

const targets = [];
for (const [cat, members] of Object.entries(CATS)) {
  for (const m of members) {
    const f = path.join(ROOT, m, 'index.html');
    if (fs.existsSync(f)) targets.push({ cat, file: f, label: '/' + m + '/' });
    // crypto-converter subpages
    if (m === 'crypto-converter') {
      const sub = path.join(ROOT, m);
      for (const e of fs.readdirSync(sub, { withFileTypes: true })) {
        if (e.isDirectory() && fs.existsSync(path.join(sub, e.name, 'index.html')))
          targets.push({ cat, file: path.join(sub, e.name, 'index.html'), label: '/' + m + '/' + e.name + '/' });
      }
    }
  }
}

let injected = 0, fixed = 0, already = 0;
const problems = [];
for (const t of targets) {
  let h = fs.readFileSync(t.file, 'utf8');
  if (h.includes('b76668dfa47f54dfa134580d5c51658d')) {
    // ad exists — ensure wrapper has min-height
    if (!/min-height\s*:\s*250px/.test(h)) {
      h = h.replace(/(<div[^>]*style="[^"]*display\s*:\s*flex;\s*justify-content\s*:\s*center;)/,
                    '$1min-height:250px;');
      if (!/min-height\s*:\s*250px/.test(h)) {
        // fallback: add to first ad wrapper div
        h = h.replace(/(<div[^>]*style="[^"]*justify-content\s*:\s*center;[^"]*")/,
                      (m, s) => s.includes('min-height') ? m : s.replace('"', 'min-height:250px;"'));
      }
      fs.writeFileSync(t.file, h);
      fixed++;
    } else already++;
    continue;
  }
  // no ad — inject before </main>
  if (h.includes('</main>')) {
    h = h.replace('</main>', AD + '\n    </main>');
    fs.writeFileSync(t.file, h);
    injected++;
  } else problems.push(t.label + ' (no </main>)');
}
console.log(`targets: ${targets.length} | injected: ${injected} | min-height fixed: ${fixed} | already ok: ${already}`);
if (problems.length) console.log('PROBLEMS:\n' + problems.join('\n'));
