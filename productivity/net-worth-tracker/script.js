(function () {
  'use strict';

  var LS_CURRENT = 'winarty_net_worth_current';
  var LS_HISTORY = 'winarty_net_worth_history';

  var ASSET_IDS = ['cash', 'investments', 'realestate', 'vehicles', 'other-assets'];
  var LIAB_IDS = ['mortgage', 'loans', 'creditcards', 'other-debts'];

  var $ = function (id) { return document.getElementById(id); };
  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  function el(id) { return $(id); }

  function num(id) {
    var v = parseFloat($(id).value);
    return isNaN(v) ? 0 : v;
  }

  function readInputs() {
    var assets = {}, liabilities = {};
    ASSET_IDS.forEach(function (k) { assets[k] = num('nw-a-' + k); });
    LIAB_IDS.forEach(function (k) { liabilities[k] = num('nw-l-' + k); });
    return { assets: assets, liabilities: liabilities };
  }

  function totals(state) {
    var a = 0, l = 0;
    Object.keys(state.assets).forEach(function (k) { a += state.assets[k]; });
    Object.keys(state.liabilities).forEach(function (k) { l += state.liabilities[k]; });
    return { assets: a, liabilities: l, netWorth: a - l };
  }

  function paintCard(elId, value, label, isNet) {
    var card = $(elId);
    card.querySelector('.vr-card-value').textContent = money.format(value);
    card.querySelector('.vr-card-sub').textContent = label;
    card.classList.remove('vr-card--accent', 'nw-negative');
    if (isNet) {
      if (value >= 0) card.classList.add('vr-card--accent');
      else card.classList.add('nw-negative');
    }
  }

  function recalc() {
    var state = readInputs();
    var t = totals(state);
    paintCard('nw-card-assets', t.assets, 'total assets', false);
    paintCard('nw-card-liab', t.liabilities, 'total liabilities', false);
    paintCard('nw-card-net', t.netWorth, t.netWorth >= 0 ? 'positive net worth' : 'negative net worth', true);

    var anyInput = ASSET_IDS.concat(LIAB_IDS).some(function (k) {
      var id = (ASSET_IDS.indexOf(k) >= 0 ? 'nw-a-' : 'nw-l-') + k;
      return $(id).value.trim() !== '' && num(id) !== 0;
    });
    $('nw-save-snapshot').disabled = !anyInput;
    $('nw-results').hidden = false;
    saveCurrent(state, t);
    updateDelta();
    renderChart();
    return t;
  }

  function saveCurrent(state, t) {
    try {
      localStorage.setItem(LS_CURRENT, JSON.stringify({ state: state, totals: t, savedAt: Date.now() }));
    } catch (e) {}
  }

  function getHistory() {
    try { return JSON.parse(localStorage.getItem(LS_HISTORY)) || []; }
    catch (e) { return []; }
  }

  function setHistory(h) {
    try { localStorage.setItem(LS_HISTORY, JSON.stringify(h)); } catch (e) {}
  }

  function monthLabel(d) {
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  function updateDelta() {
    var h = getHistory();
    var elx = $('nw-delta');
    if (h.length < 2) { elx.textContent = ''; elx.className = 'nw-delta'; return; }
    var last = h[h.length - 1], prev = h[h.length - 2];
    var d = last.netWorth - prev.netWorth;
    elx.textContent = (d >= 0 ? '+' : '−') + money.format(Math.abs(d)).replace('-', '') + ' vs last snapshot';
    elx.className = 'nw-delta ' + (d >= 0 ? 'nw-delta-pos' : 'nw-delta-neg');
  }

  function saveSnapshot() {
    var state = readInputs();
    var t = totals(state);
    var now = new Date();
    var label = monthLabel(now);
    var h = getHistory();
    var existing = h.findIndex(function (s) { return s.label === label; });
    var snap = { label: label, assets: t.assets, liabilities: t.liabilities, netWorth: t.netWorth, date: now.toISOString().slice(0, 10) };
    if (existing >= 0) h[existing] = snap; else h.push(snap);
    setHistory(h);
    renderTable();
    updateDelta();
    renderChart();
    $('nw-status').textContent = 'Snapshot saved for ' + label + '.';
    $('nw-status').className = 'tool-status is-success';
  }

  function deleteSnapshot(label) {
    var h = getHistory().filter(function (s) { return s.label !== label; });
    setHistory(h);
    renderTable();
    updateDelta();
    renderChart();
  }

  function renderTable() {
    var tbody = $('nw-history-body');
    var h = getHistory();
    $('nw-history-wrap').hidden = h.length === 0;
    tbody.innerHTML = '';
    h.slice().reverse().forEach(function (s) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + s.label + '</td><td>' + money.format(s.assets) + '</td><td>' +
        money.format(s.liabilities) + '</td><td class="' + (s.netWorth >= 0 ? 'nw-pos' : 'nw-neg') + '">' +
        money.format(s.netWorth) + '</td><td><button type="button" class="nw-del" data-label="' + s.label + '">×</button></td>';
      tbody.appendChild(tr);
    });
    tbody.querySelectorAll('.nw-del').forEach(function (b) {
      b.addEventListener('click', function () { deleteSnapshot(b.getAttribute('data-label')); });
    });
  }

  function renderChart() {
    var svg = $('nw-chart');
    var h = getHistory();
    if (h.length < 2) { svg.innerHTML = ''; svg.style.display = 'none'; $('nw-chart-wrap').hidden = true; return; }
    svg.style.display = 'block';
    $('nw-chart-wrap').hidden = false;

    var W = 640, H = 180, P = 34;
    var vals = h.map(function (s) { return s.netWorth; });
    var min = Math.min.apply(null, vals.concat([0])), max = Math.max.apply(null, vals.concat([0]));
    if (max === min) max = min + 1;
    var span = max - min;
    var x = function (i) { return P + (W - 2 * P) * (h.length === 1 ? 0.5 : i / (h.length - 1)); };
    var y = function (v) { return H - P - (H - 2 * P) * (v - min) / span; };

    var parts = [];
    /* zero line */
    if (min < 0 && max > 0) {
      parts.push('<line x1="' + P + '" y1="' + y(0) + '" x2="' + (W - P) + '" y2="' + y(0) + '" stroke="#475569" stroke-width="1" stroke-dasharray="4 4"/>');
    }
    /* area fill */
    var line = h.map(function (s, i) { return x(i) + ',' + y(s.netWorth); }).join(' ');
    var area = P + ',' + (H - P) + ' ' + line + ' ' + (W - P) + ',' + (H - P);
    var lastV = h[h.length - 1].netWorth;
    var color = lastV >= 0 ? '#22d3ee' : '#f87171';
    parts.push('<polygon points="' + area + '" fill="' + (lastV >= 0 ? 'rgba(34,211,238,0.08)' : 'rgba(248,113,113,0.08)') + '"/>');
    parts.push('<polyline points="' + line + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round"/>');
    h.forEach(function (s, i) {
      parts.push('<circle cx="' + x(i) + '" cy="' + y(s.netWorth) + '" r="4" fill="' + color + '" stroke="#0b1120" stroke-width="2"><title>' + s.label + ': ' + money.format(s.netWorth) + '</title></circle>');
    });
    /* x labels */
    h.forEach(function (s, i) {
      if (h.length <= 8 || i % Math.ceil(h.length / 8) === 0 || i === h.length - 1) {
        parts.push('<text x="' + x(i) + '" y="' + (H - 8) + '" fill="#64748b" font-size="10" text-anchor="middle">' + s.label + '</text>');
      }
    });
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = parts.join('');
  }

  function restore() {
    var raw;
    try { raw = localStorage.getItem(LS_CURRENT); } catch (e) { return; }
    if (!raw) return;
    try {
      var saved = JSON.parse(raw);
      var st = saved.state || saved;
      ASSET_IDS.forEach(function (k) { var elx = $('nw-a-' + k); if (elx && st.assets) elx.value = st.assets[k] || ''; });
      LIAB_IDS.forEach(function (k) { var elx = $('nw-l-' + k); if (elx && st.liabilities) elx.value = st.liabilities[k] || ''; });
    } catch (e) {}
  }

  function exportJSON() {
    var state = readInputs();
    var t = totals(state);
    var payload = { exportedAt: new Date().toISOString(), inputs: state, totals: t, history: getHistory() };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'winarty-net-worth.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importJSON(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        var st = data.inputs || data.state || data;
        if (!st.assets && !st.liabilities) throw new Error('bad');
        ASSET_IDS.forEach(function (k) { var elx = $('nw-a-' + k); if (elx) elx.value = (st.assets && st.assets[k]) || ''; });
        LIAB_IDS.forEach(function (k) { var elx = $('nw-l-' + k); if (elx) elx.value = (st.liabilities && st.liabilities[k]) || ''; });
        if (Array.isArray(data.history)) setHistory(data.history);
        recalc();
        renderTable();
        $('nw-status').textContent = 'Imported successfully.';
        $('nw-status').className = 'tool-status is-success';
      } catch (e) {
        $('nw-status').textContent = 'Invalid file — could not import.';
        $('nw-status').className = 'tool-status is-error';
      }
    };
    reader.readAsText(file);
  }

  function clearAll() {
    if (!confirm('Clear all net worth data and history? This cannot be undone.')) return;
    ASSET_IDS.concat(LIAB_IDS).forEach(function (k) {
      var id = (ASSET_IDS.indexOf(k) >= 0 ? 'nw-a-' : 'nw-l-') + k;
      $(id).value = '';
    });
    try {
      localStorage.removeItem(LS_CURRENT);
      localStorage.removeItem(LS_HISTORY);
    } catch (e) {}
    recalc();
    renderTable();
    $('nw-status').textContent = 'All data cleared.';
    $('nw-status').className = 'tool-status';
  }

  /* wire inputs */
  ASSET_IDS.concat(LIAB_IDS).forEach(function (k) {
    var id = (ASSET_IDS.indexOf(k) >= 0 ? 'nw-a-' : 'nw-l-') + k;
    var input = $(id);
    if (input) input.addEventListener('input', recalc);
  });

  $('nw-save-snapshot').addEventListener('click', saveSnapshot);
  $('nw-export').addEventListener('click', exportJSON);
  $('nw-import').addEventListener('click', function () { $('nw-import-file').click(); });
  $('nw-import-file').addEventListener('change', function (e) {
    if (e.target.files && e.target.files[0]) importJSON(e.target.files[0]);
    e.target.value = '';
  });
  $('nw-clear').addEventListener('click', clearAll);

  restore();
  recalc();
  renderTable();
})();
