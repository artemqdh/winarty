#!/usr/bin/env node
/* pause-variants.js — add noindex,follow to approved programmatic variant
   pages and remove their URLs from sitemap.xml.

   Usage:
     node scripts/pause-variants.js --dry    report only
     node scripts/pause-variants.js           apply
     node scripts/pause-variants.js --undo    remove the robots meta and
                                             re-insert the saved sitemap
                                             entries before </urlset>

   The removed sitemap <url> blocks are saved verbatim to
   scripts/paused-variants-sitemap.txt so --undo restores them exactly. */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITEMAP = path.join(ROOT, 'sitemap.xml');
const REMOVED_FILE = path.join(__dirname, 'paused-variants-sitemap.txt');
const ROBOTS_LINE = '    <meta name="robots" content="noindex, follow">';

const FAMILIES = [
  'calculators/sales-tax-calculator',
  'calculators/vat-calculator',
  'calculators/tire-size-calculator',
  'calculators/resistor-color-code',
  'calculators/ohms-law-calculator',
  'calculators/clothing-size-converter',
  'calculators/video-resolution-converter',
  'calculators/time-zone-converter',
  'calculators/aspect-ratio-calculator',
  'developer-tools/css-unit-converter',
  'developer-tools/number-base-converter',
  'design-tools/color-format-converter',
];
const TEMP_RE = /^-?\d+[cf]-to-[cf]$/;

function variantDirs() {
  const out = [];
  for (const fam of FAMILIES) {
    const abs = path.join(ROOT, fam);
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      if (e.isDirectory() && fs.existsSync(path.join(abs, e.name, 'index.html'))) {
        out.push({ family: fam, dir: fam + '/' + e.name });
      }
    }
  }
  const uc = path.join(ROOT, 'calculators/unit-converter');
  for (const e of fs.readdirSync(uc, { withFileTypes: true })) {
    if (e.isDirectory() && TEMP_RE.test(e.name) &&
        fs.existsSync(path.join(uc, e.name, 'index.html'))) {
      out.push({ family: 'calculators/unit-converter', dir: 'calculators/unit-converter/' + e.name });
    }
  }
  return out;
}

/* ---------- HTML ---------- */

function processHtml(src) {
  const lines = src.split('\n');
  // strip existing robots meta lines (any indentation)
  const kept = lines.filter((l) => !/<meta\s+name="robots"/.test(l));
  const removedRobots = lines.length - kept.length;
  // find meta description line
  const idx = kept.findIndex((l) => /<meta\s+name="description"/.test(l));
  if (idx === -1) return { src, changed: false, reason: 'no meta description' };
  const m = kept[idx].match(/^(\s*)/);
  const indent = m ? m[1] : '    ';
  kept.splice(idx + 1, 0, indent + ROBOTS_LINE.trim());
  return { src: kept.join('\n'), changed: true, removedRobots };
}

function undoHtml(src) {
  const lines = src.split('\n').filter((l) => !/<meta\s+name="robots"\s+content="noindex, follow"/.test(l));
  return { src: lines.join('\n'), changed: lines.length !== src.split('\n').length };
}

/* ---------- sitemap ---------- */

function sitemapEntries(src) {
  // return array of {start,end} line ranges for each <url>...</url> block
  const lines = src.split('\n');
  const blocks = [];
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (start === -1 && /<url>/.test(lines[i])) start = i;
    if (start !== -1 && /<\/url>/.test(lines[i])) { blocks.push([start, i]); start = -1; }
  }
  return { lines, blocks };
}

function locOf(blockLines) {
  for (const l of blockLines) {
    const m = l.match(/<loc>\s*([^<]+?)\s*<\/loc>/);
    if (m) return m[1];
  }
  return null;
}

function pathOf(loc) {
  return loc.replace(/^https?:\/\/[^/]+/, '');
}

