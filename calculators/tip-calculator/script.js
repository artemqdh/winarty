/* ===== Tip Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function emit(r) {
    if (window.showTipResult) window.showTipResult(r);
    else window.__tipPending = r;
  }

  $('btn-calculate').addEventListener('click', () => {
    const bill = parseFloat($('bill-amount').value);
    const tipPct = parseFloat($('tip-percent').value) || 0;
    const people = parseFloat($('num-people').value);

    if (isNaN(bill) || bill < 0) {
      setStatus('Please enter a valid bill amount.', 'is-error');
      emit(null);
      return;
    }
    if (isNaN(people) || people < 1) {
      setStatus('Number of people must be at least 1.', 'is-error');
      emit(null);
      return;
    }

    const tip = bill * (tipPct / 100);
    const total = bill + tip;
    const perPerson = total / people;

    emit({ bill, tipPct, tip, total, perPerson, people });
    setStatus('Calculated!', 'is-success');
  });

  document.querySelectorAll('.tip-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('tip-percent').value = btn.dataset.tip;
      document.querySelectorAll('.tip-preset').forEach((b) =>
        b.classList.toggle('is-active', b === btn)
      );
      setStatus('');
    });
  });

  $('btn-clear').addEventListener('click', () => {
    $('bill-amount').value = '';
    $('tip-percent').value = '';
    $('num-people').value = '1';
    emit(null);
    document.querySelectorAll('.tip-preset').forEach((b) => b.classList.remove('is-active'));
    setStatus('');
  });

  /* Results card renderer + stacked bill/tip bar */
  (function () {
    var NS = 'http://www.w3.org/2000/svg';
    function $(id) { return document.getElementById(id); }
    function rect(x, y, w, h, cls) {
      var r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y);
      r.setAttribute('width', Math.max(w, 0)); r.setAttribute('height', Math.max(h, 0));
      r.setAttribute('class', cls);
      return r;
    }
    function drawBar(r) {
      var svg = $('tp-bar'), W = 600, H = 28;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (!r || !isFinite(r.total) || r.total <= 0) {
        svg.setAttribute('aria-label', 'The split between bill and tip appears after you calculate.');
        return;
      }
      var billW = (r.bill / r.total) * W;
      var tipW = W - billW;
      svg.appendChild(rect(0, 0, billW, H, 'tp-bar-bill'));
      svg.appendChild(rect(billW, 0, tipW, H, 'tp-bar-tip'));
      svg.setAttribute('aria-label',
        'Bill ' + currency.format(r.bill) + ' is ' + Math.round((r.bill / r.total) * 100) +
        '% of the ' + currency.format(r.total) + ' total; tip ' + currency.format(r.tip) +
        ' is ' + Math.round((r.tip / r.total) * 100) + '%.');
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
    function copyText(r) {
      var tipPct = String(r.tipPct);
      var line = 'Bill ' + currency.format(r.bill) + ', tip ' + tipPct + '% = ' +
        currency.format(r.tip) + ', total ' + currency.format(r.total);
      if (r.people > 1) line += ', ' + currency.format(r.perPerson) + ' each';
      return line;
    }
    var copyBtn = $('btn-copy-result');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var st = $('tp-copy-status');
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
    window.showTipResult = function (r) {
      last = r;
      if (!r || !isFinite(r.total)) {
        $('tp-label').textContent = 'Each person pays';
        $('res-per-person').textContent = '—';
        $('res-tip').textContent = '—';
        $('res-total').textContent = '—';
        $('tp-kf-tip').textContent = '—';
        $('tp-kf-bill').textContent = '—';
        drawBar(null);
        return;
      }
      $('tp-label').textContent = r.people > 1 ? 'Each person pays' : 'Total';
      $('res-per-person').textContent = currency.format(r.perPerson);
      $('res-tip').textContent = currency.format(r.tip);
      $('res-total').textContent = currency.format(r.total);
      $('tp-kf-tip').textContent = currency.format(r.tip / r.people);
      $('tp-kf-bill').textContent = currency.format(r.bill / r.people);
      drawBar(r);
    };
    if (window.__tipPending !== undefined) {
      var p = window.__tipPending;
      window.__tipPending = undefined;
      window.showTipResult(p);
    }
  })();

  /* Inputs start empty — the results card already shows dashes */
})();
