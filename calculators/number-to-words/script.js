(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var inputEl = $('n2w-input');
  var btn = $('n2w-btn');
  var outputEl = $('n2w-output');
  var copyBtn = $('n2w-copy');
  var statusEl = $('n2w-status');

  var ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen',
    'Eighteen', 'Nineteen'];
  var TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function under1000(n) {
    var parts = [];
    var h = Math.floor(n / 100);
    var rem = n % 100;
    if (h) parts.push(ONES[h] + ' Hundred');
    if (rem) {
      if (rem < 20) parts.push(ONES[rem]);
      else {
        var t = Math.floor(rem / 10), o = rem % 10;
        parts.push(TENS[t] + (o ? '-' + ONES[o] : ''));
      }
    }
    return parts.join(' ');
  }

  /* Integer -> words, up to trillions */
  function intToWords(n) {
    if (n === 0) return 'Zero';
    var scales = [
      [1000000000000, 'Trillion'],
      [1000000000, 'Billion'],
      [1000000, 'Million'],
      [1000, 'Thousand']
    ];
    var parts = [];
    var remaining = n;
    scales.forEach(function (s) {
      var count = Math.floor(remaining / s[0]);
      if (count) {
        parts.push(under1000(count) + ' ' + s[1]);
        remaining -= count * s[0];
      }
    });
    if (remaining) parts.push(under1000(remaining));
    return parts.join(' ');
  }

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  var MODE = window.N2W_MODE || 'plain'; // 'plain' | 'usd' | 'eur'

  function convert() {
    var raw = inputEl.value.trim();
    outputEl.value = '';
    setStatus('');
    if (!raw) { setStatus('Enter a number.', 'is-error'); return; }

    var num;
    if (raw.indexOf(',') !== -1) raw = raw.replace(/,/g, '');
    num = Number(raw);
    if (isNaN(num) || !isFinite(num)) { setStatus('Please enter a valid number.', 'is-error'); return; }
    if (num < 0) { setStatus('Negative numbers are not supported.', 'is-error'); return; }
    if (num >= 1e15) { setStatus('Please enter a number below one quadrillion.', 'is-error'); return; }

    var intPart = Math.floor(num);
    var frac = num - intPart;
    var cents = Math.round(frac * 100);

    var words = intToWords(intPart) || 'Zero';
    var result;

    if (MODE === 'usd' || MODE === 'eur') {
      var unit = MODE === 'usd' ? 'Dollar' : 'Euro';
      var unitPlural = unit + 's';
      var centName = MODE === 'usd' ? 'Cent' : 'Cent';
      var base = words + ' ' + (intPart === 1 ? unit : unitPlural);
      if (cents > 0) {
        result = base + ' and ' + intToWords(cents) + ' ' + (cents === 1 ? centName : centName + 's');
      } else {
        result = base + ' only';
      }
      if (intPart === 0 && cents > 0) {
        result = intToWords(cents) + ' ' + (cents === 1 ? centName : centName + 's');
      }
    } else {
      result = words;
      if (cents > 0) {
        var fracStr = String(cents).padStart(2, '0');
        result += ' and ' + fracStr + '/100';
      }
    }

    outputEl.value = result;
    setStatus('Converted.', 'is-success');
  }

  btn.addEventListener('click', convert);
  inputEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') convert(); });
  copyBtn.addEventListener('click', function () {
    var text = outputEl.value;
    if (!text) { setStatus('Nothing to copy yet.', 'is-error'); return; }
    function done() {
      var old = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(function () { copyBtn.textContent = old; }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { setStatus('Copy failed.', 'is-error'); }
      document.body.removeChild(ta);
    }
  });

  /* Preset for programmatic pages */
  if (window.N2W_VALUE != null) inputEl.value = window.N2W_VALUE;

  convert();
})();
