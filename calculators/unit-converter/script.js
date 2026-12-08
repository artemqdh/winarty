/* ===== Unit Converter — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  /* Conversion factors to base unit (meter / kilogram / liter / byte).
     Temperature handled separately with exact formulas. */
  const CATEGORIES = {
    length: {
      units: {
        'Meter': 1,
        'Kilometer': 1000,
        'Centimeter': 0.01,
        'Millimeter': 0.001,
        'Mile': 1609.344,
        'Yard': 0.9144,
        'Foot': 0.3048,
        'Inch': 0.0254
      }
    },
    weight: {
      units: {
        'Kilogram': 1,
        'Gram': 0.001,
        'Milligram': 0.000001,
        'Pound': 0.45359237,
        'Ounce': 0.028349523125,
        'Ton': 1000
      }
    },
    volume: {
      units: {
        'Liter': 1,
        'Milliliter': 0.001,
        'Gallon (US)': 3.785411784,
        'Quart (US)': 0.946352946,
        'Pint (US)': 0.473176473,
        'Cup': 0.2365882365,
        'Fluid Ounce': 0.0295735295625
      }
    },
    storage: {
      base: 1024,
      units: {
        'Byte': 1,
        'Kilobyte (KB)': 1024,
        'Megabyte (MB)': 1024 * 1024,
        'Gigabyte (GB)': 1024 * 1024 * 1024,
        'Terabyte (TB)': 1024 * 1024 * 1024 * 1024
      }
    },
    temperature: {
      units: ['Celsius', 'Fahrenheit', 'Kelvin']
    }
  };

  function populateUnits(category) {
    const cat = CATEGORIES[category];
    const names = Array.isArray(cat.units) ? cat.units : Object.keys(cat.units);
    const fromSel = $('from-unit');
    const toSel = $('to-unit');
    fromSel.innerHTML = '';
    toSel.innerHTML = '';
    names.forEach((name) => {
      fromSel.add(new Option(name, name));
      toSel.add(new Option(name, name));
    });
    toSel.selectedIndex = names.length > 1 ? 1 : 0;
  }

  function toCelsius(v, unit) {
    if (unit === 'Celsius') return v;
    if (unit === 'Fahrenheit') return (v - 32) * 5 / 9;
    return v - 273.15; /* Kelvin */
  }

  function fromCelsius(v, unit) {
    if (unit === 'Celsius') return v;
    if (unit === 'Fahrenheit') return v * 9 / 5 + 32;
    return v + 273.15; /* Kelvin */
  }

  function convert() {
    const category = $('category-select').value;
    const raw = $('input-value').value.trim();
    const out = $('output-value');
    const status = $('status');
    out.value = '';
    status.textContent = '';
    status.className = 'tool-status';

    if (raw === '') return;
    const v = Number(raw);
    if (isNaN(v)) {
      status.textContent = 'Please enter a valid number.';
      status.className = 'tool-status is-error';
      return;
    }

    const cat = CATEGORIES[category];
    const fromUnit = $('from-unit').value;
    const toUnit = $('to-unit').value;
    let result;

    if (category === 'temperature') {
      result = fromCelsius(toCelsius(v, fromUnit), toUnit);
    } else {
      const base = v * cat.units[fromUnit];
      result = base / cat.units[toUnit];
    }

    out.value = formatNumber(result);
    status.textContent = 'Converted!';
    status.className = 'tool-status is-success';
  }

  /* Up to 4 decimal places for typical values; exponential for very large/small. */
  function formatNumber(n) {
    if (!isFinite(n)) return '—';
    const abs = Math.abs(n);
    if (abs !== 0 && (abs >= 1e15 || abs < 1e-7)) {
      return n.toExponential(6);
    }
    return String(Number(n.toFixed(4)));
  }

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Events ---------- */
  $('category-select').addEventListener('change', () => {
    populateUnits($('category-select').value);
    convert();
  });
  $('input-value').addEventListener('input', convert);
  $('from-unit').addEventListener('change', convert);
  $('to-unit').addEventListener('change', convert);

  $('btn-swap').addEventListener('click', () => {
    const from = $('from-unit');
    const to = $('to-unit');
    const tmp = from.value;
    from.value = to.value;
    to.value = tmp;
    convert();
  });

  $('btn-clear').addEventListener('click', () => {
    $('input-value').value = '';
    $('output-value').value = '';
    setStatus('');
  });

  /* ---------- Init ---------- */
  populateUnits('length');
})();
