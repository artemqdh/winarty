/* Winarty homepage — quick converter. No dependencies, ~2 KB. */
(function () {
  'use strict';

  var KINDS = {
    temp: {
      fwd: { u1: '°C', u2: '°F', def: '100', calc: function (v) { return v * 9 / 5 + 32; }, fm: '°F = °C × 9/5 + 32' },
      rev: { u1: '°F', u2: '°C', calc: function (v) { return (v - 32) * 5 / 9; }, fm: '°C = (°F − 32) × 5/9' }
    },
    len: {
      fwd: { u1: 'km', u2: 'mi', def: '5', calc: function (v) { return v * 0.621371; }, fm: 'mi = km × 0.621371' },
      rev: { u1: 'mi', u2: 'km', calc: function (v) { return v / 0.621371; }, fm: 'km = mi ÷ 0.621371' }
    },
    wt: {
      fwd: { u1: 'kg', u2: 'lb', def: '70', calc: function (v) { return v * 2.20462; }, fm: 'lb = kg × 2.20462' },
      rev: { u1: 'lb', u2: 'kg', calc: function (v) { return v / 2.20462; }, fm: 'kg = lb ÷ 2.20462' }
    }
  };

  var kind = 'temp', dir = 'fwd', lastNum = null;

  var input = document.getElementById('hm-in');
  var out = document.getElementById('hm-out');
  var u1 = document.getElementById('hm-u1');
  var u2 = document.getElementById('hm-u2');
  var fm = document.getElementById('hm-fm');
  var swapBtn = document.getElementById('hm-swap');
  if (!input || !out) return;

  function fmt(n) {
    return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  }

  function cfg() { return KINDS[kind][dir]; }

  function render() {
    var c = cfg();
    u1.textContent = c.u1;
    u2.textContent = c.u2;
    fm.textContent = c.fm;
    var raw = input.value.trim();
    var v = Number(raw);
    if (raw === '' || !isFinite(v)) {
      lastNum = null;
      out.textContent = '—';
      return;
    }
    var r = c.calc(v);
    if (!isFinite(r)) { lastNum = null; out.textContent = '—'; return; }
    lastNum = r;
    out.textContent = fmt(r);
  }

  function setKind(k) {
    kind = k; dir = 'fwd';
    var tabs = document.querySelectorAll('.hm-tabs button');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].setAttribute('aria-pressed', String(tabs[i].getAttribute('data-k') === k));
    }
    var fwd = KINDS[k].fwd;
    input.value = fwd.def;
    render();
  }

  var tabs = document.querySelectorAll('.hm-tabs button');
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () { setKind(this.getAttribute('data-k')); });
  }

  input.addEventListener('input', render);

  swapBtn.addEventListener('click', function () {
    dir = dir === 'fwd' ? 'rev' : 'fwd';
    if (lastNum !== null) input.value = fmt(lastNum);
    else input.value = '';
    render();
  });

  render();
})();
