(function () {
  'use strict';

  /* 2025 federal brackets + standard deductions */
  var BRACKETS = {
    single: [[11925, .10], [48475, .12], [103350, .22], [197300, .24], [250525, .32], [626350, .35], [Infinity, .37]],
    mfj: [[23850, .10], [96950, .12], [206700, .22], [394600, .24], [501050, .32], [751600, .35], [Infinity, .37]],
    hoh: [[17000, .10], [64850, .12], [103350, .22], [197300, .24], [250500, .32], [626350, .35], [Infinity, .37]]
  };
  var STD_DEDUCTION = { single: 15000, mfj: 30000, hoh: 22500 };
  var MAX_SS_WAGE = 176100; /* 2025/2026 Social Security wage base */

  var $ = function (id) { return document.getElementById(id); };
  var seEl = $('tx-se'), w2El = $('tx-w2'), filingEl = $('tx-filing'), stateEl = $('tx-state-rate');
  var btn = $('tx-btn'), clearBtn = $('tx-clear');
  var resultsEl = $('tx-results');
  var seTaxEl = $('tx-se-tax'), fedEl = $('tx-fed-tax'), stateTaxEl = $('tx-state-tax');
  var totalEl = $('tx-total'), quarterlyEl = $('tx-quarterly'), effEl = $('tx-eff-rate');
  var statusEl = $('tx-status');

  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function bracketTax(taxable, brackets) {
    var tax = 0, prev = 0;
    for (var i = 0; i < brackets.length; i++) {
      var top = brackets[i][0], rate = brackets[i][1];
      if (taxable <= prev) break;
      var slice = Math.min(taxable, top) - prev;
      tax += slice * rate;
      prev = top;
    }
    return tax;
  }

  function calculate() {
    resultsEl.hidden = true;
    setStatus('');

    var netSE = parseFloat(seEl.value);
    if (isNaN(netSE) || seEl.value.trim() === '' || netSE <= 0) {
      setStatus('Please enter your net self-employment income.', 'is-error');
      return;
    }

    var w2 = parseFloat(w2El.value) || 0;
    if (w2 < 0) w2 = 0;
    var stateRate = parseFloat(stateEl.value) || 0;
    if (stateRate < 0) stateRate = 0;
    var filing = filingEl.value;
    var brackets = BRACKETS[filing] || BRACKETS.single;
    var deduction = STD_DEDUCTION[filing] || STD_DEDUCTION.single;

    /* Self-employment tax: 92.35% of net SE income; SS capped at wage base */
    var seBase = netSE * 0.9235;
    var ssTax = Math.min(seBase, MAX_SS_WAGE) * 0.124;
    var medicare = seBase * 0.029;
    var seTax = ssTax + medicare;

    /* Federal income tax: (SE + W2 − half SE tax − standard deduction) */
    var taxable = netSE + w2 - seTax / 2 - deduction;
    var fedTax = taxable > 0 ? bracketTax(taxable, brackets) : 0;

    /* State tax on SE income at user-entered rate */
    var stateTax = netSE * stateRate / 100;

    var total = seTax + fedTax + stateTax;
    var gross = netSE + w2;
    var quarterly = total / 4;
    var effRate = gross > 0 ? (total / gross) * 100 : 0;

    seTaxEl.textContent = money.format(seTax);
    fedEl.textContent = money.format(fedTax);
    stateTaxEl.textContent = money.format(stateTax);
    totalEl.textContent = money.format(total);
    quarterlyEl.textContent = money.format(quarterly) + ' / quarter';
    effEl.textContent = effRate.toFixed(1) + '%';

    resultsEl.hidden = false;
    setStatus('Estimated — not tax advice.', 'is-success');
  }

  function clear() {
    seEl.value = '';
    w2El.value = '';
    stateEl.value = '0';
    filingEl.value = 'single';
    resultsEl.hidden = true;
    setStatus('');
    seEl.focus();
  }

  btn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', clear);
  [seEl, w2El, filingEl, stateEl].forEach(function (el) {
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') calculate(); });
    el.addEventListener('change', calculate);
    el.addEventListener('input', calculate);
  });

  calculate();
})();
