/* Winarty programmatic SEO generator — 50 unit-converter landing pages.
   Run: node _gen_unit_pages.js */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'unit-converter');
const SITE = 'https://winarty.com';
const TODAY = '2026-12-08';

/* ---- conversion factors to base (m / kg / L / byte), mirroring script.js ---- */
const F = {
  length: { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Millimeter: 0.001, Mile: 1609.344, Yard: 0.9144, Foot: 0.3048, Inch: 0.0254 },
  weight: { Kilogram: 1, Gram: 0.001, Milligram: 0.000001, Pound: 0.45359237, Ounce: 0.028349523125, Ton: 1000 },
  volume: { Liter: 1, Milliliter: 0.001, 'Gallon (US)': 3.785411784, 'Quart (US)': 0.946352946, 'Pint (US)': 0.473176473, Cup: 0.2365882365, 'Fluid Ounce': 0.0295735295625 },
};
const CAT_NAME = { length: 'Length', weight: 'Weight', temperature: 'Temperature', volume: 'Volume' };

/* temperature helpers */
function toC(v, u) { return u === 'Celsius' ? v : u === 'Fahrenheit' ? (v - 32) * 5 / 9 : v - 273.15; }
function fromC(v, u) { return u === 'Celsius' ? v : u === 'Fahrenheit' ? v * 9 / 5 + 32 : v + 273.15; }

