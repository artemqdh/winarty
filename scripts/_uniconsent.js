/* Winarty x UniConsent batch integration — local only, no deploy */
const fs = require('fs');
const path = require('path');

const LICENSE = 'PASTE_YOUR_UNICONSENT_LICENSE_KEY';
const CMP_TAG =
  '  <link rel="dns-prefetch" href="//cmp.uniconsent.com" />\n' +
  '  <link rel="preconnect" href="https://cmp.uniconsent.com" crossorigin />\n' +
  '  <script src="https://cmp.uniconsent.com/v2/cmp.js" data-license="' + LICENSE + '"></script>\n';

const GATE = `<script>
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
`;

const COOKIE_LINK =
  '\n        <a href="#" class="cookie-settings" onclick="if(window.__unicapi){window.__unicapi(\'openunic\');}return false;">Cookie Settings</a>';

const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) { if (f !== 'node_modules') walk(p); }
    else if (f.endsWith('.html')) files.push(p);
  }
})('.');

let stats = { cmp: 0, ads: 0, gates: 0, cookies: 0, skipped: [] };

for (const file of files) {
  let s = fs.readFileSync(file, 'utf8');
  const orig = s;

  /* 1. UniConsent tag high in <head>, before GA */
  if (!s.includes('cmp.uniconsent.com')) {
    s = s.replace(/<head[^>]*>/i, (m) => m + '\n' + CMP_TAG);
    if (s !== orig) stats.cmp++;
  }

  /* 2. Convert ad blocks to inert slots (config preserved in data-ad-options) */
  let adCount = 0;
  s = s.replace(
    /<script>\s*atOptions\s*=\s*(\{[\s\S]*?\})\s*;\s*<\/script>\s*<script\s+src="(https:\/\/bauval\.org\/[^"]+)"\s*><\/script>/g,
    (m, opts, src) => {
      if (opts.includes('"')) { stats.skipped.push(file + ' (quote in options)'); return m; }
      adCount++;
      return '<script type="text/plain" class="winarty-ad" data-ad-src="' + src + '" data-ad-options="' + opts + '"></script>';
    }
  );
  /* orphan bauval src scripts without atOptions */
  s = s.replace(
    /<script\s+src="(https:\/\/bauval\.org\/[^"]+)"\s*><\/script>/g,
    (m, src) => { adCount++; return '<script type="text/plain" class="winarty-ad" data-ad-src="' + src + '"></script>'; }
  );
  stats.ads += adCount;

  /* 3. Consent gate before </body> */
  if (adCount > 0 && !s.includes('Winarty ad consent gate')) {
    s = s.replace(/<\/body>/i, GATE + '</body>');
    stats.gates++;
  }

  /* 4. Cookie Settings link after Contact in footer */
  if (!s.includes('cookie-settings')) {
    s = s.replace(/(<a [^>]*>Contact<\/a>)/, '$1' + COOKIE_LINK);
    if (s.includes('cookie-settings')) stats.cookies++;
  }

  if (s !== orig) fs.writeFileSync(file, s);
}

console.log(JSON.stringify(stats, null, 2));
