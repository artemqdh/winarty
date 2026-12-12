/* ===== Crypto Tax & Capital Gains Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function num(id, fallback) {
    const raw = $(id).value.trim();
    if (raw === '') return fallback;
    const v = Number(raw);
    return isNaN(v) ? fallback : v;
  }

  function signedCurrency(v) {
    const abs = currency.format(Math.abs(v));
    return (v > 0 ? '+' : v < 0 ? '-' : '') + abs;
  }

  $('btn-calculate').addEventListener('click', () => {
    const costBasis = num('cost-basis');
    const saleProceeds = num('sale-proceeds');
    const buyFees = num('buy-fees', 0);
    const sellFees = num('sell-fees', 0);
    const taxRate = num('tax-rate', 15);

    if (costBasis === undefined || saleProceeds === undefined ||
        costBasis === null || saleProceeds === null ||
        costBasis < 0 || saleProceeds < 0) {
      setStatus('Please enter valid numbers for cost basis and sale proceeds.', 'is-error');
      $('results').style.display = 'none';
      return;
    }
    if (buyFees < 0 || sellFees < 0 || taxRate < 0 || taxRate > 100) {
      setStatus('Fees must be positive and tax rate must be between 0 and 100.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    // Math per spec
    const totalCost = costBasis + buyFees;
    const totalProceeds = saleProceeds - sellFees;
    const capitalGainLoss = totalProceeds - totalCost;
    const taxOwed = capitalGainLoss > 0 ? capitalGainLoss * (taxRate / 100) : 0;
    const netProfit = capitalGainLoss - taxOwed;

    // Net Capital Gain/Loss
    const gainEl = $('res-gain');
    gainEl.textContent = signedCurrency(capitalGainLoss);
    gainEl.style.color = capitalGainLoss > 0 ? '#34d399' : capitalGainLoss < 0 ? '#f87171' : '#94a3b8';

    // Estimated Tax Owed — only shown on profit
    const taxItem = $('tax-item');
    if (capitalGainLoss > 0) {
      $('res-tax').textContent = currency.format(taxOwed);
      taxItem.style.display = '';
    } else {
      taxItem.style.display = 'none';
    }

    // Net Profit After Tax
    const profitEl = $('res-profit');
    profitEl.textContent = signedCurrency(netProfit);
    profitEl.style.color = netProfit > 0 ? '#34d399' : netProfit < 0 ? '#f87171' : '#94a3b8';

    $('results').style.display = 'grid';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    ['amount-sold', 'cost-basis', 'sale-proceeds', 'buy-fees', 'sell-fees'].forEach((id) => { $(id).value = ''; });
    $('tax-rate').value = '15';
    $('results').style.display = 'none';
    $('tax-item').style.display = 'none';
    ['res-gain', 'res-tax', 'res-profit'].forEach((id) => { $(id).style.color = ''; });
    setStatus('');
  });
})();
