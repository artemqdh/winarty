(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var status = $('rf-status');
  var unit = 'metric';
  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  var numFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

  var M2_TO_FT2 = 10.7639;
  var PITCH = { '1.054': '4:12', '1.083': '5:12', '1.118': '6:12', '1.158': '7:12', '1.202': '8:12', '1.25': '9:12', '1.302': '10:12', '1.414': '12:12' };
  var MATERIALS = {
    asphalt: { label: 'bundles', per: 'square' },
    metal: { label: 'sheets', per: null },
    tile: { label: 'tiles', per: 'square' },
    slate: { label: 'slates', per: 'square' }
  };

  function setStatus(msg, isErr) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isErr ? ' is-error' : '');
  }

  function num(id) { var v = parseFloat($(id).value); return isFinite(v) ? v : NaN; }

  function calculate() {
    var L = num('rf-length'), W = num('rf-width');
    if (!isFinite(L) || !isFinite(W) || L <= 0 || W <= 0) {
      setStatus('Please enter roof length and width.', true);
      $('rf-results').hidden = true;
      return;
    }

    var pitchMult = parseFloat($('rf-pitch').value) || 1.118;
    var pitchLabel = PITCH[$('rf-pitch').value] || '';
    var overhang = num('rf-overhang');
    if (!isFinite(overhang) || overhang < 0) overhang = unit === 'metric' ? 0.15 : 0.5;
    var waste = num('rf-waste');
    if (!isFinite(waste) || waste < 0) waste = 10;
    var material = $('rf-material').value;
    var price = num('rf-price');

    var unitLabel = unit === 'metric' ? 'm²' : 'ft²';
    var conv = unit === 'metric' ? M2_TO_FT2 : 1; // to ft²

    var footprint = (L + 2 * overhang) * (W + 2 * overhang);
    var roofArea = footprint * pitchMult;
    var roofAreaWithWaste = roofArea * (1 + waste / 100);
    var footprintFt2 = footprint * conv;
    var roofFt2 = roofAreaWithWaste * conv;
    var squares = roofFt2 / 100;

    var qty, qtyLabel;
    if (material === 'asphalt') {
      qty = Math.ceil(squares * 3);
      qtyLabel = qty + ' bundles (≈' + numFmt.format(squares) + ' squares)';
    } else if (material === 'metal') {
      qty = Math.ceil(roofFt2 / 32);
      qtyLabel = qty + ' sheets';
    } else if (material === 'tile') {
      qty = Math.ceil(squares * 80);
      qtyLabel = qty + ' tiles';
    } else {
      qty = Math.ceil(squares * 100);
      qtyLabel = qty + ' slates';
    }

    $('rf-results').hidden = false;
    $('rf-footprint').textContent = numFmt.format(footprint) + ' ' + unitLabel;
    $('rf-footprint-sub').textContent = 'incl. ' + numFmt.format(overhang) + ' ' + (unit === 'metric' ? 'm' : 'ft') + ' overhang';
    $('rf-roofarea').textContent = numFmt.format(roofAreaWithWaste) + ' ' + unitLabel;
    $('rf-roofarea-sub').textContent = pitchLabel + ' pitch × ' + waste + '% waste';
    $('rf-squares').textContent = numFmt.format(squares);
    $('rf-material-qty').textContent = qtyLabel;
    $('rf-material-sub').textContent = MATERIALS[material].label + ' · ' + waste + '% waste included';

    if (isFinite(price) && price > 0) {
      $('rf-cost-card').hidden = false;
      $('rf-cost').textContent = money.format(squares * price);
    } else {
      $('rf-cost-card').hidden = true;
    }
    setStatus('');
  }

  function applyUnit() {
    var u = unit === 'metric' ? 'm' : 'ft';
    document.querySelectorAll('.rf-unit-l').forEach(function (el) { el.textContent = u; });
    document.querySelectorAll('.rf-unit-w').forEach(function (el) { el.textContent = u; });
    document.querySelectorAll('.rf-unit-o').forEach(function (el) { el.textContent = u; });
    $('rf-overhang').value = unit === 'metric' ? '0.15' : '0.5';
  }

  document.querySelectorAll('.mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.mode-tab').forEach(function (t) { t.classList.remove('is-active'); });
      tab.classList.add('is-active');
      unit = tab.dataset.unit;
      applyUnit();
    });
  });

  $('rf-calc').addEventListener('click', calculate);
  $('rf-clear').addEventListener('click', function () {
    ['rf-length', 'rf-width', 'rf-price'].forEach(function (id) { $(id).value = ''; });
    $('rf-overhang').value = unit === 'metric' ? '0.15' : '0.5';
    $('rf-waste').value = '10';
    $('rf-pitch').value = '1.118';
    $('rf-material').value = 'asphalt';
    $('rf-results').hidden = true;
    setStatus('');
  });

  applyUnit();
})();
