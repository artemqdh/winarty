const fs = require('fs');
const f = 'flowstate-pomodoro/index.html';
let s = fs.readFileSync(f, 'utf8');

function sliceBetween(startMarker, endMarker, fromIndex = 0) {
  const i = s.indexOf(startMarker, fromIndex);
  if (i < 0) throw new Error('start not found: ' + startMarker);
  const j = s.indexOf(endMarker, i);
  if (j < 0) throw new Error('end not found after: ' + startMarker);
  return { block: s.slice(i, j + endMarker.length), start: i, end: j + endMarker.length };
}

/* 1. Header block: orbs + header + breadcrumb + h1 */
const h1Idx = s.indexOf('</h1>');
if (h1Idx < 0) throw new Error('h1 not found');
const headerDivEnd = s.indexOf('</div>', h1Idx) + '</div>'.length;
const header = { block: s.slice(s.indexOf('<!-- Ambient background orbs -->'), headerDivEnd) };

/* 2. Main grid */
const main = sliceBetween('    <!-- Main grid -->', '    </main>');

/* 3. FAQ section (from <!-- FAQ --> up to <!-- Related tools -->) */
const faqStart = s.indexOf('  <!-- FAQ -->');
const relStart = s.indexOf('    <nav class="related-tools"');
if (faqStart < 0 || relStart < 0 || relStart < faqStart) throw new Error('faq/related markers bad');
const faq = s.slice(faqStart, relStart).trimEnd();

/* 4. Related tools nav */
const related = sliceBetween('    <nav class="related-tools"', '    </nav>');

/* 5. Ad block: the 300x250 atOptions script + bauval script inside old wrapper */
const keyIdx = s.indexOf('b76668dfa47f54dfa134580d5c51658d');
if (keyIdx < 0) throw new Error('ad key not found');
const adScriptStart = s.lastIndexOf('<script>', keyIdx);
const adScriptEnd = s.indexOf('</script>', keyIdx) + '</script>'.length;
const adSrcEnd = s.indexOf('</script>', adScriptEnd) + '</script>'.length;
const adScripts = s.slice(adScriptStart, adSrcEnd);

/* 6. Footer */
const footer = sliceBetween('  <footer class="site-footer">', '  </footer>');

/* Reassemble body */
const headEnd = s.indexOf('</head>') + '</head>'.length;
const newBody = `
<body class="min-h-screen text-slate-100 antialiased">

${header.block.trimEnd()}

${main.block.trimEnd()}

${faq}

  <!-- ===== AD BANNER BOTTOM ===== -->
  <div style="display:flex;justify-content:center;min-height:250px;margin:30px auto;max-width:320px;">
${adScripts}
  </div>

${related.block.trimEnd()}

${footer.block.trimEnd()}

  <script src="script.js"></script>
</body>
</html>
`;

fs.writeFileSync(f, s.slice(0, headEnd) + newBody, 'utf8');
console.log('pomodoro reordered OK');
