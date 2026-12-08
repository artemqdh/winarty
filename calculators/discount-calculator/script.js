/* ===== Discount Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const percentFmt = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function setStatus(id, msg, cls) {
    const el = $(id);
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Mode tabs ---------- */
  const tabFinal = $('tab-final');
  const tabPercent = $('tab-percent');
  const panelFinal = $('panel-final');
  const panelPercent = $('panel-percent');

  function setMode(percent) {
    tabFinal.classList.toggle('is-active', !percent);
    tabPercent.classList.toggle('is-active', percent);
    tabFinal.setAttribute('aria-selected', String(!percent));
    tabPercent.setAttribute('aria-selected', String(percent));
    panelFinal.hidden = percent;
    panelPercent.hidden = !percent;
  }

  tabFinal.addEventListener('click', () => setMode(false));
  tabPercent.addEventListener('click', () => setMode(true));

  /* ---------- Mode 1: Final Price ---------- */
  $('btn-final').addEventListener('click', () => {
    const original = parseFloat($('orig-price').value);
    const discount = parseFloat($('discount').value);

    if (isNaN(original) || isNaN(discount) || original < 0 || discount < 0) {
      setStatus('status-final', 'Please enter valid numbers.', 'is-error');
      $('results-final').hidden = true;
      return;
    }

    const savings = original * (discount / 100);
    const final = original - savings;

    $('res-saved').textContent = currency.format(savings);
    $('res-price').textContent = currency.format(final);
    $('results-final').hidden = false;
    setStatus('status-final', 'Calculated!', 'is-success');
  });

  $('btn-clear-final').addEventListener('click', () => {
    $('orig-price').value = '';
    $('discount').value = '';
    $('results-final').hidden = true;
    setStatus('status-final', '');
  });

  /* ---------- Mode 2: Discount % ---------- */
  $('btn-percent').addEventListener('click', () => {
    const original = parseFloat($('orig-price-2').value);
    const final = parseFloat($('final-price').value);

    if (isNaN(original) || isNaN(final) || original <= 0 || final < 0) {
      setStatus('status-percent', 'Please enter valid numbers.', 'is-error');
      $('results-percent').hidden = true;
      return;
    }

    if (final > original) {
      setStatus('status-percent', 'Final price cannot be higher than original price.', 'is-error');
      $('results-percent').hidden = true;
      return;
    }

    const savings = original - final;
    const pct = original > 0 ? (savings / original) * 100 : 0;

    $('res-saved-2').textContent = currency.format(savings);
    $('res-pct').textContent = percentFmt.format(pct) + '%';
    $('results-percent').hidden = false;
    setStatus('status-percent', 'Calculated!', 'is-success');
  });

  $('btn-clear-percent').addEventListener('click', () => {
    $('orig-price-2').value = '';
    $('final-price').value = '';
    $('results-percent').hidden = true;
    setStatus('status-percent', '');
  });
})();
