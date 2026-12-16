(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var status = $('pt-status');
  var unit = 'metric';
  var fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

  var CONFIG = {
    metric: { length: 'm', width: 'm', height: 'm', area: 'm²', vol: 'L', door: 2, win: 1.5, coverage: 10, cans: [[20, 'L'], [10, 'L'], [5, 'L'], [1, 'L']] },
    imperial: { length: 'ft', width: 'ft', height: 'ft', area: 'ft²', vol: 'gal', door: 21, win: 16, coverage: 350, cans: [[5, 'gal'], [1, 'gal'], [0.25, 'gal']] }
  };

  function setStatus(msg, isErr) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isErr ? ' is-error' : '');
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function num(id) { var v = parseFloat($(id).value); return isFinite(v) ? v : NaN; }

  function canLabel(size, unitLabel) {
    if (unit === 'imperial' && size === 0.25) return '1 qt';
    if (unit === 'imperial' && size === 1) return '1 gal';
    if (unit === 'imperial' && size === 5) return '5 gal';
    return size + ' ' + unitLabel;
  }

  function suggestCans(needed) {
    // greedy largest-first; returns array of [size, unit] and total volume
    var cfg = CONFIG[unit];
    var remaining = needed;
    var picks = [];
    var guard = 0;
    while (remaining > 0.001 && guard++ < 200) {
      var chosen = null;
      for (var i = 0; i < cfg.cans.length; i++) {
        if (cfg.cans[i][0] <= remaining + 0.0001) { chosen = cfg.cans[i]; break; }
      }
      if (!chosen) chosen = cfg.cans[cfg.cans.length - 1]; // smallest can
      picks.push(chosen);
      remaining -= chosen[0];
    }
    return picks;
  }

  function calculate() {
    var cfg = CONFIG[unit];
    var L = num('pt-length'), W = num('pt-width'), H = num('pt-height');
    if (!isFinite(L) || !isFinite(W) || !isFinite(H) || L <= 0 || W <= 0 || H <= 0) {
      setStatus('Please enter room dimensions.', true);
      $('pt-results').hidden = true;
      return;
    }

    var doors = Math.max(0, num('pt-doors') || 0);
    var windows = Math.max(0, num('pt-windows') || 0);
    var coats = parseInt($('pt-coats').value, 10) || 2;
    var coverage = num('pt-coverage');
    if (!isFinite(coverage) || coverage <= 0) coverage = cfg.coverage;
    var includeCeiling = $('pt-ceiling').checked;

    var wallArea = 2 * (L + W) * H;
    var ceilingArea = includeCeiling ? L * W : 0;
    var gross = wallArea + ceilingArea;
    var deductions = doors * cfg.door + windows * cfg.win;
    var net = Math.max(0, gross - deductions);
    var total = net * coats;
    var needed = Math.ceil((total / coverage) * 10) / 10;
    var cans = suggestCans(needed);

    // summarize cans: count per size
    var counts = {};
    cans.forEach(function (c) { var k = c[0]; counts[k] = (counts[k] || 0) + 1; });
    var canTxt = Object.keys(counts).map(function (k) {
      return counts[k] + ' × ' + canLabel(parseFloat(k), cfg.vol);
    }).join(' + ');

    $('pt-results').hidden = false;
    $('pt-gross').textContent = fmt.format(gross) + ' ' + cfg.area;
    $('pt-gross-sub').textContent = includeCeiling ? 'walls + ceiling' : 'walls only';
    $('pt-deduct').textContent = fmt.format(deductions) + ' ' + cfg.area;
    $('pt-net').textContent = fmt.format(net) + ' ' + cfg.area;
    $('pt-net-sub').textContent = doors + ' door' + (doors === 1 ? '' : 's') + ', ' + windows + ' window' + (windows === 1 ? '' : 's');
    $('pt-total').textContent = fmt.format(total) + ' ' + cfg.area;
    $('pt-total-sub').textContent = coats + ' coat' + (coats === 1 ? '' : 's') + ' at ' + fmt.format(coverage) + ' ' + cfg.area + '/' + cfg.vol;
    $('pt-needed').textContent = fmt.format(needed) + ' ' + cfg.vol;
    $('pt-needed-sub').textContent = 'rounded up';
    $('pt-cans').textContent = canTxt || '—';
    setStatus('');
  }

  function applyUnit() {
    var cfg = CONFIG[unit];
    document.querySelectorAll('.pt-unit').forEach(function (el) { el.textContent = cfg.length; });
    document.querySelectorAll('.pt-unit-area').forEach(function (el) { el.textContent = cfg.area; });
    document.querySelectorAll('.pt-door').forEach(function (el) { el.textContent = cfg.door; });
    document.querySelectorAll('.pt-win').forEach(function (el) { el.textContent = cfg.win; });
    $('pt-coverage').value = cfg.coverage;
  }

  document.querySelectorAll('.mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.mode-tab').forEach(function (t) { t.classList.remove('is-active'); });
      tab.classList.add('is-active');
      unit = tab.dataset.unit;
      applyUnit();
    });
  });

  $('pt-calc').addEventListener('click', calculate);
  $('pt-clear').addEventListener('click', function () {
    ['pt-length', 'pt-width', 'pt-height'].forEach(function (id) { $(id).value = ''; });
    $('pt-doors').value = '1'; $('pt-windows').value = '1';
    $('pt-coats').value = '2'; $('pt-ceiling').checked = false;
    applyUnit();
    $('pt-results').hidden = true;
    setStatus('');
  });

  applyUnit();
})();
