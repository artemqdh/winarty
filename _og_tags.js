const fs = require('fs');

const pages = [
  'index.html',
  'developer-tools/index.html',
  'file-tools/index.html',
  'crypto-tools/index.html',
  'text-tools/index.html',
  'calculators/index.html',
  'design-tools/index.html',
  'productivity/index.html',
  'games/index.html',
];

const OG_IMAGE = 'https://winarty.com/web-app-manifest-512x512.png';

for (const f of pages) {
  let s = fs.readFileSync(f, 'utf8');
  const title = (s.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  const desc = (s.match(/<meta name="description" content="([\s\S]*?)"/) || [])[1];
  const canon = (s.match(/<link rel="canonical" href="([^"]+)"/) || [])[1]
    || 'https://winarty.com/';
  if (!title || !desc) { console.log('SKIP (missing title/desc):', f); continue; }
  if (s.includes('property="og:title"')) { console.log('SKIP (already has OG):', f); continue; }

  const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const block = `
  <!-- Open Graph / Twitter Card -->
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Winarty" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${canon}" />
  <meta property="og:image" content="${OG_IMAGE}" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${OG_IMAGE}" />`;

  s = s.replace('</head>', block + '\n</head>');
  fs.writeFileSync(f, s);
  console.log('OG added:', f);
}
