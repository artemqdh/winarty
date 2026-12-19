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

  const year = new Date().getFullYear();
  const footer = `<footer class="site-footer">
    <div class="footer-inner">
      <nav class="footer-grid" aria-label="Footer">
        <div class="footer-col footer-brand">
          <strong class="footer-brand-name">Winarty</strong>
          <p>Free online calculators, converters and developer tools.</p>
        </div>
        <div class="footer-col">
          <h4>Tools</h4>
          <a href="${u}developer-tools/index.html">Developer Tools</a>
          <a href="${u}file-tools/index.html">File &amp; PDF Tools</a>
          <a href="${u}crypto-tools/index.html">Crypto Tools</a>
          <a href="${u}text-tools/index.html">Text &amp; Writing Tools</a>
          <a href="${u}calculators/index.html">Calculators</a>
          <a href="${u}design-tools/index.html">Design Tools</a>
          <a href="${u}productivity/index.html">Productivity</a>
          <a href="${u}games/index.html">Games</a>
        </div>
        <div class="footer-col">
          <h4>Resources</h4>
          <a href="${u}blog/index.html">Blog</a>
          <a href="${u}resources/index.html">Free Tools Directory</a>
          <a href="${u}changelog/index.html">Changelog</a>
          <a href="${u}faq/index.html">Help Center &amp; FAQ</a>
        </div>
        <div class="footer-col">
          <h4>Company</h4>
          <a href="${u}about/index.html">About</a>
          <a href="${u}contact/index.html">Contact</a>
        </div>
      </nav>
      <div class="footer-bar">
        <p class="footer-copy">&copy; ${year} Winarty</p>
        <p class="footer-legal">
          <a href="${u}privacy-policy/index.html">Privacy Policy</a><span class="footer-sep" aria-hidden="true">&middot;</span><a href="${u}terms-of-service/index.html">Terms of Service</a><span class="footer-sep" aria-hidden="true">&middot;</span><a href="#" class="cookie-settings" onclick="if(window.__unicapi){window.__unicapi('openunic');}return false;">Cookie Settings</a>
        </p>
      </div>
    </div>
  </footer>`;

  h = h.replace(/<footer[\s\S]*?<\/footer>/, footer);
  fs.writeFileSync(f, h);
  rebuilt++;
}
console.log('footers rebuilt:', rebuilt);
if (skipped.length) console.log('no <footer> found:', skipped.join(', '));