function main() {
  const args = process.argv.slice(2);
  const dry = args.includes('--dry');
  const undo = args.includes('--undo');
  const variants = variantDirs();
  const urlPaths = new Set(variants.map((v) => '/' + v.dir + '/'));

  if (undo) {
    if (!fs.existsSync(REMOVED_FILE)) { console.log('No saved sitemap entries — nothing to restore.'); return; }
    const saved = fs.readFileSync(REMOVED_FILE, 'utf8');
    let sm = fs.readFileSync(SITEMAP, 'utf8');
    const entries = saved.split('\n').filter(Boolean);
    const missing = entries.filter((e) => !sm.includes(e));
    if (!missing.length) { console.log('All saved entries already present.'); }
    else {
      sm = sm.replace('</urlset>', entries.join('\n') + '\n</urlset>');
      if (!dry) fs.writeFileSync(SITEMAP, sm);
      console.log((dry ? '[dry] would restore ' : 'restored ') + entries.length + ' sitemap entries');
    }
    let htmlChanged = 0;
    for (const v of variants) {
      const f = path.join(ROOT, v.dir, 'index.html');
      const r = undoHtml(fs.readFileSync(f, 'utf8'));
      if (r.changed) { htmlChanged++; if (!dry) fs.writeFileSync(f, r.src); }
    }
    console.log((dry ? '[dry] would unpause ' : 'unpaused ') + htmlChanged + ' pages');
    if (!dry) fs.unlinkSync(REMOVED_FILE);
    return;
  }

  /* ---- pause mode ---- */
  const perFamily = {};
  let htmlChanged = 0, htmlUnchanged = 0, skipped = [];
  for (const v of variants) {
    const f = path.join(ROOT, v.dir, 'index.html');
    const src = fs.readFileSync(f, 'utf8');
    const r = processHtml(src);
    if (!r.changed) { skipped.push(v.dir + ' (' + r.reason + ')'); continue; }
    if (r.src !== src) {
      htmlChanged++;
      perFamily[v.family] = (perFamily[v.family] || 0) + 1;
      if (!dry) fs.writeFileSync(f, r.src);
    } else htmlUnchanged++;
  }

  // sitemap
  const smSrc = fs.readFileSync(SITEMAP, 'utf8');
  const { lines, blocks } = sitemapEntries(smSrc);
  const keep = [];
  const removed = [];
  let removedCount = 0;
  const removedSet = new Set();
  for (const [s, e] of blocks) {
    const block = lines.slice(s, e + 1);
    const loc = locOf(block);
    if (loc && urlPaths.has(pathOf(loc)) && !removedSet.has(loc)) {
      removed.push(block.join('\n'));
      removedSet.add(loc);
      removedCount++;
    } else {
      keep.push(block);
    }
  }
  // rebuild: everything before first block, kept blocks, everything after last block
  const firstStart = blocks.length ? blocks[0][0] : lines.length;
  const lastEnd = blocks.length ? blocks[blocks.length - 1][1] : -1;
  const head = lines.slice(0, firstStart);
  const tail = lines.slice(lastEnd + 1);
  const newSm = [...head, ...keep.flat(), ...tail].join('\n');
  const smChanged = removedCount > 0;
  if (smChanged && !dry) {
    fs.writeFileSync(SITEMAP, newSm);
    fs.writeFileSync(REMOVED_FILE, removed.join('\n'));
  }

  console.log('mode:', dry ? 'DRY' : 'APPLY', '| variants found:', variants.length);
  console.log('html changed:', htmlChanged, '| unchanged:', htmlUnchanged, '| skipped:', skipped.length);
  if (skipped.length) skipped.slice(0, 10).forEach((s) => console.log('  skip:', s));
  console.log('sitemap entries removed:', removedCount, '| sitemap changed:', smChanged);
  console.log('per family:');
  for (const f of Object.keys(perFamily).sort()) console.log('  ', f, perFamily[f]);
  const famTotals = {};
  variants.forEach((v) => { famTotals[v.family] = (famTotals[v.family] || 0) + 1; });
  console.log('variant dirs per family (incl. unchanged):');
  for (const f of Object.keys(famTotals).sort()) console.log('  ', f, famTotals[f]);
}

main();
