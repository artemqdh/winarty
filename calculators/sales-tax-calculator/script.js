(function () {
  'use strict';

  /* 2026 state base sales tax rates (percent). 0 = no state-level sales tax. */
  var STATES = [
    { slug: 'alabama-sales-tax-calculator', name: 'Alabama', rate: 4 },
    { slug: 'alaska-sales-tax-calculator', name: 'Alaska', rate: 0 },
    { slug: 'arizona-sales-tax-calculator', name: 'Arizona', rate: 5.6 },
    { slug: 'arkansas-sales-tax-calculator', name: 'Arkansas', rate: 6.5 },
    { slug: 'california-sales-tax-calculator', name: 'California', rate: 7.25 },
    { slug: 'colorado-sales-tax-calculator', name: 'Colorado', rate: 2.9 },
    { slug: 'connecticut-sales-tax-calculator', name: 'Connecticut', rate: 6.35 },
    { slug: 'delaware-sales-tax-calculator', name: 'Delaware', rate: 0 },
    { slug: 'district-of-columbia-sales-tax-calculator', name: 'District of Columbia', rate: 6 },
    { slug: 'florida-sales-tax-calculator', name: 'Florida', rate: 6 },
    { slug: 'georgia-sales-tax-calculator', name: 'Georgia', rate: 4 },
    { slug: 'hawaii-sales-tax-calculator', name: 'Hawaii', rate: 4 },
    { slug: 'idaho-sales-tax-calculator', name: 'Idaho', rate: 6 },
    { slug: 'illinois-sales-tax-calculator', name: 'Illinois', rate: 6.25 },
    { slug: 'indiana-sales-tax-calculator', name: 'Indiana', rate: 7 },
    { slug: 'iowa-sales-tax-calculator', name: 'Iowa', rate: 6 },
    { slug: 'kansas-sales-tax-calculator', name: 'Kansas', rate: 6.5 },
    { slug: 'kentucky-sales-tax-calculator', name: 'Kentucky', rate: 6 },
    { slug: 'louisiana-sales-tax-calculator', name: 'Louisiana', rate: 4.45 },
    { slug: 'maine-sales-tax-calculator', name: 'Maine', rate: 5.5 },
    { slug: 'maryland-sales-tax-calculator', name: 'Maryland', rate: 6 },
    { slug: 'massachusetts-sales-tax-calculator', name: 'Massachusetts', rate: 6.25 },
    { slug: 'michigan-sales-tax-calculator', name: 'Michigan', rate: 6 },
    { slug: 'minnesota-sales-tax-calculator', name: 'Minnesota', rate: 6.875 },
    { slug: 'mississippi-sales-tax-calculator', name: 'Mississippi', rate: 7 },
    { slug: 'missouri-sales-tax-calculator', name: 'Missouri', rate: 4.225 },
    { slug: 'montana-sales-tax-calculator', name: 'Montana', rate: 0 },
    { slug: 'nebraska-sales-tax-calculator', name: 'Nebraska', rate: 5.5 },
    { slug: 'nevada-sales-tax-calculator', name: 'Nevada', rate: 6.85 },
    { slug: 'new-hampshire-sales-tax-calculator', name: 'New Hampshire', rate: 0 },
    { slug: 'new-jersey-sales-tax-calculator', name: 'New Jersey', rate: 6.625 },
    { slug: 'new-mexico-sales-tax-calculator', name: 'New Mexico', rate: 4.875 },
    { slug: 'new-york-sales-tax-calculator', name: 'New York', rate: 4 },
    { slug: 'north-carolina-sales-tax-calculator', name: 'North Carolina', rate: 4.75 },
    { slug: 'north-dakota-sales-tax-calculator', name: 'North Dakota', rate: 5 },
    { slug: 'ohio-sales-tax-calculator', name: 'Ohio', rate: 5.75 },
    { slug: 'oklahoma-sales-tax-calculator', name: 'Oklahoma', rate: 4.5 },
    { slug: 'oregon-sales-tax-calculator', name: 'Oregon', rate: 0 },
    { slug: 'pennsylvania-sales-tax-calculator', name: 'Pennsylvania', rate: 6 },
    { slug: 'rhode-island-sales-tax-calculator', name: 'Rhode Island', rate: 7 },
    { slug: 'south-carolina-sales-tax-calculator', name: 'South Carolina', rate: 6 },
    { slug: 'south-dakota-sales-tax-calculator', name: 'South Dakota', rate: 4.2 },
    { slug: 'tennessee-sales-tax-calculator', name: 'Tennessee', rate: 7 },
    { slug: 'texas-sales-tax-calculator', name: 'Texas', rate: 6.25 },
    { slug: 'utah-sales-tax-calculator', name: 'Utah', rate: 6.1 },
    { slug: 'vermont-sales-tax-calculator', name: 'Vermont', rate: 6 },
    { slug: 'virginia-sales-tax-calculator', name: 'Virginia', rate: 5.3 },
    { slug: 'washington-sales-tax-calculator', name: 'Washington', rate: 6.5 },
    { slug: 'west-virginia-sales-tax-calculator', name: 'West Virginia', rate: 6 },
    { slug: 'wisconsin-sales-tax-calculator', name: 'Wisconsin', rate: 5 },
    { slug: 'wyoming-sales-tax-calculator', name: 'Wyoming', rate: 4 }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var priceEl = $('st-price'), stateEl = $('st-state'), localEl = $('st-local');
  var btn = $('st-btn'), clearBtn = $('st-clear');
  var resultsEl = $('st-results');
  var taxEl = $('st-tax'), taxSub = $('st-tax-sub');
  var totalEl = $('st-total'), rateEl = $('st-rate');
  var breakdownEl = $('st-breakdown');
  var statusEl = $('st-status');
  var noteEl = $('st-rate-note');

  if (!priceEl || !stateEl) return;

  /* Populate the state dropdown (shared by the main page and all 51 sub-pages) */
  STATES.forEach(function (s) {
    var opt = document.createElement('option');
    opt.value = s.slug;
    opt.textContent = s.rate > 0
      ? s.name + ' (' + s.rate + '%)'
      : s.name + ' (no state tax)';
    stateEl.appendChild(opt);
  });

  function setStatus(msg, kind) {
    if (!statusEl) return;
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function money(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function rateLabel(r) {
    return (Math.round(r * 1000) / 1000) + '%';
  }

  function selectedState() {
    var slug = stateEl.value;
    for (var i = 0; i < STATES.length; i++) {
      if (STATES[i].slug === slug) return STATES[i];
    }
    return null;
  }

  function updateNote() {
    if (!noteEl) return;
    var s = selectedState();
    noteEl.textContent = s
      ? s.name + ' state base rate: ' + rateLabel(s.rate) + (s.rate > 0 ? ' — local taxes may apply on top.' : ' — no statewide sales tax; some localities may still charge.')
      : '';
  }

  function calculate() {
    resultsEl.hidden = true;
    setStatus('');
    updateNote();

    var price = parseFloat(priceEl.value);
    var local = parseFloat(localEl.value) || 0;
    var state = selectedState();

    if (isNaN(price) || priceEl.value.trim() === '' || price < 0) {
      setStatus('Enter a price of $0 or more to calculate.', 'is-error');
      return;
    }
    if (isNaN(local) || local < 0) {
      setStatus('Local rate must be 0 or greater.', 'is-error');
      return;
    }
    if (!state) {
      setStatus('Pick a state to calculate.', 'is-error');
      return;
    }

    var combined = state.rate + local;
    var tax = price * combined / 100;
    var stateTax = price * state.rate / 100;
    var localTax = price * local / 100;

    taxEl.textContent = money(tax);
    taxSub.textContent = 'State ' + rateLabel(state.rate) + ' + local ' + rateLabel(local);
    totalEl.textContent = money(price + tax);
    rateEl.textContent = rateLabel(combined) + ' combined';
    breakdownEl.textContent = state.rate > 0
      ? state.name + ' tax ' + money(stateTax) + (local > 0 ? ' · local tax ' + money(localTax) : '')
      : state.name + ' has no state sales tax' + (local > 0 ? ' · local tax ' + money(localTax) : '');

    resultsEl.hidden = false;
    setStatus('Calculated.', 'is-success');
  }

  function clear() {
    priceEl.value = '';
    localEl.value = '0';
    resultsEl.hidden = true;
    setStatus('');
    priceEl.focus();
  }

  btn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', clear);
  [priceEl, stateEl, localEl].forEach(function (el) {
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') calculate(); });
    el.addEventListener('change', calculate);
    el.addEventListener('input', calculate);
  });

  /* Programmatic sub-page preset: window.SALES_TAX_STATE = '<slug>' */
  if (window.SALES_TAX_STATE) {
    for (var i = 0; i < stateEl.options.length; i++) {
      if (stateEl.options[i].value === window.SALES_TAX_STATE) {
        stateEl.selectedIndex = i;
        break;
      }
    }
  }
  if (window.SALES_TAX_PRICE != null) priceEl.value = window.SALES_TAX_PRICE;

  calculate();
})();
