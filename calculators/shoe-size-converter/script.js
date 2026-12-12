(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var genderEl = $('ss-gender'), fromEl = $('ss-from'), toEl = $('ss-to');
  var sizeEl = $('ss-size');
  var btn = $('ss-btn'), swapBtn = $('ss-swap');
  var resultsEl = $('ss-results');
  var outEl = $('ss-out'), detailEl = $('ss-detail');
  var statusEl = $('ss-status');

  /* Lookup tables — rows aligned across systems.
     Men's data per spec; Women's per spec; Kids uses common toddler/youth mapping. */
  var TABLES = {
    men: [
      { us: 7,   uk: 6,  eu: 40,   cm: 25 },
      { us: 7.5, uk: 6.5, eu: 41,  cm: 25.5 },
      { us: 8,   uk: 7,  eu: 41,   cm: 26 },
      { us: 8.5, uk: 7.5, eu: 42,  cm: 26.5 },
      { us: 9,   uk: 8,  eu: 42.5, cm: 27 },
      { us: 9.5, uk: 8.5, eu: 43,  cm: 27.5 },
      { us: 10,  uk: 9,  eu: 44,   cm: 28 },
      { us: 10.5, uk: 9.5, eu: 44.5, cm: 28.5 },
      { us: 11,  uk: 10, eu: 45,   cm: 29 },
      { us: 11.5, uk: 10.5, eu: 45.5, cm: 29.5 },
      { us: 12,  uk: 11, eu: 46,   cm: 30 }
    ],
    women: [
      { us: 5,   uk: 3,  eu: 35.5, cm: 22 },
      { us: 5.5, uk: 3.5, eu: 36,  cm: 22.5 },
      { us: 6,   uk: 4,  eu: 36.5, cm: 23 },
      { us: 6.5, uk: 4.5, eu: 37,  cm: 23.5 },
      { us: 7,   uk: 5,  eu: 37.5, cm: 23.5 },
      { us: 7.5, uk: 5.5, eu: 38,  cm: 24 },
      { us: 8,   uk: 6,  eu: 38.5, cm: 24 },
      { us: 8.5, uk: 6.5, eu: 39,  cm: 24.5 },
      { us: 9,   uk: 7,  eu: 40,   cm: 25 },
      { us: 9.5, uk: 7.5, eu: 40.5, cm: 25.5 },
      { us: 10,  uk: 8,  eu: 41,   cm: 26 }
    ],
    kids: [
      { us: 1,   uk: 0.5, eu: 17,   cm: 11 },
      { us: 2,   uk: 1,   eu: 18,   cm: 11.5 },
      { us: 3,   uk: 2,   eu: 19,   cm: 12.5 },
      { us: 4,   uk: 3,   eu: 20,   cm: 13 },
      { us: 5,   uk: 4,   eu: 21,   cm: 14 },
      { us: 6,   uk: 5,   eu: 22,   cm: 14.5 },
      { us: 7,   uk: 6,   eu: 23,   cm: 15 },
      { us: 8,   uk: 7,   eu: 25,   cm: 16 },
      { us: 9,   uk: 8,   eu: 26.5, cm: 17 },
      { us: 10,  uk: 9,   eu: 28,   cm: 17.5 },
      { us: 11,  uk: 10,  eu: 29,   cm: 18 },
      { us: 12,  uk: 11,  eu: 30.5, cm: 19 },
      { us: 13,  uk: 12,  eu: 32,   cm: 20 },
      { us: 1,   uk: 13,  eu: 33,   cm: 20.5, youth: true },
      { us: 2,   uk: 1,   eu: 34,   cm: 21, youth: true },
      { us: 3,   uk: 2,   eu: 35,   cm: 22, youth: true },
      { us: 4,   uk: 3,   eu: 36,   cm: 22.5, youth: true },
      { us: 5,   uk: 4,   eu: 37,   cm: 23, youth: true },
      { us: 6,   uk: 5,   eu: 38,   cm: 23.5, youth: true },
      { us: 7,   uk: 6,   eu: 39,   cm: 24, youth: true }
    ]
  };

  var SYSTEMS = ['us', 'uk', 'eu', 'cm'];
  var SYS_LABEL = { us: 'US', uk: 'UK', eu: 'EU', cm: 'CM' };
  var GENDER_LABEL = { men: 'Men', women: 'Women', kids: 'Kids' };

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function fmtSize(v) {
    return (v % 1 === 0) ? String(v) : String(v);
  }

  function convert() {
    resultsEl.hidden = true;
    setStatus('');

    var table = TABLES[genderEl.value];
    var from = fromEl.value, to = toEl.value;
    var raw = sizeEl.value.trim();

    if (!raw) { setStatus('Enter a shoe size.', 'is-error'); return; }
    var size = parseFloat(raw);
    if (isNaN(size) || size <= 0) { setStatus('Enter a valid shoe size.', 'is-error'); return; }
    if (from === to) {
      outEl.textContent = fmtSize(size) + ' ' + SYS_LABEL[to];
      detailEl.textContent = 'Same system — no conversion needed.';
      resultsEl.hidden = false;
      return;
    }

    /* Exact match first, then closest by absolute difference */
    var best = null, bestDiff = Infinity;
    table.forEach(function (row) {
      var d = Math.abs(row[from] - size);
      if (d < bestDiff) { bestDiff = d; best = row; }
    });

    if (!best || bestDiff > 3) {
      setStatus('Size is outside the table range for ' + GENDER_LABEL[genderEl.value].toLowerCase() + '.', 'is-error');
      return;
    }

    var approx = bestDiff > 0.001;
    outEl.textContent = fmtSize(best[to]) + ' ' + SYS_LABEL[to];
    detailEl.textContent =
      SYS_LABEL[from] + ' ' + fmtSize(size) + ' (' + GENDER_LABEL[genderEl.value].toLowerCase() + ') ≈ ' +
      SYS_LABEL[to] + ' ' + fmtSize(best[to]) +
      (approx ? ' — closest match to ' + SYS_LABEL[from] + ' ' + fmtSize(best[from]) : '');

    resultsEl.hidden = false;
    setStatus(approx ? 'Closest match shown.' : 'Converted.', approx ? '' : 'is-success');
  }

  btn.addEventListener('click', convert);
  swapBtn.addEventListener('click', function () {
    var t = fromEl.value;
    fromEl.value = toEl.value;
    toEl.value = t;
    convert();
  });
  [genderEl, fromEl, toEl, sizeEl].forEach(function (el) {
    el.addEventListener('change', convert);
    if (el === sizeEl) el.addEventListener('input', convert);
  });
  sizeEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') convert(); });

  /* Presets for programmatic pages */
  if (window.SS_GENDER && TABLES[window.SS_GENDER]) genderEl.value = window.SS_GENDER;
  if (window.SS_FROM && SYSTEMS.indexOf(window.SS_FROM) !== -1) fromEl.value = window.SS_FROM;
  if (window.SS_TO && SYSTEMS.indexOf(window.SS_TO) !== -1) toEl.value = window.SS_TO;
  if (window.SS_SIZE != null) sizeEl.value = window.SS_SIZE;

  convert();
})();
