(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var vEl = $('ohm-v'), iEl = $('ohm-i'), rEl = $('ohm-r'), pEl = $('ohm-p');
  var btn = $('ohm-btn'), clearBtn = $('ohm-clear');
  var resultsEl = $('ohm-results');
  var outV = $('ohm-out-v'), outI = $('ohm-out-i'), outR = $('ohm-out-r'), outP = $('ohm-out-p');
  var statusEl = $('ohm-status');

  var inputs = [vEl, iEl, rEl, pEl];
  var outputs = [outV, outI, outR, outP];

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function fmt(n) {
    if (Math.abs(n) >= 1e9 || (Math.abs(n) < 1e-3 && n !== 0)) {
      return n.toExponential(4).replace(/\.?0+e/, 'e');
    }
    return n.toLocaleString('en-US', { maximumFractionDigits: 6 });
  }

  function read(el) {
    var raw = el.value.trim();
    if (raw === '') return null;
    var n = parseFloat(raw);
    return isNaN(n) ? undefined : n;
  }

  function calculate() {
    resultsEl.hidden = true;
    setStatus('');

    var vals = inputs.map(read);
    var filled = vals.filter(function (v) { return v !== null; }).length;
    var invalid = vals.some(function (v) { return v === undefined; });

    if (invalid) {
      setStatus('Please enter valid numbers.', 'is-error');
      return;
    }
    if (filled < 2) {
      setStatus('Please enter at least two values.', 'is-error');
      return;
    }
    if (filled > 2) {
      setStatus('Please enter exactly two values to calculate the rest.', 'is-error');
      return;
    }

    var V = vals[0], I = vals[1], R = vals[2], P = vals[3];
    var out = [null, null, null, null];

    /* Six pairwise solve paths per spec */
    if (V !== null && I !== null) {           /* V & I */
      R = V / I; P = V * I;
    } else if (V !== null && R !== null) {    /* V & R */
      I = V / R; P = (V * V) / R;
    } else if (V !== null && P !== null) {    /* V & P */
      I = P / V; R = (V * V) / P;
    } else if (I !== null && R !== null) {    /* I & R */
      V = I * R; P = (I * I) * R;
    } else if (I !== null && P !== null) {    /* I & P */
      V = P / I; R = P / (I * I);
    } else {                                   /* R & P */
      V = Math.sqrt(P * R); I = Math.sqrt(P / R);
    }

    out = [V, I, R, P];
    outputs.forEach(function (el, idx) {
      el.textContent = fmt(out[idx]) + ' ' + ['V', 'A', 'Ω', 'W'][idx];
    });
    resultsEl.hidden = false;
    setStatus('Calculated.', 'is-success');
  }

  function clear() {
    inputs.forEach(function (el) { el.value = ''; });
    resultsEl.hidden = true;
    setStatus('');
    vEl.focus();
  }

  btn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', clear);
  inputs.forEach(function (el) {
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') calculate(); });
    el.addEventListener('input', calculate);
  });

  /* Presets for programmatic pages: OHM_V / OHM_I / OHM_R / OHM_P */
  if (window.OHM_V != null) vEl.value = window.OHM_V;
  if (window.OHM_I != null) iEl.value = window.OHM_I;
  if (window.OHM_R != null) rEl.value = window.OHM_R;
  if (window.OHM_P != null) pEl.value = window.OHM_P;

  if (window.OHM_V != null || window.OHM_I != null || window.OHM_R != null || window.OHM_P != null) {
    calculate();
  }
})();
