(function () {
  'use strict';

  var BASES = [
    { id: 'bin',    label: 'Binary',       radix: 2 },
    { id: 'oct',    label: 'Octal',        radix: 8 },
    { id: 'dec',    label: 'Decimal',      radix: 10 },
    { id: 'hex',    label: 'Hexadecimal',  radix: 16 },
    { id: 'ascii',  label: 'ASCII Text',   radix: null }
  ];

  var valueEl = document.getElementById('nb-value');
  var fromEl = document.getElementById('nb-from');
  var toEl = document.getElementById('nb-to');
  var btn = document.getElementById('nb-btn');
  var swapBtn = document.getElementById('nb-swap');
  var resultEl = document.getElementById('nb-result');
  var outEl = document.getElementById('nb-out');
  var stepsEl = document.getElementById('nb-steps');
  var statusEl = document.getElementById('nb-status');

  function baseLabel(id) {
    var b = BASES.find(function (x) { return x.id === id; });
    return b ? b.label : id;
  }

  function baseById(id) {
    return BASES.find(function (x) { return x.id === id; });
  }

  BASES.forEach(function (b) {
    var o1 = document.createElement('option');
    o1.value = b.id;
    o1.textContent = b.label;
    fromEl.appendChild(o1);
    var o2 = document.createElement('option');
    o2.value = b.id;
    o2.textContent = b.label;
    toEl.appendChild(o2);
  });

  if (window.NB_FROM && baseById(window.NB_FROM)) fromEl.value = window.NB_FROM;
  if (window.NB_TO && baseById(window.NB_TO)) toEl.value = window.NB_TO;

  if (!fromEl.value) fromEl.value = 'dec';
  if (!toEl.value) toEl.value = 'hex';
  if (window.NB_VALUE != null) valueEl.value = window.NB_VALUE;

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function parseNumericBase(input, radix, label) {
    var s = input.trim();
    if (!s) throw new Error('Enter a value to convert.');
    var cleaned = s.toLowerCase().replace(/^0x/, '');
    if (!/^-?[0-9a-f]+$/.test(cleaned)) throw new Error('Invalid ' + label + ' value: "' + s + '".');
    var dec = parseInt(cleaned, radix);
    if (isNaN(dec)) throw new Error('Invalid ' + label + ' value: "' + s + '".');
    return dec;
  }

  function decToBase(dec, radix) {
    return dec.toString(radix);
  }

  function convert() {
    var from = baseById(fromEl.value);
    var to = baseById(toEl.value);
    var raw = valueEl.value;

    resultEl.hidden = true;
    setStatus('');

    if (from.id === to.id) {
      outEl.textContent = raw.trim();
      stepsEl.textContent = 'Same base — no conversion needed.';
      resultEl.hidden = false;
      return;
    }

    try {
      if (from.id === 'ascii') {
        // text -> per-char codes -> target base (space separated)
        var chars = Array.from(raw);
        if (!chars.length) throw new Error('Enter some text to convert.');
        var parts = [];
        var decParts = [];
        chars.forEach(function (ch) {
          var code = ch.charCodeAt(0);
          decParts.push(String(code));
          parts.push(to.id === 'ascii' ? ch : code.toString(to.radix));
        });
        outEl.textContent = parts.join(' ');
        var preview = chars.slice(0, 8).join('') + (chars.length > 8 ? '…' : '');
        stepsEl.textContent = 'ASCII "' + preview + '" -> Decimal ' + decParts.join(', ') + ' -> ' + baseLabel(to.id) + ' ' + parts.join(' ');
      } else if (to.id === 'ascii') {
        // numeric tokens -> char codes -> text
        var tokens = raw.trim().split(/[\s,]+/).filter(Boolean);
        if (!tokens.length) throw new Error('Enter numeric values to convert.');
        var decs = tokens.map(function (t) { return parseNumericBase(t, from.radix, baseLabel(from.id)); });
        var text = decs.map(function (d) { return String.fromCharCode(d); }).join('');
        outEl.textContent = text;
        stepsEl.textContent = baseLabel(from.id) + ' ' + tokens.join(' ') + ' -> Decimal ' + decs.join(', ') + ' -> ASCII "' + text + '"';
      } else {
        var decVal = parseNumericBase(raw, from.radix, baseLabel(from.id));
        var outVal = decToBase(decVal, to.radix);
        var fromStr = raw.trim().toLowerCase().replace(/^0x/, '');
        if (from.id === 'hex' && raw.trim().indexOf('0x') === 0) fromStr = '0x' + fromStr;
        outEl.textContent = outVal;
        stepsEl.textContent = baseLabel(from.id) + ' ' + fromStr + ' -> Decimal ' + decVal + ' -> ' + baseLabel(to.id) + ' ' + outVal;
      }
      resultEl.hidden = false;
      setStatus('Converted.', 'is-success');
    } catch (err) {
      outEl.textContent = '—';
      stepsEl.textContent = '';
      resultEl.hidden = true;
      setStatus(err.message, 'is-error');
    }
  }

  btn.addEventListener('click', convert);
  valueEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') convert(); });
  swapBtn.addEventListener('click', function () {
    var t = fromEl.value;
    fromEl.value = toEl.value;
    toEl.value = t;
    convert();
  });
  [fromEl, toEl].forEach(function (el) { el.addEventListener('change', convert); });
  valueEl.addEventListener('input', convert);

  convert();
})();
