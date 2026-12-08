/* ===== Loan & Mortgage Calculator — 100% client-side ===== */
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
    const principal = parseFloat($('loan-amount').value);
    const rate = parseFloat($('interest-rate').value);
    const years = parseFloat($('loan-term').value);

    if (isNaN(principal) || isNaN(rate) || isNaN(years) || principal < 0 || rate < 0 || years < 0) {
      setStatus('Please enter valid positive numbers.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    const monthlyRate = rate / 100 / 12;
    const numberOfPayments = years * 12;

    if (numberOfPayments === 0) {
      setStatus('Please enter valid positive numbers.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    let monthlyPayment;
    if (monthlyRate === 0) {
      monthlyPayment = principal / numberOfPayments;
    } else {
      monthlyPayment = principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments) / (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
    }

    const totalCost = monthlyPayment * numberOfPayments;
    const totalInterest = totalCost - principal;

    $('res-monthly').textContent = currency.format(monthlyPayment);
    $('res-interest').textContent = currency.format(totalInterest);
    $('res-total').textContent = currency.format(totalCost);
    $('results').style.display = 'grid';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    $('loan-amount').value = '';
    $('interest-rate').value = '';
    $('loan-term').value = '';
    $('results').style.display = 'none';
    setStatus('');
  });
})();
