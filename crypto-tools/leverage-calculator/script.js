/* ===== Crypto Leverage & Liquidation Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const positionInput = $('position-input');
  const leverageInput = $('leverage-input');
  const entryInput = $('entry-input');
  const directionSelect = $('direction-select');
  const calcBtn = $('calc-btn');
  const clearBtn = $('clear-btn');
  const status = $('tool-status');
  const results = $('lq-results');
  const marginValue = $('margin-value');
  const coinsValue = $('coins-value');
  const liqLabel = $('liq-label');
  const liqValue = $('liq-value');
  const liqSub = $('liq-sub');

  const usd = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 2,
  });
  const coinFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });
  const pxFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

  function setStatus(msg, isError) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isError ? ' is-error' : '');
  }

  function parseNumber(raw) {
    const cleaned = String(raw).replace(/[\s,]/g, '');
    if (cleaned === '') return null;
    const n = Number(cleaned);
    return isFinite(n) ? n : NaN;
  }

  function calculate() {
    const position = parseNumber(positionInput.value);
    const leverage = parseNumber(leverageInput.value);
    const entry = parseNumber(entryInput.value);
    const direction = directionSelect.value;

    results.hidden = true;

    if (position === null || leverage === null || entry === null) {
      setStatus('Enter position size, leverage, and entry price.', true);
      return;
    }
    if (isNaN(position) || position <= 0) {
      setStatus('Position size must be a positive number.', true);
      return;
    }
    if (isNaN(leverage) || leverage <= 0) {
      setStatus('Leverage must be a positive number (e.g. 2, 10, 50).', true);
      return;
    }
    if (isNaN(entry) || entry <= 0) {
      setStatus('Entry price must be a positive number.', true);
      return;
    }

    const margin = position / leverage;
    const coins = position / entry;
    const liq = direction === 'long'
      ? entry - entry / leverage
      : entry + entry / leverage;

    marginValue.textContent = usd.format(margin);
    coinsValue.textContent = coinFmt.format(coins) + ' coins';
    liqValue.textContent = '$' + pxFmt.format(liq);
    liqLabel.textContent = `Est. Liquidation Price (${direction === 'long' ? 'Long' : 'Short'})`;
    liqSub.textContent = direction === 'long'
      ? `${((entry - liq) / entry * 100).toFixed(2)}% below entry`
      : `${((liq - entry) / entry * 100).toFixed(2)}% above entry`;

    results.hidden = false;
    setStatus('Calculated!');
    status.classList.add('is-success');
  }

  function clearAll() {
    positionInput.value = '';
    leverageInput.value = '';
    entryInput.value = '';
    directionSelect.value = 'long';
    results.hidden = true;
    setStatus('');
    positionInput.focus();
  }

  calcBtn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', clearAll);
  directionSelect.addEventListener('change', () => { if (!results.hidden) calculate(); });
  [positionInput, leverageInput, entryInput].forEach((el) =>
    el.addEventListener('input', () => { results.hidden = true; })
  );
  [positionInput, leverageInput, entryInput].forEach((el) =>
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') calculate(); })
  );
})();
