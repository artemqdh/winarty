(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var status = $('dp-status');
  var rowsEl = $('dp-rows');
  var strategy = 'snowball';
  var fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function setStatus(msg, isErr) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isErr ? ' is-error' : '');
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function addRow(name, balance, apr, min) {
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td><input class="text-input dp-name" type="text" placeholder="e.g. Credit Card" value="' + esc(name || '') + '" /></td>' +
      '<td><input class="text-input dp-bal" type="number" step="any" min="0" placeholder="5000" value="' + esc(balance == null ? '' : balance) + '" /></td>' +
      '<td><input class="text-input dp-apr" type="number" step="any" min="0" placeholder="19.99" value="' + esc(apr == null ? '' : apr) + '" /></td>' +
      '<td><input class="text-input dp-min" type="number" step="any" min="0" placeholder="100" value="' + esc(min == null ? '' : min) + '" /></td>' +
      '<td><button type="button" class="debt-del">Delete</button></td>';
    tr.querySelector('.debt-del').addEventListener('click', function () {
      tr.remove();
      if (!rowsEl.children.length) addRow();
    });
    rowsEl.appendChild(tr);
  }

  function readDebts() {
    var debts = [];
    rowsEl.querySelectorAll('tr').forEach(function (tr) {
      var name = tr.querySelector('.dp-name').value.trim() || 'Debt';
      var bal = parseFloat(tr.querySelector('.dp-bal').value);
      var apr = parseFloat(tr.querySelector('.dp-apr').value);
      var min = parseFloat(tr.querySelector('.dp-min').value);
      if (isFinite(bal) && bal > 0) {
        debts.push({ name: name, balance: bal, apr: isFinite(apr) && apr >= 0 ? apr : 0, min: isFinite(min) && min > 0 ? min : 0 });
      }
    });
    return debts;
  }

  // Simulate payoff. strategy: 'snowball' | 'avalanche'. Returns {months, interest, schedule, paidOff}
  function simulate(debts, extraMonthly, strat) {
    var ds = debts.map(function (d) { return { name: d.name, balance: d.balance, apr: d.apr, min: d.min, active: true }; });
    var extraPool = extraMonthly || 0;
    var totalInterest = 0;
    var months = 0;
    var schedule = [];

    while (months < 600) {
      var total = 0, anyActive = false;
      for (var i = 0; i < ds.length; i++) {
        var d = ds[i];
        if (!d.active) continue;
        anyActive = true;
        var interest = d.balance * (d.apr / 100 / 12);
        d.balance += interest;
        totalInterest += interest;
        var pay = Math.min(d.min, d.balance);
        d.balance -= pay;
        total += d.balance;
        if (d.balance <= 0.005) {
          d.balance = 0;
          d.active = false;
          extraPool += d.min; // rollover freed minimum payment
        }
      }
      if (!anyActive) break;

      // pick priority debt among active
      var priority = null;
      for (var j = 0; j < ds.length; j++) {
        if (!ds[j].active) continue;
        if (!priority) { priority = ds[j]; continue; }
        if (strat === 'snowball' ? ds[j].balance < priority.balance : ds[j].apr > priority.apr) priority = ds[j];
      }
      if (priority && extraPool > 0) {
        var payExtra = Math.min(extraPool, priority.balance);
        priority.balance -= payExtra;
        extraPool -= payExtra;
        total -= payExtra;
        if (priority.balance <= 0.005) {
          priority.balance = 0;
          priority.active = false;
          extraPool += priority.min;
        }
      }

      months++;
      schedule.push(Math.max(0, total));
      if (months >= 600 && anyActive) break;
    }

    var stillActive = ds.some(function (d) { return d.active && d.balance > 0.005; });
    return { months: months, interest: totalInterest, schedule: schedule, paidOff: !stillActive };
  }

  function debtFreeDate(months) {
    var d = new Date();
    d.setMonth(d.getMonth() + months);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  function renderChart(schedule) {
    var card = $('dp-chart-card');
    var wrap = $('dp-chart');
    if (!schedule || schedule.length < 2) { card.hidden = true; return; }
    card.hidden = false;
    var W = 720, H = 220, pad = 34;
    var max = Math.max.apply(null, schedule.concat([1]));
    var n = schedule.length;
    function x(i) { return pad + (i / (n - 1)) * (W - pad * 2); }
    function y(v) { return H - pad - (v / max) * (H - pad * 2); }
    var pts = schedule.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join(' ');
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var gy = pad + (g / 4) * (H - pad * 2);
      var gv = max * (1 - g / 4);
      grid += '<line x1="' + pad + '" y1="' + gy + '" x2="' + (W - pad) + '" y2="' + gy + '" stroke="rgba(148,163,184,0.12)" stroke-width="1"/>' +
        '<text x="4" y="' + (gy + 4) + '" font-size="10" fill="#64748b">' + fmt.format(gv) + '</text>';
    }
    var monthsLabel = 'month ' + n;
    wrap.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Remaining balance over time">' +
      grid +
      '<polyline points="' + pts + '" fill="none" stroke="#22d3ee" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="' + x(n - 1) + '" cy="' + y(schedule[n - 1]) + '" r="4" fill="#22d3ee"/>' +
      '<text x="' + (W - pad) + '" y="' + (H - 8) + '" font-size="10" fill="#64748b" text-anchor="end">' + monthsLabel + '</text>' +
      '</svg>';
  }

  function calculate() {
    var debts = readDebts();
    var extra = parseFloat($('dp-extra').value) || 0;
    if (!debts.length) { setStatus('Add at least one debt with a balance greater than zero.', true); return; }
    if (debts.some(function (d) { return !d.min || d.min <= 0; })) {
      setStatus('Each debt needs a minimum monthly payment greater than zero.', true); return;
    }

    var snow = simulate(debts, extra, 'snowball');
    var aval = simulate(debts, extra, 'avalanche');
    var sel = strategy === 'avalanche' ? aval : snow;
    var selName = strategy === 'avalanche' ? 'avalanche' : 'snowball';
    var otherName = strategy === 'avalanche' ? 'snowball' : 'avalanche';

    var totalDebt = debts.reduce(function (s, d) { return s + d.balance; }, 0);

    $('dp-results').hidden = false;
    $('dp-total-debt').textContent = fmt.format(totalDebt);
    $('dp-interest').textContent = fmt.format(sel.interest);
    $('dp-interest-sub').textContent = selName + ' strategy';
    $('dp-months').textContent = sel.paidOff ? sel.months + (sel.months === 1 ? ' month' : ' months') : sel.months + '+ months';
    $('dp-months-sub').textContent = selName + ' strategy';
    $('dp-date').textContent = sel.paidOff ? debtFreeDate(sel.months) : '—';
    $('dp-date-sub').textContent = selName + ' strategy';

    if (!sel.paidOff) {
      setStatus('Payments do not cover interest — increase your payment.', true);
    } else {
      setStatus('');
    }

    // comparison table
    $('dp-compare-card').hidden = false;
    var cmpBody = $('dp-compare-body');
    cmpBody.innerHTML = '';
    [['Snowball', snow, 'snowball'], ['Avalanche', aval, 'avalanche']].forEach(function (row) {
      var tr = document.createElement('tr');
      var monthsTxt = row[1].paidOff ? row[1].months : row[1].months + '+';
      var diff = '';
      if (row[1].paidOff) {
        var other = row[2] === 'snowball' ? aval : snow;
        if (other.paidOff) {
          var dm = other.months - row[1].months;
          var di = other.interest - row[1].interest;
          diff = dm !== 0 ? (dm > 0 ? 'Saves ' + dm + ' mo' : 'Costs ' + (-dm) + ' mo') + ', ' + fmt.format(Math.abs(di)) + ' ' + (di > 0 ? 'less' : 'more') + ' interest' : 'Same result';
        }
      }
      tr.innerHTML = '<td>' + row[0] + '</td><td>' + monthsTxt + '</td><td>' + fmt.format(row[1].interest) + '</td><td>' + esc(diff || '—') + '</td>';
      cmpBody.appendChild(tr);
    });

    renderChart(sel.schedule);
  }

  $('dp-add').addEventListener('click', function () { addRow(); });
  $('dp-calc').addEventListener('click', calculate);
  $('dp-clear').addEventListener('click', function () {
    rowsEl.innerHTML = '';
    addRow('Credit Card', 5000, 22.99, 150);
    $('dp-extra').value = '0';
    $('dp-results').hidden = true;
    $('dp-compare-card').hidden = true;
    $('dp-chart-card').hidden = true;
    setStatus('');
  });
  document.querySelectorAll('.mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.mode-tab').forEach(function (t) { t.classList.remove('is-active'); });
      tab.classList.add('is-active');
      strategy = tab.dataset.strategy;
      // re-render selection if results exist
      if (!$('dp-results').hidden) calculate();
    });
  });

  addRow('Credit Card', 5000, 22.99, 150);
  addRow('Car Loan', 12000, 6.5, 280);
})();
