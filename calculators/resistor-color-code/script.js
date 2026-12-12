(function () {
  'use strict';

  /* ---------- Lookup tables ---------- */
  var COLORS = {
    black:   { hex: '#0f172a', label: 'Black',   digit: 0, mult: 1,    tol: null,    temp: null },
    brown:   { hex: '#92400e', label: 'Brown',   digit: 1, mult: 10,   tol: 1,       temp: 100 },
    red:     { hex: '#dc2626', label: 'Red',     digit: 2, mult: 100,  tol: 2,       temp: 50 },
    orange:  { hex: '#ea580c', label: 'Orange',  digit: 3, mult: 1000, tol: null,    temp: 15 },
    yellow:  { hex: '#ca8a04', label: 'Yellow',  digit: 4, mult: 1e4,  tol: null,    temp: 25 },
    green:   { hex: '#16a34a', label: 'Green',   digit: 5, mult: 1e5,  tol: 0.5,     temp: null },
    blue:    { hex: '#2563eb', label: 'Blue',    digit: 6, mult: 1e6,  tol: 0.25,    temp: 10 },
    violet:  { hex: '#7c3aed', label: 'Violet',  digit: 7, mult: 1e7,  tol: 0.1,     temp: 5 },
    gray:    { hex: '#6b7280', label: 'Grey',    digit: 8, mult: 1e8,  tol: 0.05,    temp: null },
    white:   { hex: '#e2e8f0', label: 'White',   digit: 9, mult: 1e9,  tol: null,    temp: null },
    gold:    { hex: '#d4af37', label: 'Gold',    digit: null, mult: 0.1, tol: 5,     temp: null },
    silver:  { hex: '#cbd5e1', label: 'Silver',  digit: null, mult: 0.01, tol: 10,   temp: null }
  };
  var DIGIT_COLORS = ['black','brown','red','orange','yellow','green','blue','violet','gray','white'];
  var MULT_COLORS = DIGIT_COLORS.concat(['gold','silver']);
  var TOL_COLORS = ['brown','red','green','blue','violet','gray','gold','silver'];
  var TEMP_COLORS = ['brown','red','orange','yellow','blue','violet'];

  var BAND_ROLES = {
    4: ['digit','digit','mult','tol'],
    5: ['digit','digit','digit','mult','tol'],
    6: ['digit','digit','digit','mult','tol','temp']
  };
  var BAND_LABELS = ['Band 1','Band 2','Band 3','Band 4','Band 5','Band 6'];
  var ROLE_LABELS = { digit: 'Digit', mult: 'Multiplier', tol: 'Tolerance', temp: 'Temp Coeff' };

  var bandsSel = document.getElementById('rc-bands');
  var selectsWrap = document.getElementById('rc-band-selects');
  var resistorEl = document.getElementById('rc-resistor');
  var legendEl = document.getElementById('rc-legend');
  var resEl = document.getElementById('rc-resistance');
  var resSub = document.getElementById('rc-resistance-sub');
  var tolEl = document.getElementById('rc-tolerance');
  var tempEl = document.getElementById('rc-tempcoeff');
  var statusEl = document.getElementById('rc-status');

  var selections = []; // array of color keys, length = band count

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function optionsFor(role) {
    if (role === 'digit') return DIGIT_COLORS;
    if (role === 'mult') return MULT_COLORS;
    if (role === 'tol') return TOL_COLORS;
    return TEMP_COLORS;
  }

  function buildSelects() {
    var n = parseInt(bandsSel.value, 10);
    var roles = BAND_ROLES[n];
    /* keep existing selections where possible */
    while (selections.length < n) selections.push(null);
    selections = selections.slice(0, n);
    roles.forEach(function (role, idx) {
      if (!selections[idx] || optionsFor(role).indexOf(selections[idx]) === -1) {
        selections[idx] = optionsFor(role)[0];
      }
    });

    selectsWrap.innerHTML = '';
    roles.forEach(function (role, idx) {
      var wrap = document.createElement('div');
      var label = document.createElement('label');
      label.className = 'result-label';
      label.setAttribute('for', 'rc-band-' + idx);
      label.textContent = BAND_LABELS[idx] + ' (' + ROLE_LABELS[role] + ')';
      var sel = document.createElement('select');
      sel.id = 'rc-band-' + idx;
      sel.className = 'text-input';
      optionsFor(role).forEach(function (c) {
        var opt = document.createElement('option');
        opt.value = c;
        opt.textContent = COLORS[c].label;
        sel.appendChild(opt);
      });
      sel.value = selections[idx];
      sel.addEventListener('change', function () {
        selections[idx] = sel.value;
        calculate();
      });
      wrap.appendChild(label);
      wrap.appendChild(sel);
      selectsWrap.appendChild(wrap);
    });
  }

  function fmtResistance(ohms) {
    if (ohms >= 1e6) {
      var m = ohms / 1e6;
      return (m % 1 === 0 ? m.toFixed(0) : m.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')) + 'MΩ';
    }
    if (ohms >= 1e3) {
      var k = ohms / 1e3;
      return (k % 1 === 0 ? k.toFixed(0) : k.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')) + 'kΩ';
    }
    if (ohms >= 1) {
      return (ohms % 1 === 0 ? ohms.toFixed(0) : ohms.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')) + 'Ω';
    }
    return (ohms * 1e3).toFixed(0) + 'mΩ';
  }

  function calculate() {
    setStatus('');
    var n = parseInt(bandsSel.value, 10);
    var roles = BAND_ROLES[n];
    if (selections.length !== n) buildSelects();

    var digitIdx = [], multIdx = -1, tolIdx = -1, tempIdx = -1;
    roles.forEach(function (role, idx) {
      if (role === 'digit') digitIdx.push(idx);
      else if (role === 'mult') multIdx = idx;
      else if (role === 'tol') tolIdx = idx;
      else if (role === 'temp') tempIdx = idx;
    });

    /* digits -> significant number */
    var digits = digitIdx.map(function (i) { return COLORS[selections[i]].digit; });
    if (digits.some(function (d) { return d === null || d === undefined; })) {
      setStatus('Invalid digit band selection.', 'is-error');
      return;
    }
    var sig = parseInt(digits.join(''), 10);
    var mult = COLORS[selections[multIdx]].mult;
    var ohms = sig * mult;

    /* render resistor bands */
    resistorEl.innerHTML = '';
    selections.forEach(function (c, idx) {
      var band = document.createElement('div');
      band.className = 'rc-band';
      band.style.background = COLORS[c].hex;
      band.style.left = (18 + idx * (64 / (n - 1))) + '%';
      band.title = COLORS[c].label;
      resistorEl.appendChild(band);
    });

    /* legend */
    legendEl.innerHTML = selections.map(function (c, idx) {
      return '<span class="rc-legend-item"><span class="rc-swatch" style="background:' + COLORS[c].hex + '"></span>' +
        BAND_LABELS[idx] + ': ' + COLORS[c].label + '</span>';
    }).join('');

    resEl.textContent = fmtResistance(ohms);
    resSub.textContent = ohms >= 1e3 ? fmtResistance(ohms) + ' nominal' : 'nominal value';

    var tolColor = COLORS[selections[tolIdx]];
    tolEl.textContent = tolColor.tol != null ? '±' + tolColor.tol + '%' : '—';

    if (tempIdx !== -1) {
      var tc = COLORS[selections[tempIdx]];
      tempEl.textContent = tc.temp != null ? tc.temp + ' ppm/°C' : '—';
    } else {
      tempEl.textContent = '—';
    }

    setStatus(n + '-band decoded.', 'is-success');
  }

  bandsSel.addEventListener('change', function () {
    buildSelects();
    calculate();
  });

  /* Presets for programmatic pages: window.RC_BANDS + window.RC_B1..RC_B6 */
  var presetBands = window.RC_BANDS;
  var presetKeys = [];
  for (var i = 1; i <= 6; i++) {
    var k = window['RC_B' + i];
    if (k) presetKeys.push(k);
  }
  if (presetBands) {
    bandsSel.value = String(presetBands);
  }
  if (presetKeys.length) {
    buildSelects();
    var roles = BAND_ROLES[parseInt(bandsSel.value, 10)];
    /* map preset keys to band positions: presets always give all bands left-to-right */
    presetKeys.forEach(function (c, idx) {
      if (idx < selections.length && optionsFor(roles[idx]).indexOf(c) !== -1) {
        selections[idx] = c;
        var sel = document.getElementById('rc-band-' + idx);
        if (sel) sel.value = c;
      }
    });
  }
  buildSelects();
  calculate();
})();
