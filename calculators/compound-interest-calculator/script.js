/* ===== Compound Interest Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* Per-year rows using the same closed-form formula as the calculator */
  function buildRows(principal, monthly, ratePct, years, n) {
    const rows = [];
    if (!(years > 0)) return rows;
    const r = ratePct / 100;
    const whole = Math.floor(years);
    const at = (t) => {
      const growth = Math.pow(1 + r / n, n * t);
      const balance = r === 0
        ? principal + monthly * 12 * t
        : principal * growth + monthly * ((growth - 1) / (r / n));
      return { year: t, balance: balance, contributed: principal + monthly * 12 * t };
    };
    for (let y = 1; y <= whole; y++) rows.push(at(y));
    if (years > whole) rows.push(at(years));
    return rows;
  }

  function emit(r) {
    if (window.showCompoundResult) window.showCompoundResult(r);
    else window.__compoundPending = r;
  }

  function calculate() {
    const principal = parseFloat($('principal').value) || 0;
    const monthly = parseFloat($('monthly').value) || 0;
    const ratePct = parseFloat($('rate').value);
    const years = parseFloat($('years').value);
    const n = parseInt($('frequency').value, 10);

    if (
      isNaN(ratePct) || isNaN(years) ||
      ratePct < 0 || years < 0 || principal < 0 || monthly < 0
    ) {
      setStatus('Please enter valid positive numbers.', 'is-error');
      emit(null);
      return;
    }

    const r = ratePct / 100;
    const t = years;
    const growth = Math.pow(1 + r / n, n * t);

    /* Initial deposit FV */
    const depositFV = principal * growth;

    /* Monthly contribution FV (annuity-style series) */
    let contribFV;
    if (r === 0) {
      contribFV = monthly * 12 * t;
    } else {
      contribFV = monthly * ((growth - 1) / (r / n));
    }

    const totalFV = depositFV + contribFV;
    const totalInvested = principal + monthly * 12 * t;

    emit({ years: t, final: totalFV, contributed: totalInvested, rows: buildRows(principal, monthly, ratePct, years, n) });
    setStatus('Calculated!', 'is-success');
  }

  $('btn-calculate').addEventListener('click', calculate);

  $('btn-clear').addEventListener('click', () => {
    $('principal').value = '';
    $('monthly').value = '';
    $('rate').value = '';
    $('years').value = '';
    $('frequency').value = '12';
    emit(null);
    setStatus('');
  });

  /* Results card renderer + SVG bar chart */
  (function () {
    var fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    var NS = 'http://www.w3.org/2000/svg';
    function $(id) { return document.getElementById(id); }
    function rect(x, y, w, h, cls) {
      var r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y);
      r.setAttribute('width', Math.max(w, 0)); r.setAttribute('height', Math.max(h, 0));
      r.setAttribute('class', cls);
      return r;
    }
    function drawChart(rows) {
      var svg = $('ci-chart'), W = 600, H = 200, gap = 3;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (!rows || !rows.length) {
        svg.setAttribute('aria-label', 'The chart appears after you calculate.');
        $('ci-x0').textContent = ''; $('ci-x1').textContent = '';
        return;
      }
      var step = Math.ceil(rows.length / 40);
      var pts = rows.filter(function (r, i) { return (i + 1) % step === 0 || i === rows.length - 1; });
      var max = Math.max.apply(null, pts.map(function (r) { return r.balance; })) || 1;
      var bw = (W - gap * (pts.length - 1)) / pts.length;
      pts.forEach(function (r, i) {
        var x = i * (bw + gap);
        var h = Math.max((r.balance / max) * H, 1);
        var c = r.balance > 0 ? Math.min(r.contributed / r.balance, 1) * h : 0;
        var g = document.createElementNS(NS, 'g');
        var t = document.createElementNS(NS, 'title');
        t.textContent = 'Year ' + r.year + ': ' + fmt.format(r.balance) + ' (' + fmt.format(r.contributed) + ' contributed, ' + fmt.format(Math.max(r.balance - r.contributed, 0)) + ' interest)';
        g.appendChild(t);
        g.appendChild(rect(x, H - h, bw, h - c, 'ci-bar-i'));
        g.appendChild(rect(x, H - c, bw, c, 'ci-bar-c'));
        svg.appendChild(g);
      });
      var first = pts[0], last = pts[pts.length - 1];
      $('ci-x0').textContent = 'Year ' + first.year;
      $('ci-x1').textContent = 'Year ' + last.year;
      svg.setAttribute('aria-label', 'Bar chart. Balance grows from ' + fmt.format(first.balance) + ' in year ' + first.year + ' to ' + fmt.format(last.balance) + ' in year ' + last.year + '.');
    }
    window.showCompoundResult = function (r) {
      if (!r || !isFinite(r.final)) {
        $('ci-label').textContent = 'Your balance';
        $('ci-final').textContent = '\u2014';
        $('ci-contrib').textContent = '\u2014';
        $('ci-interest').textContent = '\u2014';
        drawChart(null);
        return;
      }
      $('ci-label').textContent = 'Balance after ' + r.years + (r.years === 1 ? ' year' : ' years');
      $('ci-final').textContent = fmt.format(r.final);
      $('ci-contrib').textContent = fmt.format(r.contributed);
      $('ci-interest').textContent = fmt.format(Math.max(r.final - r.contributed, 0));
      drawChart(r.rows);
    };
    if (window.__compoundPending !== undefined) {
      var p = window.__compoundPending;
      window.__compoundPending = undefined;
      window.showCompoundResult(p);
    }
  })();

  /* Run once on load so the results card shows the example values */
  calculate();
})();
