/* ===== Compound Interest Calculator — 100% client-side ===== */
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
    const principal = parseFloat($('principal').value) || 0;
    const monthly = parseFloat($('monthly').value) || 0;
    const ratePct = parseFloat($('rate').value);
    const years = parseFloat($('years').value);
    const n = parseInt($('frequency').value, 10);

    if (
      isNaN(ratePct) || isNaN(years) ||
      ratePct < 0 || years < 0 || principal < 0 || monthly < 0
    ) {
      setStatus('Please enter valid positive numbers.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    const r = ratePct / 100;
    const t = years;
    const growth = Math.pow(1 + r / n, n * t);

    /* Initial deposit FV */
    const depositFV = principal * growth;

    /* Monthly contribution FV (annuity-style series) */
    let contribFV;
    if (r === 0) {
      contribFV = monthly * 12 * t;
    } else {
      contribFV = monthly * ((growth - 1) / (r / n));
    }

    const totalFV = depositFV + contribFV;
    const totalInvested = principal + monthly * 12 * t;
    const totalInterest = totalFV - totalInvested;

    $('res-future').textContent = currency.format(totalFV);
    $('res-interest').textContent = currency.format(totalInterest);
    $('res-invested').textContent = currency.format(totalInvested);
    $('results').style.display = 'grid';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    $('principal').value = '';
    $('monthly').value = '0';
    $('rate').value = '';
    $('years').value = '';
    $('frequency').value = '12';
    $('results').style.display = 'none';
    setStatus('');
  });
})();
