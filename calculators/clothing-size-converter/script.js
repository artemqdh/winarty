(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var genderEl = $('cs-gender'), fromEl = $('cs-from'), toEl = $('cs-to');
  var sizeEl = $('cs-size');
  var btn = $('cs-btn'), swapBtn = $('cs-swap');
  var resultsEl = $('cs-results');
  var outEl = $('cs-out'), detailEl = $('cs-detail');
  var statusEl = $('cs-status');

  /* Standard size chart — each row aligns across systems */
  var TABLES = {
    men: [
      { us: 'XS', uk: '34', eu: '44', jp: 'XS' },
      { us: 'S',  uk: '36', eu: '46', jp: 'S' },
      { us: 'M',  uk: '38', eu: '48', jp: 'M' },
      { us: 'L',  uk: '40', eu: '50', jp: 'L' },
      { us: 'XL', uk: '42', eu: '52', jp: 'XL' },
      { us: 'XXL', uk: '44', eu: '54', jp: 'XXL' }
    ],
    women: [
      { us: '2',  uk: '6',  eu: '34', jp: '5' },
      { us: '4',  uk: '8',  eu: '36', jp: '7' },
      { us: '6',  uk: '10', eu: '38', jp: '9' },
      { us: '8',  uk: '12', eu: '40', jp: '11' },
      { us: '10', uk: '14', eu: '42', jp: '13' },
      { us: '12', uk: '16', eu: '44', jp: '15' }
    ]
  };

  var SYSTEMS = ['us', 'uk', 'eu', 'jp'];
  var SYS_LABEL = { us: 'US', uk: 'UK', eu: 'EU', jp: 'JP' };
  var GENDER_LABEL = { men: 'Men', women: 'Women' };

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function normalize(v) {
    return String(v).trim().toUpperCase();
  }

  function convert() {
    resultsEl.hidden = true;
    setStatus('');

    var table = TABLES[genderEl.value];
    var from = fromEl.value, to = toEl.value;
    var raw = sizeEl.value.trim();

    if (!raw) { setStatus('Enter a clothing size.', 'is-error'); return; }
    if (from === to) {
      outEl.textContent = raw.toUpperCase();
      detailEl.textContent = 'Same system — no conversion needed.';
      resultsEl.hidden = false;
      return;
    }

    var needle = normalize(raw);
    var row = null;
    table.forEach(function (r) {
      if (normalize(r[from]) === needle) row = r;
    });

    if (!row) {
      var valid = table.map(function (r) { return r[from]; }).join(', ');
      setStatus('"' + raw + '" is not a standard ' + GENDER_LABEL[genderEl.value].toLowerCase() + ' ' + SYS_LABEL[from] + ' size. Valid: ' + valid, 'is-error');
      return;
    }

    outEl.textContent = row[to];
    detailEl.textContent = SYS_LABEL[from] + ' ' + row[from] + ' (' + GENDER_LABEL[genderEl.value].toLowerCase() + ') = ' + SYS_LABEL[to] + ' ' + row[to];
    resultsEl.hidden = false;
    setStatus('Converted.', 'is-success');
  }

  btn.addEventListener('click', convert);
  swapBtn.addEventListener('click', function () {
    var t = fromEl.value;
    fromEl.value = toEl.value;
    toEl.value = t;
    convert();
  });
  [genderEl, fromEl, toEl].forEach(function (el) { el.addEventListener('change', convert); });
  sizeEl.addEventListener('input', convert);
  sizeEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') convert(); });

  /* Presets for programmatic pages */
  if (window.CS_GENDER && TABLES[window.CS_GENDER]) genderEl.value = window.CS_GENDER;
  if (window.CS_FROM && SYSTEMS.indexOf(window.CS_FROM) !== -1) fromEl.value = window.CS_FROM;
  if (window.CS_TO && SYSTEMS.indexOf(window.CS_TO) !== -1) toEl.value = window.CS_TO;
  if (window.CS_SIZE != null) sizeEl.value = window.CS_SIZE;

  convert();
})();
