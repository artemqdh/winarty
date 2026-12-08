/* ===== Crypto DCA Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const coinFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function num(id) {
    const raw = $(id).value.trim();
    if (raw === '') return NaN;
    return Number(raw);
  }

  $('btn-calculate').addEventListener('click', () => {
    const amount = num('dca-amount');
    const periods = num('dca-periods');
    const avgPrice = num('dca-avg-price');
    const sellPrice = num('dca-sell-price');

    if (isNaN(amount) || isNaN(periods) || isNaN(avgPrice) || isNaN(sellPrice) ||
        amount <= 0 || periods <= 0 || avgPrice <= 0 || sellPrice <= 0) {
      setStatus('Please enter valid positive numbers for all fields.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    const totalInvested = amount * periods;
    const totalCoins = totalInvested / avgPrice;
    const currentValue = totalCoins * sellPrice;
    const profitLoss = currentValue - totalInvested;
    const roi = (profitLoss / totalInvested) * 100;

    $('res-invested').textContent = currency.format(totalInvested);
    $('res-coins').textContent = coinFmt.format(totalCoins);
    $('res-value').textContent = currency.format(currentValue);

    const plEl = $('res-pl');
    const roiEl = $('res-roi');
    const isProfit = profitLoss > 0;
    const isLoss = profitLoss < 0;

    plEl.textContent = (isProfit ? '+' : isLoss ? '−' : '') + currency.format(Math.abs(profitLoss));
    plEl.style.color = isProfit ? '#4ade80' : isLoss ? '#f87171' : '#a78bfa';
    $('res-pl-label').textContent = isProfit ? 'Total Profit' : isLoss ? 'Total Loss' : 'Profit / Loss';

    roiEl.textContent = (isProfit ? '+' : isLoss ? '−' : '') + Math.abs(roi).toFixed(2) + '%';
    roiEl.style.color = isProfit ? '#4ade80' : isLoss ? '#f87171' : '#a78bfa';

    $('results').style.display = 'grid';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    ['dca-amount', 'dca-periods', 'dca-avg-price', 'dca-sell-price'].forEach((id) => { $(id).value = ''; });
    $('dca-frequency').value = 'monthly';
    $('results').style.display = 'none';
    ['res-pl', 'res-roi'].forEach((id) => { $(id).style.color = ''; });
    $('res-pl-label').textContent = 'Total Profit / Loss';
    setStatus('');
  });
})();