function fmt(n) {
  if (!isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs !== 0 && (abs >= 1e15 || abs < 1e-7)) return n.toExponential(6);
  return String(Number(n.toFixed(4)));
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

/* ---- page definitions ----
   kind: 'linear' (factor-based) or 'temp'
   for temp: tfrom/tto are script unit names; formula text supplied per pair */
const PAGES = [
  /* ===== LENGTH (20) ===== */
  { slug: 'cm-to-inches', cat: 'length', from: 'Centimeter', to: 'Inch', fa: 'cm', ta: 'in', fs: 'centimeter', ts: 'inch', fp: 'centimeters', tp: 'inches', kind: 'linear' },
  { slug: 'inches-to-cm', cat: 'length', from: 'Inch', to: 'Centimeter', fa: 'in', ta: 'cm', fs: 'inch', ts: 'centimeter', fp: 'inches', tp: 'centimeters', kind: 'linear' },
  { slug: 'feet-to-meters', cat: 'length', from: 'Foot', to: 'Meter', fa: 'ft', ta: 'm', fs: 'foot', ts: 'meter', fp: 'feet', tp: 'meters', kind: 'linear' },
  { slug: 'meters-to-feet', cat: 'length', from: 'Meter', to: 'Foot', fa: 'm', ta: 'ft', fs: 'meter', ts: 'foot', fp: 'meters', tp: 'feet', kind: 'linear' },
  { slug: 'km-to-miles', cat: 'length', from: 'Kilometer', to: 'Mile', fa: 'km', ta: 'mi', fs: 'kilometer', ts: 'mile', fp: 'kilometers', tp: 'miles', kind: 'linear' },
  { slug: 'miles-to-km', cat: 'length', from: 'Mile', to: 'Kilometer', fa: 'mi', ta: 'km', fs: 'mile', ts: 'kilometer', fp: 'miles', tp: 'kilometers', kind: 'linear' },
  { slug: 'mm-to-cm', cat: 'length', from: 'Millimeter', to: 'Centimeter', fa: 'mm', ta: 'cm', fs: 'millimeter', ts: 'centimeter', fp: 'millimeters', tp: 'centimeters', kind: 'linear' },
  { slug: 'cm-to-mm', cat: 'length', from: 'Centimeter', to: 'Millimeter', fa: 'cm', ta: 'mm', fs: 'centimeter', ts: 'millimeter', fp: 'centimeters', tp: 'millimeters', kind: 'linear' },
  { slug: 'meters-to-yards', cat: 'length', from: 'Meter', to: 'Yard', fa: 'm', ta: 'yd', fs: 'meter', ts: 'yard', fp: 'meters', tp: 'yards', kind: 'linear' },
  { slug: 'yards-to-meters', cat: 'length', from: 'Yard', to: 'Meter', fa: 'yd', ta: 'm', fs: 'yard', ts: 'meter', fp: 'yards', tp: 'meters', kind: 'linear' },
  { slug: 'feet-to-inches', cat: 'length', from: 'Foot', to: 'Inch', fa: 'ft', ta: 'in', fs: 'foot', ts: 'inch', fp: 'feet', tp: 'inches', kind: 'linear' },
  { slug: 'inches-to-feet', cat: 'length', from: 'Inch', to: 'Foot', fa: 'in', ta: 'ft', fs: 'inch', ts: 'foot', fp: 'inches', tp: 'feet', kind: 'linear' },
  { slug: 'meters-to-inches', cat: 'length', from: 'Meter', to: 'Inch', fa: 'm', ta: 'in', fs: 'meter', ts: 'inch', fp: 'meters', tp: 'inches', kind: 'linear' },
  { slug: 'inches-to-meters', cat: 'length', from: 'Inch', to: 'Meter', fa: 'in', ta: 'm', fs: 'inch', ts: 'meter', fp: 'inches', tp: 'meters', kind: 'linear' },
  { slug: 'miles-to-feet', cat: 'length', from: 'Mile', to: 'Foot', fa: 'mi', ta: 'ft', fs: 'mile', ts: 'foot', fp: 'miles', tp: 'feet', kind: 'linear' },
  { slug: 'feet-to-miles', cat: 'length', from: 'Foot', to: 'Mile', fa: 'ft', ta: 'mi', fs: 'foot', ts: 'mile', fp: 'feet', tp: 'miles', kind: 'linear' },
  { slug: 'km-to-meters', cat: 'length', from: 'Kilometer', to: 'Meter', fa: 'km', ta: 'm', fs: 'kilometer', ts: 'meter', fp: 'kilometers', tp: 'meters', kind: 'linear' },
  { slug: 'meters-to-km', cat: 'length', from: 'Meter', to: 'Kilometer', fa: 'm', ta: 'km', fs: 'meter', ts: 'kilometer', fp: 'meters', tp: 'kilometers', kind: 'linear' },
  { slug: 'yards-to-feet', cat: 'length', from: 'Yard', to: 'Foot', fa: 'yd', ta: 'ft', fs: 'yard', ts: 'foot', fp: 'yards', tp: 'feet', kind: 'linear' },
  { slug: 'feet-to-yards', cat: 'length', from: 'Foot', to: 'Yard', fa: 'ft', ta: 'yd', fs: 'foot', ts: 'yard', fp: 'feet', tp: 'yards', kind: 'linear' },

  /* ===== WEIGHT (15) ===== */
  { slug: 'kg-to-lbs', cat: 'weight', from: 'Kilogram', to: 'Pound', fa: 'kg', ta: 'lb', fs: 'kilogram', ts: 'pound', fp: 'kilograms', tp: 'pounds', kind: 'linear' },
  { slug: 'lbs-to-kg', cat: 'weight', from: 'Pound', to: 'Kilogram', fa: 'lb', ta: 'kg', fs: 'pound', ts: 'kilogram', fp: 'pounds', tp: 'kilograms', kind: 'linear' },
  { slug: 'grams-to-ounces', cat: 'weight', from: 'Gram', to: 'Ounce', fa: 'g', ta: 'oz', fs: 'gram', ts: 'ounce', fp: 'grams', tp: 'ounces', kind: 'linear' },
  { slug: 'ounces-to-grams', cat: 'weight', from: 'Ounce', to: 'Gram', fa: 'oz', ta: 'g', fs: 'ounce', ts: 'gram', fp: 'ounces', tp: 'grams', kind: 'linear' },
  { slug: 'kg-to-ounces', cat: 'weight', from: 'Kilogram', to: 'Ounce', fa: 'kg', ta: 'oz', fs: 'kilogram', ts: 'ounce', fp: 'kilograms', tp: 'ounces', kind: 'linear' },
  { slug: 'ounces-to-kg', cat: 'weight', from: 'Ounce', to: 'Kilogram', fa: 'oz', ta: 'kg', fs: 'ounce', ts: 'kilogram', fp: 'ounces', tp: 'kilograms', kind: 'linear' },
  { slug: 'lbs-to-ounces', cat: 'weight', from: 'Pound', to: 'Ounce', fa: 'lb', ta: 'oz', fs: 'pound', ts: 'ounce', fp: 'pounds', tp: 'ounces', kind: 'linear' },
  { slug: 'ounces-to-lbs', cat: 'weight', from: 'Ounce', to: 'Pound', fa: 'oz', ta: 'lb', fs: 'ounce', ts: 'pound', fp: 'ounces', tp: 'pounds', kind: 'linear' },
  { slug: 'grams-to-kg', cat: 'weight', from: 'Gram', to: 'Kilogram', fa: 'g', ta: 'kg', fs: 'gram', ts: 'kilogram', fp: 'grams', tp: 'kilograms', kind: 'linear' },
  { slug: 'kg-to-grams', cat: 'weight', from: 'Kilogram', to: 'Gram', fa: 'kg', ta: 'g', fs: 'kilogram', ts: 'gram', fp: 'kilograms', tp: 'grams', kind: 'linear' },
  { slug: 'tons-to-kg', cat: 'weight', from: 'Ton', to: 'Kilogram', fa: 't', ta: 'kg', fs: 'ton', ts: 'kilogram', fp: 'tons', tp: 'kilograms', kind: 'linear' },
  { slug: 'kg-to-tons', cat: 'weight', from: 'Kilogram', to: 'Ton', fa: 'kg', ta: 't', fs: 'kilogram', ts: 'ton', fp: 'kilograms', tp: 'tons', kind: 'linear' },
  { slug: 'milligrams-to-grams', cat: 'weight', from: 'Milligram', to: 'Gram', fa: 'mg', ta: 'g', fs: 'milligram', ts: 'gram', fp: 'milligrams', tp: 'grams', kind: 'linear' },
  { slug: 'grams-to-milligrams', cat: 'weight', from: 'Gram', to: 'Milligram', fa: 'g', ta: 'mg', fs: 'gram', ts: 'milligram', fp: 'grams', tp: 'milligrams', kind: 'linear' },
  { slug: 'pounds-to-grams', cat: 'weight', from: 'Pound', to: 'Gram', fa: 'lb', ta: 'g', fs: 'pound', ts: 'gram', fp: 'pounds', tp: 'grams', kind: 'linear' },

  /* ===== TEMPERATURE (5) ===== */
  { slug: 'celsius-to-fahrenheit', cat: 'temperature', from: 'Celsius', to: 'Fahrenheit', fa: '°C', ta: '°F', fs: 'degree Celsius', ts: 'degree Fahrenheit', fp: 'degrees Celsius', tp: 'degrees Fahrenheit', kind: 'temp', formula: '°F = (°C × 9/5) + 32' },
  { slug: 'fahrenheit-to-celsius', cat: 'temperature', from: 'Fahrenheit', to: 'Celsius', fa: '°F', ta: '°C', fs: 'degree Fahrenheit', ts: 'degree Celsius', fp: 'degrees Fahrenheit', tp: 'degrees Celsius', kind: 'temp', formula: '°C = (°F − 32) × 5/9' },
  { slug: 'celsius-to-kelvin', cat: 'temperature', from: 'Celsius', to: 'Kelvin', fa: '°C', ta: 'K', fs: 'degree Celsius', ts: 'kelvin', fp: 'degrees Celsius', tp: 'kelvin', kind: 'temp', formula: 'K = °C + 273.15' },
  { slug: 'kelvin-to-celsius', cat: 'temperature', from: 'Kelvin', to: 'Celsius', fa: 'K', ta: '°C', fs: 'kelvin', ts: 'degree Celsius', fp: 'kelvin', tp: 'degrees Celsius', kind: 'temp', formula: '°C = K − 273.15' },
  { slug: 'fahrenheit-to-kelvin', cat: 'temperature', from: 'Fahrenheit', to: 'Kelvin', fa: '°F', ta: 'K', fs: 'degree Fahrenheit', ts: 'kelvin', fp: 'degrees Fahrenheit', tp: 'kelvin', kind: 'temp', formula: 'K = (°F − 32) × 5/9 + 273.15' },

  /* ===== VOLUME (10) ===== */
  { slug: 'liters-to-gallons', cat: 'volume', from: 'Liter', to: 'Gallon (US)', fa: 'L', ta: 'gal', fs: 'liter', ts: 'gallon', fp: 'liters', tp: 'gallons', kind: 'linear' },
  { slug: 'gallons-to-liters', cat: 'volume', from: 'Gallon (US)', to: 'Liter', fa: 'gal', ta: 'L', fs: 'gallon', ts: 'liter', fp: 'gallons', tp: 'liters', kind: 'linear' },
  { slug: 'ml-to-oz', cat: 'volume', from: 'Milliliter', to: 'Fluid Ounce', fa: 'mL', ta: 'fl oz', fs: 'milliliter', ts: 'fluid ounce', fp: 'milliliters', tp: 'fluid ounces', kind: 'linear' },
  { slug: 'oz-to-ml', cat: 'volume', from: 'Fluid Ounce', to: 'Milliliter', fa: 'fl oz', ta: 'mL', fs: 'fluid ounce', ts: 'milliliter', fp: 'fluid ounces', tp: 'milliliters', kind: 'linear' },
  { slug: 'liters-to-quarts', cat: 'volume', from: 'Liter', to: 'Quart (US)', fa: 'L', ta: 'qt', fs: 'liter', ts: 'quart', fp: 'liters', tp: 'quarts', kind: 'linear' },
  { slug: 'quarts-to-liters', cat: 'volume', from: 'Quart (US)', to: 'Liter', fa: 'qt', ta: 'L', fs: 'quart', ts: 'liter', fp: 'quarts', tp: 'liters', kind: 'linear' },
  { slug: 'cups-to-milliliters', cat: 'volume', from: 'Cup', to: 'Milliliter', fa: 'cup', ta: 'mL', fs: 'cup', ts: 'milliliter', fp: 'cups', tp: 'milliliters', kind: 'linear' },
  { slug: 'milliliters-to-cups', cat: 'volume', from: 'Milliliter', to: 'Cup', fa: 'mL', ta: 'cup', fs: 'milliliter', ts: 'cup', fp: 'milliliters', tp: 'cups', kind: 'linear' },
  { slug: 'gallons-to-quarts', cat: 'volume', from: 'Gallon (US)', to: 'Quart (US)', fa: 'gal', ta: 'qt', fs: 'gallon', ts: 'quart', fp: 'gallons', tp: 'quarts', kind: 'linear' },
  { slug: 'pints-to-liters', cat: 'volume', from: 'Pint (US)', to: 'Liter', fa: 'pt', ta: 'L', fs: 'pint', ts: 'liter', fp: 'pints', tp: 'liters', kind: 'linear' },
];

if (PAGES.length !== 50) { console.error('Expected 50 pages, got ' + PAGES.length); process.exit(1); }

/* ratio helpers */
function ratio(p) { return F[p.cat][p.from] / F[p.cat][p.to]; }           /* to-units per 1 from-unit */
function convertVal(p, v) {
  if (p.kind === 'temp') return fromC(toC(v, p.from), p.to);
  return v * F[p.cat][p.from] / F[p.cat][p.to];
}
function formulaText(p) {
  if (p.kind === 'temp') return p.formula;
  const r = ratio(p);
  /* express as 1 from = r to, rounded nicely */
  const rTxt = fmt(r);
  if (r >= 1) return `1 ${p.fs} = ${rTxt} ${p.ts}`;
  return `1 ${p.fs} = ${rTxt} ${p.ts}`;
}

/* ---- build related links (same category, prefer reverse + neighbours) ---- */
const byCat = {};
PAGES.forEach((p, i) => { (byCat[p.cat] = byCat[p.cat] || []).push({ p, i }); });
function relatedFor(p) {
  const list = byCat[p.cat].map((x) => x.p);
  const out = [];
  const reverse = list.find((q) => q.from === p.to && q.to === p.from);
  if (reverse) out.push(reverse);
  for (const q of list) {
    if (out.length >= 4) break;
    if (q !== p && q !== reverse) out.push(q);
  }
  return out.slice(0, 4);
}

/* ---- HTML template ---- */
function pageHtml(p, idx) {
  const url = `${SITE}/unit-converter/${p.slug}/`;
  const rel = relatedFor(p);
  const relLinks = rel.map((q) =>
    `      <li><a href="../${q.slug}/index.html">${esc(q.fa)} to ${esc(q.ta)}</a> <span class="rel-desc">${esc(q.fp)} to ${esc(q.tp)}</span></li>`
  ).join('\n');

  const vals = [1, 5, 10, 25, 50, 100];
  const rows = vals.map((v) =>
    `        <tr><td>${fmt(v)} ${esc(p.fa)}</td><td>${fmt(convertVal(p, v))} ${esc(p.ta)}</td></tr>`
  ).join('\n');

  const title = `${p.fa} to ${p.ta} Converter - Free Online Calculator | Winarty`;
  const desc = `Convert ${p.fp} to ${p.tp} instantly with Winarty's free online ${p.fa}-to-${p.ta} converter. Accurate results, no sign-up, works in your browser.`;
  const h1 = `Convert ${p.fp.charAt(0).toUpperCase() + p.fp.slice(1)} to ${p.tp.charAt(0).toUpperCase() + p.tp.slice(1)}`;

  const p1 = `Need to convert ${p.fp} to ${p.tp}? Winarty's free ${p.fa}-to-${p.ta} converter gives you instant, accurate results right in your browser — no downloads, no sign-up, and no data ever leaves your device. Whether you're working on a school assignment, a DIY project, cooking, or travel planning, this ${CAT_NAME[p.cat].toLowerCase()} converter handles every value you throw at it. Simply type a number, pick your units, and the converted result updates live as you type.`;
  const ex = `For example, ${fmt(convertVal(p, 10))} ${p.ta} equals 10 ${p.fa}.`;
  const p2 = `The conversion is based on the standard ${p.fs}-to-${p.ts} ratio: ${formulaText(p)}. ${p.kind === 'temp' ? `Temperature conversions use exact mathematical formulas rather than simple multiplication, so results stay precise across the whole scale — from freezing conditions to extreme heat. ${ex}` : `Because the tool multiplies by the exact conversion factor and rounds to four decimal places, you get reliable results for everyday values and large measurements alike. ${ex}`}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <link rel="dns-prefetch" href="//cmp.uniconsent.com" />
  <link rel="preconnect" href="https://cmp.uniconsent.com" crossorigin />
  <script src="https://cmp.uniconsent.com/v2/cmp.js" data-license="7d3658e738"></script>

  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-DYTTBC0GEW"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-DYTTBC0GEW');
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <link rel="icon" type="image/png" href="../../favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg" />
  <link rel="shortcut icon" href="../../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../../apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="../../site.webmanifest" />
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Winarty ${p.fa} to ${p.ta} Converter",
    "url": "${url}",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Any",
    "description": "${esc(desc)}",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "${SITE}/" },
      { "@type": "ListItem", "position": 2, "name": "Calculators", "item": "${SITE}/calculators/" },
      { "@type": "ListItem", "position": 3, "name": "Unit Converter", "item": "${SITE}/unit-converter/" },
      { "@type": "ListItem", "position": 4, "name": "${esc(p.fa)} to ${esc(p.ta)}", "item": "${url}" }
    ]
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How do I convert ${p.fp} to ${p.tp}?",
        "acceptedAnswer": { "@type": "Answer", "text": "${esc(p2)}" }
      },
      {
        "@type": "Question",
        "name": "Is this ${p.fa}-to-${p.ta} converter free?",
        "acceptedAnswer": { "@type": "Answer", "text": "Yes — Winarty's converter is completely free, requires no sign-up, and runs entirely in your browser so your data stays private." }
      }
    ]
  }
  </script>
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../../styles.css">
</head>
<body>

  <div class="page">

    <!-- ===== Header ===== -->
    <header class="site-header">
      <a class="brand" href="../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${esc(p.fa)} to ${esc(p.ta)} Converter</small>
        </span>
      </a>
      <div class="header-right">
        <a class="back-link" href="../index.html">&larr; All converters</a>
      </div>
    </header>

    <main>

      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="../../calculators/index.html">Calculators</a>
        <span class="sep">/</span>
        <a href="../index.html">Unit Converter</a>
        <span class="sep">/</span>
        <span class="current">${esc(p.fa)} to ${esc(p.ta)}</span>
      </nav>

      <h1 class="page-title">${esc(h1)}</h1>
      <p class="page-subtitle">Instant, accurate ${esc(p.fa)}-to-${esc(p.ta)} conversion — free, private, and updates live as you type.</p>

      <!-- ===== Converter ===== -->
      <section class="card tool-card" aria-label="${esc(p.fa)} to ${esc(p.ta)} converter">

        <label class="result-label" for="category-select">Category</label>
        <select id="category-select" class="text-input uc-category">
          <option value="length">Length</option>
          <option value="weight">Weight</option>
          <option value="temperature">Temperature</option>
          <option value="volume">Volume</option>
          <option value="storage">Digital Storage</option>
        </select>

        <div class="uc-row">
          <label class="result-label uc-label" for="input-value">From</label>
          <div class="uc-fields">
            <input id="input-value" class="text-input" type="number" step="any" placeholder="Enter value" aria-label="Value to convert" />
            <select id="from-unit" class="text-input uc-unit" aria-label="From unit"></select>
          </div>
        </div>

        <div class="uc-swap-row">
          <button id="btn-swap" class="uc-swap" type="button" aria-label="Swap units">⇄</button>
        </div>

        <div class="uc-row">
          <label class="result-label uc-label" for="output-value">To</label>
          <div class="uc-fields">
            <input id="output-value" class="text-input uc-result" type="text" readonly placeholder="Result" aria-label="Conversion result" />
            <select id="to-unit" class="text-input uc-unit" aria-label="To unit"></select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:10px;">
          <button id="btn-clear" class="btn btn-secondary" type="button">Clear</button>
        </div>

        <p class="tool-status" id="status" role="status"></p>
      </section>

      <!-- ===== Quick reference table ===== -->
      <section class="card market-card" aria-label="Conversion table">
        <h2>${esc(p.fa)} to ${esc(p.ta)} conversion table</h2>
        <table class="uc-table">
          <thead>
            <tr><th>${esc(p.fp.charAt(0).toUpperCase() + p.fp.slice(1))}</th><th>${esc(p.tp.charAt(0).toUpperCase() + p.tp.slice(1))}</th></tr>
          </thead>
          <tbody>
${rows}
          </tbody>
        </table>
      </section>

      <!-- ===== SEO text ===== -->
      <section class="card market-card" aria-label="About this conversion">
        <h2>How to convert ${esc(p.fs)}s to ${esc(p.ts)}s</h2>
        <p>${esc(p1)}</p>
        <p>${esc(p2)}</p>
      </section>

      <!-- ===== Related converters ===== -->
      <section class="card market-card" aria-label="Related converters">
        <h2>Related converters</h2>
        <ul class="uc-rel-list">
${relLinks}
        </ul>
      </section>

      <!-- ===== AD BANNER BOTTOM ===== -->
      <div style="display: flex; justify-content: center; margin: 30px 0;">
          <script type="text/plain" class="winarty-ad" data-ad-src="https://bauval.org/22/b76668dfa47f54dfa134580d5c51658d" data-ad-options="{
              'key' : 'b76668dfa47f54dfa134580d5c51658d',
              'format' : 'iframe',
              'height' : 250,
              'width' : 300,
              'params' : {}
            }"></script>
      </div>

    </main>
  </div>

  <footer class="site-footer">
    <div class="footer-grid">
      <div class="footer-col footer-brand">
        <strong>Winarty</strong>
        <p>Free browser tools &amp; games — private, fast, and no sign-up required.</p>
      </div>
      <div class="footer-col">
        <h4>Categories</h4>
        <a href="../../games/index.html">Games</a>
        <a href="../../developer-tools/index.html">Developer Tools</a>
        <a href="../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../text-tools/index.html">Text Tools</a>
        <a href="../../calculators/index.html">Calculators</a>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <a href="../../privacy-policy/index.html">Privacy Policy</a>
        <a href="../../terms-of-service/index.html">Terms of Service</a>
        <a href="../../about/index.html">About</a>
        <a href="../../contact/index.html">Contact</a>
        <a href="#" class="cookie-settings" onclick="if(window.__unicapi){window.__unicapi('openunic');}return false;">Cookie Settings</a>
      </div>
    </div>
    <p class="footer-copy">&copy; 2026 Winarty — free browser tools &middot; your data never leaves your device</p>
  </footer>

  <script src="../script.js"></script>
  <script>
  /* Pre-configure this page's conversion pair */
  (function () {
    var cat = document.getElementById('category-select');
    cat.value = '${p.cat}';
    cat.dispatchEvent(new Event('change'));
    var f = document.getElementById('from-unit');
    var t = document.getElementById('to-unit');
    var i = document.getElementById('input-value');
    f.value = '${p.from}';
    t.value = '${p.to}';
    i.value = '1';
    i.dispatchEvent(new Event('input'));
  })();
  </script>
<script>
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
</body>
</html>
`;
}

/* ---- write pages ---- */
let written = 0;
PAGES.forEach((p, i) => {
  const dir = path.join(OUT_DIR, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), pageHtml(p, i), 'utf8');
  written++;
});
console.log(`Generated ${written} pages in unit-converter/`);

/* ---- sitemap ---- */
const sitemapPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(sitemapPath, 'utf8');
const existing = new Set([...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const newEntries = PAGES
  .map((p) => `  <url>\n    <loc>${SITE}/unit-converter/${p.slug}/</loc>\n    <lastmod>${TODAY}</lastmod>\n  </url>`)
  .filter((e) => !existing.has(e.match(/<loc>([^<]+)<\/loc>/)[1]));
if (newEntries.length) {
  sm = sm.replace('</urlset>', newEntries.join('\n') + '\n</urlset>');
  fs.writeFileSync(sitemapPath, sm, 'utf8');
}
console.log(`Sitemap: added ${newEntries.length} URLs (skipped ${PAGES.length - newEntries.length} already present)`);
