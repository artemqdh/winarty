/* ===== Crypto Mining Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const coinFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });

  /* Hash-rate units normalized to TH/s */
  const UNIT_TO_THS = { 'TH/s': 1, 'GH/s': 0.001, 'MH/s': 0.000001 };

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

  function profitColor(el, value) {
    el.style.color = value > 0 ? '#4ade80' : value < 0 ? '#f87171' : '#a78bfa';
  }

  $('btn-calculate').addEventListener('click', () => {
    const hashRaw = num('hash-rate');
    const unit = $('hash-unit').value;
    const power = num('power');
    const elecCost = num('elec-cost');
    const poolFee = num('pool-fee');
    const blockReward = num('block-reward');
    const netHash = num('net-hash');
    const coinPrice = num('coin-price');
    const blocksDay = num('blocks-day');

    const required = [hashRaw, power, elecCost, blockReward, netHash, coinPrice, blocksDay];
    if (required.some((v) => isNaN(v) || v <= 0) || isNaN(poolFee) || poolFee < 0) {
      setStatus('Please enter valid positive numbers for all fields.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    /* Normalize hardware hash rate to TH/s */
    const hardwareTHs = hashRaw * UNIT_TO_THS[unit];

    const dailyElec = (power * 24 / 1000) * elecCost;
    const share = hardwareTHs / netHash;
    const dailyCoins = blocksDay * blockReward * share * (1 - poolFee / 100);
    const dailyRevenue = dailyCoins * coinPrice;
    const dailyProfit = dailyRevenue - dailyElec;
    const monthlyProfit = dailyProfit * 30;
    const yearlyProfit = dailyProfit * 365;

    $('res-elec').textContent = currency.format(dailyElec);
    $('res-coins').textContent = coinFmt.format(dailyCoins);
    $('res-revenue').textContent = currency.format(dailyRevenue);

    const dpl = $('res-dpl'), mpl = $('res-mpl'), ypl = $('res-ypl');
    const fmtSigned = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + currency.format(Math.abs(v));

    dpl.textContent = fmtSigned(dailyProfit);
    mpl.textContent = fmtSigned(monthlyProfit);
    ypl.textContent = fmtSigned(yearlyProfit);
    profitColor(dpl, dailyProfit);
    profitColor(mpl, monthlyProfit);
    profitColor(ypl, yearlyProfit);

    ['res-dpl-label', 'res-mpl-label', 'res-ypl-label'].forEach((id) => {
      $(id).textContent = dailyProfit > 0 ? 'Profit' : dailyProfit < 0 ? 'Loss' : 'Profit / Loss';
    });

    $('results').style.display = 'grid';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    ['hash-rate', 'power', 'elec-cost', 'pool-fee', 'block-reward', 'net-hash', 'coin-price'].forEach((id) => { $(id).value = ''; });
    $('hash-unit').value = 'TH/s';
    $('blocks-day').value = '144';
    $('results').style.display = 'none';
    ['res-dpl', 'res-mpl', 'res-ypl'].forEach((id) => { $(id).style.color = ''; });
    $('res-dpl-label').textContent = 'Daily Profit';
    $('res-mpl-label').textContent = 'Monthly Profit';
    $('res-ypl-label').textContent = 'Yearly Profit';
    setStatus('');
  });
})();
