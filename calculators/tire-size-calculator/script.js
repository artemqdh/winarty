(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var widthEl = $('ts-width'), aspectEl = $('ts-aspect'), rimEl = $('ts-rim');
  var btn = $('ts-btn'), clearBtn = $('ts-clear');
  var resultsEl = $('ts-results');
  var sidewallEl = $('ts-sidewall'), sidewallSub = $('ts-sidewall-sub');
  var diameterEl = $('ts-diameter'), diameterSub = $('ts-diameter-sub');
  var circumferenceEl = $('ts-circumference');
  var revsEl = $('ts-revs');
  var statusEl = $('ts-status');

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function fmt(n, dp) {
    return n.toLocaleString('en-US', { minimumFractionDigits: dp || 0, maximumFractionDigits: dp != null ? dp : 1 });
  }

  function calculate() {
    resultsEl.hidden = true;
    setStatus('');

    var width = parseFloat(widthEl.value);
    var aspect = parseFloat(aspectEl.value);
    var rim = parseFloat(rimEl.value);

    if (isNaN(width) || isNaN(aspect) || isNaN(rim) ||
        widthEl.value.trim() === '' || aspectEl.value.trim() === '' || rimEl.value.trim() === '' ||
        width <= 0 || aspect <= 0 || rim <= 0) {
      setStatus('Enter positive values for width, aspect ratio and rim diameter.', 'is-error');
      return;
    }

    /* Exact formulas per spec */
    var sidewallMm = width * (aspect / 100);
    var sidewallIn = sidewallMm / 25.4;
    var diameterIn = (sidewallIn * 2) + rim;
    var diameterMm = diameterIn * 25.4;
    var circumference = diameterIn * Math.PI;
    var revs = 63360 / circumference;

    sidewallEl.textContent = fmt(sidewallMm, 0) + ' mm';
    sidewallSub.textContent = fmt(sidewallIn, 2) + ' inches';
    diameterEl.textContent = fmt(diameterIn, 2) + '″';
    diameterSub.textContent = fmt(diameterMm, 0) + ' mm';
    circumferenceEl.textContent = fmt(circumference, 2);
    revsEl.textContent = fmt(revs, 0);

    resultsEl.hidden = false;
    setStatus('Calculated.', 'is-success');
  }

  function clear() {
    widthEl.value = '';
    aspectEl.value = '';
    rimEl.value = '';
    resultsEl.hidden = true;
    setStatus('');
    widthEl.focus();
  }

  btn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', clear);
  [widthEl, aspectEl, rimEl].forEach(function (el) {
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') calculate(); });
    el.addEventListener('input', calculate);
  });

  /* Presets for programmatic pages */
  if (window.TS_WIDTH != null) widthEl.value = window.TS_WIDTH;
  if (window.TS_ASPECT != null) aspectEl.value = window.TS_ASPECT;
  if (window.TS_RIM != null) rimEl.value = window.TS_RIM;

  calculate();
})();
