/* ===== Salary Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* Convert input amount to annual salary based on selected frequency */
  function toAnnual(amount, freq, hours, days, weeks) {
    switch (freq) {
      case 'hourly':        return amount * hours * weeks;
      case 'daily':         return amount * days * weeks;
      case 'weekly':        return amount * weeks;
      case 'biweekly':      return amount * (weeks / 2);
      case 'semimonthly':   return amount * 24;
      case 'monthly':       return amount * 12;
      case 'annual':
      default:              return amount;
    }
  }

  /* Convert annual salary to each period */
  function fromAnnual(annual, hours, days, weeks) {
    return {
      hourly:       annual / (hours * weeks),
      daily:        annual / (days * weeks),
      weekly:       annual / weeks,
      biweekly:     annual / (weeks / 2),
      semimonthly:  annual / 24,
      monthly:      annual / 12,
      annual:       annual,
    };
  }

  $('btn-calculate').addEventListener('click', () => {
    const amount = parseFloat($('amount').value);
    const hours = parseFloat($('hours').value);
    const days = parseFloat($('days').value);
    const weeks = parseFloat($('weeks').value);
    const freq = $('frequency').value;

    if (
      isNaN(amount) || isNaN(hours) || isNaN(days) || isNaN(weeks) ||
      amount < 0 || hours <= 0 || days <= 0 || weeks <= 0
    ) {
      setStatus('Please enter valid numbers. Amount must be positive and hours/days/weeks must be greater than 0.', 'is-error');
      $('pay-grid').hidden = true;
      $('disclaimer').style.display = 'none';
      return;
    }

    const annual = toAnnual(amount, freq, hours, days, weeks);
    const results = fromAnnual(annual, hours, days, weeks);

    Object.keys(results).forEach((key) => {
      $('res-' + key).textContent = currency.format(results[key]);
    });

    /* Highlight the selected period */
    document.querySelectorAll('.pay-item').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.period === freq);
    });

    $('pay-grid').hidden = false;
    $('disclaimer').style.display = 'block';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    $('amount').value = '';
    $('frequency').value = 'annual';
    $('hours').value = '40';
    $('days').value = '5';
    $('weeks').value = '52';
    $('pay-grid').hidden = true;
    $('disclaimer').style.display = 'none';
    setStatus('');
  });
})();
