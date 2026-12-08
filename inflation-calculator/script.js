/* ===== Inflation Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  $('btn-calculate').addEventListener('click', () => {
    const amount = parseFloat($('amount').value);
    const years = parseFloat($('years').value);
    const ratePct = parseFloat($('rate').value);

    if (isNaN(amount) || isNaN(years) || isNaN(ratePct) || amount < 0 || years < 0 || ratePct < 0) {
      setStatus('Please enter valid positive numbers.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    const inflation = ratePct / 100;
    const factor = Math.pow(1 + inflation, years);

    const futureCost = amount * factor;
    const futurePower = amount / factor;
    const erosion = futureCost - amount;

    $('res-cost').textContent = currency.format(futureCost);
    $('res-power').textContent = currency.format(futurePower);
    $('res-erosion').textContent = currency.format(erosion);
    $('results').style.display = 'grid';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    $('amount').value = '';
    $('years').value = '';
    $('rate').value = '3';
    $('results').style.display = 'none';
    setStatus('');
  });
})();
