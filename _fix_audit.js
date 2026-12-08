const fs = require('fs');
const GA = `    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-DYTTBC0GEW"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-DYTTBC0GEW');
    </script>
`;
const hubs = ['developer-tools','file-tools','crypto-tools','text-tools','calculators','design-tools','productivity','games'];
hubs.forEach(d => {
  const f = d + '/index.html';
  let h = fs.readFileSync(f, 'utf8');
  if (h.includes('G-DYTTBC0GEW')) { console.log(d, 'already has GA'); return; }
  if (!h.includes('<head>')) { console.log(d, 'NO <head>!'); return; }
  h = h.replace('<head>', '<head>\n' + GA);
  fs.writeFileSync(f, h);
  console.log(d, 'GA added');
});
const map = { '/#utilities': '/#categories', '/#web-utilities': '/text-tools/', '/#games': '/games/' };
['about','contact','privacy-policy','terms-of-service'].forEach(d => {
  const f = d + '/index.html';
  let h = fs.readFileSync(f, 'utf8');
  let n = 0;
  Object.keys(map).forEach(k => {
    const c = h.split(k).length - 1;
    if (c) { h = h.split(k).join(map[k]); n += c; }
  });
  fs.writeFileSync(f, h);
  console.log(d, 'anchors fixed:', n);
});
