/* Winarty homepage — quick converter + tool search. No dependencies. */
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
  var input = document.getElementById('hm-in'), out = document.getElementById('hm-out');
  var u1 = document.getElementById('hm-u1'), u2 = document.getElementById('hm-u2');
  var fm = document.getElementById('hm-fm'), swapBtn = document.getElementById('hm-swap');
  if (!input || !out) return;
  function fmt(n) { return n.toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function cfg() { return KINDS[kind][dir]; }
  function render() {
    var c = cfg();
    u1.textContent = c.u1; u2.textContent = c.u2; fm.textContent = c.fm;
    var raw = input.value.trim(), v = Number(raw);
    if (raw === '' || !isFinite(v)) { lastNum = null; out.textContent = '—'; return; }
    var r = c.calc(v);
    if (!isFinite(r)) { lastNum = null; out.textContent = '—'; return; }
    lastNum = r; out.textContent = fmt(r);
  }
  function setKind(k) {
    kind = k; dir = 'fwd';
    var tabs = document.querySelectorAll('.hm-tabs button');
    for (var i = 0; i < tabs.length; i++) tabs[i].setAttribute('aria-pressed', String(tabs[i].getAttribute('data-k') === k));
    input.value = KINDS[k].fwd.def;
    render();
  }
  var tabs = document.querySelectorAll('.hm-tabs button');
  for (var i = 0; i < tabs.length; i++) tabs[i].addEventListener('click', function () { setKind(this.getAttribute('data-k')); });
  input.addEventListener('input', render);
  swapBtn.addEventListener('click', function () {
    dir = dir === 'fwd' ? 'rev' : 'fwd';
    input.value = lastNum === null ? '' : fmt(lastNum);
    render();
  });
  render();
})();

/* Homepage tool search: lazy-loads ./search-index.json on first focus. */
(function () {
  'use strict';
  var q = document.getElementById('hm-q'), box = document.getElementById('hm-sres');
  if (!q || !box) return;
  var idx = null, loading = null, items = [], sel = -1;
  function load() {
    if (idx) return Promise.resolve(idx);
    if (!loading) loading = fetch('./search-index.json').then(function (r) { return r.json(); }).then(function (d) { return idx = d; }).catch(function () { return idx = []; });
    return loading;
  }
  function show(list) {
    items = list; sel = -1;
    box.innerHTML = '';
    if (!list.length) {
      var li = document.createElement('li');
      li.className = 'hm-snone'; li.textContent = 'No tools found';
      li.setAttribute('role', 'option'); li.setAttribute('aria-disabled', 'true');
      box.appendChild(li); box.hidden = false; q.setAttribute('aria-expanded', 'true');
      return;
    }
    list.forEach(function (e, i) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.className = 'hm-sopt'; a.href = e.u; a.id = 'hm-so' + i;
      a.setAttribute('role', 'option');
      a.appendChild(document.createTextNode(e.n));
      var sm = document.createElement('small'); sm.textContent = e.c; a.appendChild(sm);
      li.appendChild(a); box.appendChild(li);
    });
    box.hidden = false; q.setAttribute('aria-expanded', 'true');
  }
  function hide() { box.hidden = true; box.innerHTML = ''; items = []; sel = -1; q.setAttribute('aria-expanded', 'false'); }
  function run() {
    var s = q.value.trim().toLowerCase();
    if (!s) return hide();
    var scored = [];
    for (var i = 0; i < idx.length; i++) {
      var e = idx[i], n = e.n.toLowerCase(), c = e.c.toLowerCase(), r = -1;
      if (n.indexOf(s) === 0) r = 0; else if (n.indexOf(s) > -1) r = 1; else if (c.indexOf(s) > -1) r = 2;
      if (r > -1) scored.push([r, i, e]);
    }
    scored.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    show(scored.slice(0, 6).map(function (x) { return x[2]; }));
  }
  q.addEventListener('focus', function () { load().then(function () { if (q.value.trim()) run(); }); });
  q.addEventListener('input', function () { load().then(run); });
  q.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (box.hidden || !items.length) return;
      sel = e.key === 'ArrowDown' ? (sel + 1) % items.length : (sel - 1 + items.length) % items.length;
      var opts = box.querySelectorAll('[role="option"]');
      for (var i = 0; i < opts.length; i++) opts[i].setAttribute('aria-selected', String(i === sel));
      if (opts[sel]) opts[sel].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && sel > -1 && items[sel]) {
      e.preventDefault(); window.location.href = items[sel].u;
    } else if (e.key === 'Escape') { hide(); q.value = ''; }
  });
  document.addEventListener('click', function (e) { if (!box.hidden && !e.target.closest('.hm-search')) hide(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || q === document.activeElement) return;
    var a = document.activeElement;
    if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return;
    e.preventDefault(); q.focus();
  });
})();
