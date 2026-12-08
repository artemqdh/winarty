/* ===== Tip Calculator — 100% client-side ===== */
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
    const bill = parseFloat($('bill-amount').value);
    const tipPct = parseFloat($('tip-percent').value) || 0;
    const people = parseFloat($('num-people').value);

    if (isNaN(bill) || bill < 0) {
      setStatus('Please enter a valid bill amount.', 'is-error');
      $('results').style.display = 'none';
      return;
    }
    if (isNaN(people) || people < 1) {
      setStatus('Number of people must be at least 1.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    const tip = bill * (tipPct / 100);
    const total = bill + tip;
    const perPerson = total / people;

    $('res-tip').textContent = currency.format(tip);
    $('res-total').textContent = currency.format(total);
    $('res-per-person').textContent = currency.format(perPerson);
    $('results').style.display = 'grid';
    setStatus('Calculated!', 'is-success');
  });

  document.querySelectorAll('.tip-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('tip-percent').value = btn.dataset.tip;
      document.querySelectorAll('.tip-preset').forEach((b) =>
        b.classList.toggle('is-active', b === btn)
      );
      setStatus('');
    });
  });

  $('btn-clear').addEventListener('click', () => {
    $('bill-amount').value = '';
    $('tip-percent').value = '';
    $('num-people').value = '1';
    $('results').style.display = 'none';
    document.querySelectorAll('.tip-preset').forEach((b) => b.classList.remove('is-active'));
    setStatus('');
  });
})();
