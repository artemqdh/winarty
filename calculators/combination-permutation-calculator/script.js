(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var nEl = $('cp-n'), rEl = $('cp-r');
  var btn = $('cp-btn'), clearBtn = $('cp-clear');
  var resultsEl = $('cp-results');
  var ncrEl = $('cp-ncr'), ncrDetail = $('cp-ncr-detail');
  var nprEl = $('cp-npr'), nprDetail = $('cp-npr-detail');
  var formulaEl = $('cp-formula');
  var statusEl = $('cp-status');

  var MAX_N = 170; // 170! is the largest factorial representable as a JS number

  function factorial(num) {
    var result = 1;
    for (var i = 2; i <= num; i++) result *= i;
    return result;
  }

  function fmt(n) {
    return n.toLocaleString('en-US');
  }

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function calculate() {
    resultsEl.hidden = true;
    setStatus('');

    var n = parseInt(nEl.value, 10);
    var r = parseInt(rEl.value, 10);

    if (isNaN(n) || isNaN(r)) { setStatus('Enter whole numbers for n and r.', 'is-error'); return; }
    if (n < 0 || r < 0) { setStatus('n and r cannot be negative.', 'is-error'); return; }
    if (!Number.isInteger(n) || !Number.isInteger(r)) { setStatus('n and r must be integers.', 'is-error'); return; }
    if (r > n) { setStatus('r cannot be greater than n.', 'is-error'); return; }
    if (n > MAX_N) { setStatus('n is too large — factorials overflow beyond 170.', 'is-error'); return; }

    var nCr = factorial(n) / (factorial(r) * factorial(n - r));
    var nPr = factorial(n) / factorial(n - r);

    ncrEl.textContent = fmt(nCr);
    ncrDetail.textContent = n + 'C' + r + ' = ' + fmt(nCr);
    nprEl.textContent = fmt(nPr);
    nprDetail.textContent = n + 'P' + r + ' = ' + fmt(nPr);
    formulaEl.innerHTML =
      'nCr = ' + n + '! / (' + r + '! × (' + n + '−' + r + ')!)<br>' +
      'nPr = ' + n + '! / (' + n + '−' + r + ')!';

    resultsEl.hidden = false;
    setStatus('Calculated.', 'is-success');
  }

  function clear() {
    nEl.value = '';
    rEl.value = '';
    resultsEl.hidden = true;
    setStatus('');
    nEl.focus();
  }

  btn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', clear);
  [nEl, rEl].forEach(function (el) {
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') calculate(); });
  });

  /* Presets for programmatic pages */
  if (window.CP_N != null) nEl.value = window.CP_N;
  if (window.CP_R != null) rEl.value = window.CP_R;

  if (window.CP_N != null && window.CP_R != null) calculate();
})();
