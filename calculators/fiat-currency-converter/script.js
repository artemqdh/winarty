/* ===== Winarty Fiat Currency Converter — live rates via open.er-api.com ===== */
'use strict';

const CURRENCIES = [
  ['USD', 'US Dollar'],
  ['EUR', 'Euro'],
  ['GBP', 'British Pound'],
  ['JPY', 'Japanese Yen'],
  ['CAD', 'Canadian Dollar'],
  ['AUD', 'Australian Dollar'],
  ['CHF', 'Swiss Franc'],
  ['CNY', 'Chinese Yuan'],
  ['INR', 'Indian Rupee'],
  ['BRL', 'Brazilian Real'],
  ['RUB', 'Russian Ruble'],
  ['KRW', 'South Korean Won'],
  ['MXN', 'Mexican Peso']
];

const RATES_URL = 'https://open.er-api.com/v6/latest/USD';

const amountInput = document.getElementById('amount-input');
const fromSel = document.getElementById('from-cur');
const toSel = document.getElementById('to-cur');
const convertBtn = document.getElementById('convert-btn');
const swapBtn = document.getElementById('swap-btn');
const fxResult = document.getElementById('fx-result');
const resAmount = document.getElementById('res-amount');
const resTo = document.getElementById('res-to');
const resSub = document.getElementById('res-sub');
const manualRow = document.getElementById('manual-rate-row');
const manualRate = document.getElementById('manual-rate');
const manualFrom = document.getElementById('manual-from');
const manualTo = document.getElementById('manual-to');
const rateNote = document.getElementById('rate-note');
const statusEl = document.getElementById('status');

let rates = null;          // { USD:1, EUR:0.92, ... } — units of each currency per 1 USD
let ratesUpdated = null;   // Date
let apiFailed = false;

function populateSelects() {
  const html = CURRENCIES.map(([c, n]) => `<option value="${c}">${c} — ${n}</option>`).join('');
  fromSel.innerHTML = html;
  toSel.innerHTML = html;
}

function showStatus(msg, isError) {
  statusEl.textContent = msg || '';
  statusEl.classList.toggle('error', !!isError);
}

function fmtMoney(n, cur) {
  // Smart decimals: 2 for most, 0 for JPY/KRW-style large units, 4 for tiny rates
  const dec = n >= 1000 ? 2 : n >= 1 ? 2 : 4;
  return `${cur} ${n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })}`;
}

function getRate(from, to) {
  if (!rates) return null;
  const f = rates[from];
  const t = rates[to];
  if (!f || !t) return null;
  return t / f; // 1 FROM = rate TO
}

function convert() {
  const amount = parseFloat(amountInput.value);
  const from = fromSel.value;
  const to = toSel.value;

  if (!isFinite(amount) || amount < 0) {
    fxResult.hidden = true;
    showStatus('Enter a valid amount.', true);
    return;
  }
  if (from === to) {
    fxResult.hidden = false;
    resAmount.textContent = fmtMoney(amount, from);
    resTo.textContent = fmtMoney(amount, to);
    resSub.textContent = 'Same currency — no conversion needed.';
    showStatus('');
    return;
  }

  let rate = null;
  let rateLabel = '';

  if (apiFailed) {
    const manual = parseFloat(manualRate.value);
    if (!isFinite(manual) || manual <= 0) {
      fxResult.hidden = true;
      showStatus('Enter a manual exchange rate to continue.', true);
      return;
    }
    rate = manual;
    rateLabel = `manual rate: 1 ${from} = ${manual} ${to}`;
  } else {
    rate = getRate(from, to);
    if (rate === null) {
      fxResult.hidden = true;
      showStatus('Rates not loaded yet — try again in a moment.', true);
      return;
    }
    rateLabel = `1 ${from} = ${rate.toPrecision(6)} ${to}`;
  }

  const result = amount * rate;
  resAmount.textContent = fmtMoney(amount, from);
  resTo.textContent = fmtMoney(result, to);
  resSub.textContent = `${rateLabel}${ratesUpdated ? ' · rates updated ' + ratesUpdated.toLocaleString() : ''}`;
  fxResult.hidden = false;
  showStatus('');
}

async function loadRates() {
  showStatus('Fetching live rates…');
  try {
    const res = await fetch(RATES_URL);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (data.result !== 'success' || !data.rates) throw new Error('Bad response');
    rates = data.rates;
    ratesUpdated = data.time_last_update_unix ? new Date(data.time_last_update_unix * 1000) : null;
    apiFailed = false;
    manualRow.hidden = true;
    rateNote.innerHTML = ratesUpdated
      ? `Live mid-market rates · <span class="updated">updated ${ratesUpdated.toLocaleString()}</span>`
      : 'Live mid-market rates';
    showStatus('');
    convert();
  } catch (err) {
    console.error(err);
    apiFailed = true;
    manualRow.hidden = false;
    manualFrom.textContent = fromSel.value;
    manualTo.textContent = toSel.value;
    rateNote.textContent = '';
    showStatus('Could not reach the exchange rate API. Enter a manual rate below to keep converting.', true);
    fxResult.hidden = true;
  }
}

function refreshManualLabels() {
  if (apiFailed) {
    manualFrom.textContent = fromSel.value;
    manualTo.textContent = toSel.value;
  }
}

/* ===== Init ===== */
populateSelects();
if (window.FX_FROM) fromSel.value = window.FX_FROM;
if (window.FX_TO) toSel.value = window.FX_TO;
loadRates();

convertBtn.addEventListener('click', convert);
swapBtn.addEventListener('click', () => {
  const tmp = fromSel.value;
  fromSel.value = toSel.value;
  toSel.value = tmp;
  refreshManualLabels();
  convert();
});
[fromSel, toSel, amountInput, manualRate].forEach((el) =>
  el.addEventListener('input', () => { refreshManualLabels(); convert(); })
);
