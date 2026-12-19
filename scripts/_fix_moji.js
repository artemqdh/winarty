const fs = require('fs');
['celebrity-arena/styles.css', 'color-picker-converter/styles.css', '2048-game/styles.css'].forEach(f => {
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/â€”/g, '—').replace(/�/g, '—');
  fs.writeFileSync(f, s, 'utf8');
  const t = fs.readFileSync(f, 'utf8');
  const bad = [...t].filter(c => c.codePointAt(0) > 127 && c.codePointAt(0) !== 0x2014);
  console.log(f, 'non-ascii remaining:', bad.length);
});
