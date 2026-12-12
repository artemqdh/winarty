(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var numEl = $('rn-number'), romanEl = $('rn-roman');
  var clearBtn = $('rn-clear');
  var resultsEl = $('rn-results');
  var resultEl = $('rn-result'), resultSub = $('rn-result-sub');
  var breakdownEl = $('rn-breakdown');
  var statusEl = $('rn-status');

  var MAP = [
    ['M', 1000], ['CM', 900], ['D', 500], ['CD', 400],
    ['C', 100], ['XC', 90], ['L', 50], ['XL', 40],
    ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]
  ];
  var VALID = /^[IVXLCDM]+$/;
  var isUpdating = false;

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function toRoman(n) {
    var out = '';
    var parts = [];
    var remaining = n;
    MAP.forEach(function (pair) {
      var sym = pair[0], val = pair[1];
      while (remaining >= val) {
        out += sym;
        parts.push(sym);
        remaining -= val;
      }
    });
    return { roman: out, parts: parts };
  }

  function fromRoman(str) {
    /* strict-ish parse: validate chars, then greedy subtractive scan */
    var s = str.toUpperCase().replace(/\s+/g, '');
    if (!VALID.test(s)) return null;
    var total = 0, prev = 0, i = s.length;
    var vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    /* scan right-to-left: subtract if current < next */
    while (i > 0) {
      /* try two-char first */
      var two = s.slice(Math.max(0, i - 2), i);
      var one = s[i - 1];
      var consumed = 0, val = 0;
      var pairs = { IV: 4, IX: 9, XL: 40, XC: 90, CD: 400, CM: 900 };
      if (i >= 2 && pairs[two] !== undefined) {
        val = pairs[two];
        consumed = 2;
      } else {
        val = vals[one];
        consumed = 1;
      }
      if (val === undefined) return null;
      /* standard validation: result must be >0 and within range */
      total += val;
      i -= consumed;
    }
    return total > 0 && total <= 3999 ? total : null;
  }

  function breakdownOf(roman) {
    /* split roman into additive/subtractive tokens for display */
    var tokens = [];
    var i = 0;
    var pairs = { IV: 'IV', IX: 'IX', XL: 'XL', XC: 'XC', CD: 'CD', CM: 'CM' };
    while (i < roman.length) {
      var two = roman.slice(i, i + 2);
      if (pairs[two]) { tokens.push(two); i += 2; }
      else { tokens.push(roman[i]); i += 1; }
    }
    return tokens;
  }

  function showResult(main, sub, breakdown) {
    resultEl.textContent = main;
    resultSub.textContent = sub;
    breakdownEl.textContent = breakdown || '—';
    resultsEl.hidden = false;
  }

  function hideResult() { resultsEl.hidden = true; }

  function syncFromNumber() {
    if (isUpdating) return;
    var raw = numEl.value.trim();
    if (raw === '') { hideResult(); setStatus(''); return; }
    if (!/^\d+$/.test(raw)) {
      setStatus('Enter a whole number between 1 and 3999.', 'is-error');
      hideResult();
      return;
    }
    var n = parseInt(raw, 10);
    if (n < 1 || n > 3999) {
      setStatus('Number must be between 1 and 3999.', 'is-error');
      hideResult();
      return;
    }
    var conv = toRoman(n);
    isUpdating = true;
    romanEl.value = conv.roman;
    isUpdating = false;
    showResult(conv.roman, 'for ' + n, breakdownOf(conv.roman).join(' + '));
    setStatus('Converted.', 'is-success');
  }

  function syncFromRoman() {
    if (isUpdating) return;
    var raw = romanEl.value.trim();
    if (raw === '') { hideResult(); setStatus(''); return; }
    if (!VALID.test(raw.toUpperCase())) {
      setStatus('Invalid Roman numeral — only I, V, X, L, C, D, M allowed.', 'is-error');
      hideResult();
      return;
    }
    var n = fromRoman(raw);
    if (n === null) {
      setStatus('Invalid or out-of-range Roman numeral (1–3999).', 'is-error');
      hideResult();
      return;
    }
    isUpdating = true;
    numEl.value = String(n);
    isUpdating = false;
    var conv = toRoman(n);
    showResult(String(n), conv.roman + ' in Roman numerals', breakdownOf(conv.roman).join(' + '));
    setStatus('Converted.', 'is-success');
  }

  numEl.addEventListener('input', syncFromNumber);
  romanEl.addEventListener('input', syncFromRoman);

  clearBtn.addEventListener('click', function () {
    numEl.value = '';
    romanEl.value = '';
    hideResult();
    setStatus('');
    numEl.focus();
  });

  /* Presets for programmatic pages */
  if (window.RN_NUMBER != null) {
    numEl.value = String(window.RN_NUMBER);
    syncFromNumber();
  } else if (window.RN_ROMAN != null) {
    romanEl.value = String(window.RN_ROMAN);
    syncFromRoman();
  }
})();
