/* ===== Crypto Market Cap Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const priceInput = $('price-input');
  const supplyInput = $('supply-input');
  const totalSupplyInput = $('total-supply-input');
  const calcBtn = $('calc-btn');
  const clearBtn = $('clear-btn');
  const status = $('tool-status');
  const results = $('mc-results');
  const marketCapValue = $('market-cap-value');
  const fdvCard = $('fdv-card');
  const fdvValue = $('fdv-value');

  const searchInput = $('coin-search-input');
  const dropdown = $('coin-dropdown');
  const searchHint = $('coin-search-hint');

  const usd = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  });

  /* ---------- CoinGecko top-100 cache ---------- */
  let coins = [];
  let coinsLoaded = false;
  let coinsFailed = false;

  async function loadCoins() {
    if (coinsLoaded || coinsFailed) return;
    try {
      const res = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      coins = await res.json();
      coinsLoaded = true;
    } catch (e) {
      coinsFailed = true;
      searchHint.textContent = 'Live data currently unavailable. Please enter values manually.';
      searchHint.classList.add('is-warn');
    }
  }

  /* ---------- search dropdown ---------- */
  function hideDropdown() { dropdown.hidden = true; dropdown.innerHTML = ''; }

  function renderDropdown(list) {
    if (!list.length) {
      hideDropdown();
      if (coinsLoaded && searchInput.value.trim()) {
        searchHint.textContent = 'Coin not found. Please enter values manually.';
        searchHint.classList.add('is-warn');
      }
      return;
    }
    searchHint.textContent = '';
    searchHint.classList.remove('is-warn');
    dropdown.innerHTML = list.slice(0, 8).map((c, i) => `
      <button type="button" class="coin-item" data-idx="${coins.indexOf(c)}">
        <span class="coin-rank">${c.market_cap_rank ?? '—'}</span>
        <span class="coin-name">${escapeHtml(c.name)}</span>
        <span class="coin-symbol">${escapeHtml((c.symbol || '').toUpperCase())}</span>
        <span class="coin-price">${usd.format(c.current_price ?? 0)}</span>
      </button>`).join('');
    dropdown.hidden = false;
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function filterCoins(q) {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    return coins.filter((c) =>
      (c.name || '').toLowerCase().includes(query) ||
      (c.symbol || '').toLowerCase() === query ||
      (c.symbol || '').toLowerCase().startsWith(query)
    );
  }

  searchInput.addEventListener('input', () => {
    if (!coinsLoaded) { loadCoins(); return; }
    renderDropdown(filterCoins(searchInput.value));
  });
  searchInput.addEventListener('focus', () => {
    if (coinsLoaded && searchInput.value.trim()) renderDropdown(filterCoins(searchInput.value));
  });
  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target) && e.target !== searchInput) hideDropdown();
  });

  dropdown.addEventListener('click', (e) => {
    const item = e.target.closest('.coin-item');
    if (!item) return;
    const coin = coins[Number(item.dataset.idx)];
    if (!coin) return;
    selectCoin(coin);
  });

  const groupNum = new Intl.NumberFormat('en-US');

  function selectCoin(coin) {
    priceInput.value = coin.current_price != null ? String(coin.current_price) : '';
    supplyInput.value = coin.circulating_supply != null ? groupNum.format(Math.round(coin.circulating_supply)) : '';
    totalSupplyInput.value = coin.total_supply != null ? groupNum.format(Math.round(coin.total_supply)) : '';
    searchInput.value = `${coin.name} (${(coin.symbol || '').toUpperCase()})`;
    hideDropdown();
    searchHint.textContent = '';
    searchHint.classList.remove('is-warn');
    calculate();
  }

  /* ---------- calculator ---------- */
  function setStatus(msg, isError) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isError ? ' is-error' : '');
  }

  /* Accepts commas/spaces; returns null when empty, NaN when invalid */
  function parseNumber(raw) {
    const cleaned = raw.replace(/[\s,]/g, '');
    if (cleaned === '') return null;
    const n = Number(cleaned);
    return isFinite(n) ? n : NaN;
  }

  function calculate() {
    const price = parseNumber(priceInput.value);
    const supply = parseNumber(supplyInput.value);
    const totalSupply = parseNumber(totalSupplyInput.value);

    results.hidden = true;
    fdvCard.hidden = true;

    if (price === null || supply === null) {
      setStatus('Enter both the current price and the circulating supply.', true);
      return;
    }
    if (isNaN(price) || price <= 0) {
      setStatus('Current price must be a positive number.', true);
      return;
    }
    if (isNaN(supply) || supply <= 0) {
      setStatus('Circulating supply must be a positive number.', true);
      return;
    }
    if (totalSupply !== null && (isNaN(totalSupply) || totalSupply <= 0)) {
      setStatus('Total supply must be a positive number, or leave it empty.', true);
      return;
    }

    const marketCap = price * supply;
    marketCapValue.textContent = usd.format(marketCap);
    results.hidden = false;

    if (totalSupply !== null) {
      fdvValue.textContent = usd.format(price * totalSupply);
      fdvCard.hidden = false;
    }

    setStatus('Calculated!');
    status.classList.add('is-success');
  }

  function clearAll() {
    priceInput.value = '';
    supplyInput.value = '';
    totalSupplyInput.value = '';
    searchInput.value = '';
    results.hidden = true;
    fdvCard.hidden = true;
    hideDropdown();
    setStatus('');
    priceInput.focus();
  }

  calcBtn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', clearAll);
  /* Auto-insert thousands separators while typing in supply fields */
  function commaFormat(el) {
    const raw = el.value.replace(/,/g, '');
    if (raw === '') { el.value = ''; return; }
    const neg = raw.startsWith('-');
    const body = neg ? raw.slice(1) : raw;
    const dot = body.indexOf('.');
    const intPart = dot === -1 ? body : body.slice(0, dot);
    const decPart = dot === -1 ? '' : body.slice(dot);
    const digits = intPart.replace(/\D/g, '');
    if (digits === '') { el.value = decPart ? '0' + decPart : ''; return; }
    el.value = (neg ? '-' : '') + groupNum.format(Number(digits)) + decPart;
  }
  [supplyInput, totalSupplyInput].forEach((el) =>
    el.addEventListener('input', () => commaFormat(el))
  );

  [priceInput, supplyInput, totalSupplyInput].forEach((el) =>
    el.addEventListener('input', () => { results.hidden = true; fdvCard.hidden = true; })
  );
  [priceInput, supplyInput, totalSupplyInput].forEach((el) =>
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') calculate(); })
  );

  /* ---------- init: warm the coin cache ---------- */
  loadCoins();
})();
