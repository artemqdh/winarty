/* ===== Crypto Profit & Loss Calculator — 100% client-side ===== */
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

  $('btn-calculate').addEventListener('click', () => {
    const amount = num('amount');
    const buyPrice = num('buy-price');
    const sellPrice = num('sell-price');
    const buyFee = num('buy-fee', 0);
    const sellFee = num('sell-fee', 0);

    if (!amount || !buyPrice || !sellPrice || amount <= 0 || buyPrice <= 0 || sellPrice <= 0) {
      setStatus('Please enter valid positive numbers for Amount and Prices.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    const initialInvestment = (amount * buyPrice) * (1 + buyFee / 100);
    const finalValue = (amount * sellPrice) * (1 - sellFee / 100);
    const profitLoss = finalValue - initialInvestment;
    const roi = (profitLoss / initialInvestment) * 100;

    $('res-investment').textContent = currency.format(initialInvestment);
    $('res-final').textContent = currency.format(finalValue);

    const plEl = $('res-pl');
    const roiEl = $('res-roi');
    const isProfit = profitLoss > 0;
    const isLoss = profitLoss < 0;

    plEl.textContent = (isProfit ? '+' : isLoss ? '−' : '') + currency.format(Math.abs(profitLoss)).replace('-', '');
    plEl.style.color = isProfit ? '#4ade80' : isLoss ? '#f87171' : '#a78bfa';
    $('res-pl-label').textContent = isProfit ? 'Total Profit' : isLoss ? 'Total Loss' : 'Profit / Loss';

    roiEl.textContent = (isProfit ? '+' : isLoss ? '−' : '') + Math.abs(roi).toFixed(2) + '%';
    roiEl.style.color = isProfit ? '#4ade80' : isLoss ? '#f87171' : '#a78bfa';

    $('results').style.display = 'grid';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    ['coin-name', 'amount', 'buy-price', 'sell-price', 'buy-fee', 'sell-fee'].forEach((id) => { $(id).value = ''; });
    $('results').style.display = 'none';
    ['res-pl', 'res-roi'].forEach((id) => { $(id).style.color = ''; });
    $('res-pl-label').textContent = 'Profit / Loss';
    setStatus('');
  });
})();
