const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const pages = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) pages.push(p);
  }
})(ROOT);

let rebuilt = 0, skipped = [];
for (const f of pages) {
  const dirRel = path.relative(ROOT, path.dirname(f)).replace(/\\/g, '/');
  const depth = dirRel ? dirRel.split('/').length : 0;
  const u = '../'.repeat(depth);
  let h = fs.readFileSync(f, 'utf8');
  if (!/<footer[\s>]/.test(h)) { skipped.push(path.relative(ROOT, f)); continue; }

  const footer = `  <footer class="site-footer">
    <div class="footer-grid">
      <div class="footer-col footer-brand">
        <strong>Winarty</strong>
        <p>Free browser tools &amp; games — private, fast, and no sign-up required.</p>
      </div>
      <div class="footer-col">
        <h4>Categories</h4>
        <a href="${u}games/index.html">Games</a>
        <a href="${u}developer-tools/index.html">Developer Tools</a>
        <a href="${u}file-tools/index.html">File &amp; PDF Tools</a>
        <a href="${u}text-tools/index.html">Text Tools</a>
        <a href="${u}calculators/index.html">Calculators</a>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <a href="${u}privacy-policy/index.html">Privacy Policy</a>
        <a href="${u}terms-of-service/index.html">Terms of Service</a>
        <a href="${u}about/index.html">About</a>
        <a href="${u}contact/index.html">Contact</a>
      </div>
    </div>
    <p class="footer-copy">&copy; 2026 Winarty — free browser tools &middot; your data never leaves your device</p>
  </footer>`;

  h = h.replace(/<footer[\s\S]*?<\/footer>/, footer);
  fs.writeFileSync(f, h);
  rebuilt++;
}
console.log('footers rebuilt:', rebuilt);
if (skipped.length) console.log('no <footer> found:', skipped.join(', '));
