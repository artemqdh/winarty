(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var nEl = $('cp-n'), rEl = $('cp-r');
  var btn = $('cp-btn'), clearBtn = $('cp-clear');
  var resultsEl = $('cp-results');
  var ncrEl = $('cp-ncr'), ncrDetail = $('cp-ncr-detail');
  var nprEl = $('cp-npr'), nprDetail = $('cp-npr-detail');
  var formulaEl = $('cp-formula');
  var statusEl = $('cp-status');

  var MAX_N = 170; // 170! is the largest factorial representable as a JS number

  function factorial(num) {
    var result = 1;
    for (var i = 2; i <= num; i++) result *= i;
    return result;
  }

  function fmt(n) {
    return n.toLocaleString('en-US');
  }

  function setStatus(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function emit(r) {
    if (window.showCpResult) window.showCpResult(r);
    else window.__cpPending = r;
  }

  function calculate() {
    if (resultsEl) resultsEl.hidden = true;
    setStatus('');

    var n = parseInt(nEl.value, 10);
    var r = parseInt(rEl.value, 10);

    if (isNaN(n) || isNaN(r)) { setStatus('Enter whole numbers for n and r.', 'is-error'); emit(null); return; }
    if (n < 0 || r < 0) { setStatus('n and r cannot be negative.', 'is-error'); emit(null); return; }
    if (!Number.isInteger(n) || !Number.isInteger(r)) { setStatus('n and r must be integers.', 'is-error'); emit(null); return; }
    if (r > n) { setStatus('r cannot be greater than n.', 'is-error'); emit(null); return; }
    if (n > MAX_N) { setStatus('n is too large — factorials overflow beyond 170.', 'is-error'); emit(null); return; }

    var nCr = factorial(n) / (factorial(r) * factorial(n - r));
    var nPr = factorial(n) / factorial(n - r);

    if (ncrEl) ncrEl.textContent = fmt(nCr);
    if (ncrDetail) ncrDetail.textContent = n + 'C' + r + ' = ' + fmt(nCr);
    if (nprEl) nprEl.textContent = fmt(nPr);
    if (nprDetail) nprDetail.textContent = n + 'P' + r + ' = ' + fmt(nPr);
    if (formulaEl) formulaEl.innerHTML =
      'nCr = ' + n + '! / (' + r + '! × (' + n + '−' + r + ')!)<br>' +
      'nPr = ' + n + '! / (' + n + '−' + r + ')!';

    if (resultsEl) resultsEl.hidden = false;
    emit({ n: n, r: r });
    setStatus('Calculated.', 'is-success');
  }

  function clear() {
    nEl.value = '';
    rEl.value = '';
    if (resultsEl) resultsEl.hidden = true;
    emit(null);
    setStatus('');
    nEl.focus();
  }

  btn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', clear);
  [nEl, rEl].forEach(function (el) {
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') calculate(); });
  });

  /* Presets for programmatic pages */
  if (window.CP_N != null) nEl.value = window.CP_N;
  if (window.CP_R != null) rEl.value = window.CP_R;

  if (window.CP_N != null && window.CP_R != null) calculate();

  /* ===== Results card renderer (main page only — skipped on variant pages
     that still use the classic two-card output) ===== */
  (function () {
    if (!$('cp-big')) return;
    var NS = 'http://www.w3.org/2000/svg';
    function $(id) { return document.getElementById(id); }
    var fmtBig = function (v) { return v.toLocaleString('en-US'); };

    /* Exact display helpers — BigInt, display only; the calculation above
       is unchanged. */
    function bigC(n, r) {
      n = BigInt(n); r = BigInt(r);
      if (r < 0n || r > n) return 0n;
      if (r > n - r) r = n - r;
      var res = 1n;
      for (var i = 1n; i <= r; i++) res = res * (n - r + i) / i;
      return res;
    }
    function bigP(n, r) {
      var res = 1n;
      for (var i = 0; i < r; i++) res *= BigInt(n - i);
      return res;
    }

    function rect(x, y, w, h, cls) {
      var r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y);
      r.setAttribute('width', Math.max(w, 0)); r.setAttribute('height', Math.max(h, 0));
      r.setAttribute('class', cls);
      return r;
    }

    function drawChart(n, r) {
      var svg = $('cp-chart'), W = 600, H = 200, gap = 2;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (!(n >= 0)) {
        svg.style.display = 'none';
        $('cp-x0').textContent = ''; $('cp-x1').textContent = '';
        svg.setAttribute('aria-label', 'The chart of C(n, k) appears after you calculate.');
        return;
      }
      svg.style.display = 'block';
      $('cp-x0').textContent = 'k = 0';
      $('cp-x1').textContent = 'k = ' + n;
      if (!(n <= 60)) {
        svg.style.display = 'none';
        $('cp-x0').textContent = ''; $('cp-x1').textContent = '';
        svg.setAttribute('aria-label', 'The chart is shown for n of 60 or less.');
        return;
      }
      var vals = [];
      for (var k = 0; k <= n; k++) vals.push(Number(bigC(n, k)));
      var max = Math.max.apply(null, vals) || 1;
      var step = Math.ceil(vals.length / 120);
      var bw = (W - gap * (Math.ceil(vals.length / step) - 1)) / Math.ceil(vals.length / step);
      var shown = 0, peak = 0, peakK = 0;
      for (var i = 0; i < vals.length; i += step) {
        var x = shown * (bw + gap);
        var h = Math.max((vals[i] / max) * H, 1);
        var cls = (i === r) ? 'ci-bar-i' : 'ci-bar-c';
        var g = document.createElementNS(NS, 'g');
        var t = document.createElementNS(NS, 'title');
        t.textContent = 'k = ' + i + ': C(' + n + ', ' + i + ') = ' + fmtBig(bigC(n, i));
        g.appendChild(t);
        g.appendChild(rect(x, H - h, bw, h, cls));
        svg.appendChild(g);
        shown++;
        if (vals[i] > peak) { peak = vals[i]; peakK = i; }
      }
      svg.setAttribute('aria-label',
        'Bar chart of C(' + n + ', k) for k from 0 to ' + n +
        '. The largest value is C(' + n + ', ' + peakK + ') = ' + fmtBig(bigC(n, peakK)) +
        (r <= n ? '; k = ' + r + ' is highlighted.' : '.'));
    }

    function copyFallback(text, done, fail) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        if (document.execCommand('copy')) done(); else fail();
      } catch (e) { fail(); }
      document.body.removeChild(ta);
    }

    var last = null;
    function copyText(v) {
      return 'C(' + v.n + ', ' + v.r + ') = ' + fmtBig(v.c) +
        '; P(' + v.n + ', ' + v.r + ') = ' + fmtBig(v.p);
    }
    var copyBtn = $('cp-copy');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var st = $('cp-copy-status');
      if (!last) {
        st.textContent = 'Calculate first to get a result to copy.';
        st.className = 'ci-copystatus';
        return;
      }
      var text = copyText(last);
      var ok = function () {
        st.textContent = 'Result copied to clipboard.';
        st.className = 'ci-copystatus is-ok';
        setTimeout(function () { st.textContent = ''; }, 2500);
      };
      var bad = function () {
        st.textContent = 'Copy failed — your browser blocked the clipboard.';
        st.className = 'ci-copystatus';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, function () { copyFallback(text, ok, bad); });
      } else {
        copyFallback(text, ok, bad);
      }
    });

    window.showCpResult = function (res) {
      last = null;
      if (!res) {
        $('cp-out-label').textContent = 'Combinations C(n, r)';
        $('cp-big').textContent = '—';
        $('cp-npr-stat').textContent = '—';
        $('cp-digits').textContent = '—';
        $('cp-kf-c').textContent = '—';
        $('cp-kf-p').textContent = '—';
        $('cp-formulas').innerHTML = '';
        drawChart(-1, -1);
        return;
      }
      var n = res.n, r = res.r;
      var c = bigC(n, r), p = bigP(n, r);
      var cStr = c.toString(), pStr = p.toString();
      last = { n: n, r: r, c: c, p: p };
      $('cp-out-label').textContent = 'Combinations C(' + n + ', ' + r + ') — order does not matter';
      $('cp-big').textContent = fmtBig(c);
      $('cp-npr-stat').textContent = fmtBig(p);
      $('cp-digits').textContent = cStr.length;
      $('cp-kf-c').textContent = fmtBig(c);
      $('cp-kf-p').textContent = fmtBig(p);
      $('cp-formulas').innerHTML =
        'C(' + n + ', ' + r + ') = ' + n + '! / (' + r + '! × (' + (n - r) + '!))<br>' +
        'P(' + n + ', ' + r + ') = ' + n + '! / (' + (n - r) + '!)';
      drawChart(n, r);
    };
    if (window.__cpPending !== undefined) {
      var pend = window.__cpPending;
      window.__cpPending = undefined;
      window.showCpResult(pend);
    }
  })();
})();
