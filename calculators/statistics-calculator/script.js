/* ===== Statistics Calculator — 100% client-side (jStat) ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function parseData(raw) {
    if (!raw || !raw.trim()) return [];
    return raw
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter((s) => s !== '')
      .map(Number)
      .filter((n) => !isNaN(n));
  }

  function fmt(n, digits) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return Number(n.toFixed(digits === undefined ? 4 : digits)).toLocaleString('en-US', {
      maximumFractionDigits: digits === undefined ? 4 : digits,
    });
  }

  $('btn-calculate').addEventListener('click', () => {
    const data1 = parseData($('dataset1').value);
    const data2 = parseData($('dataset2').value);

    if (data1.length < 2) {
      setStatus('Dataset 1 needs at least 2 numbers.', 'is-error');
      $('results').style.display = 'none';
      return;
    }
    if ($('dataset2').value.trim() && data2.length < 2) {
      setStatus('Dataset 2 needs at least 2 numbers when provided.', 'is-error');
      $('results').style.display = 'none';
      return;
    }
    if (typeof jStat === 'undefined') {
      setStatus('Statistics library failed to load. Check your connection and try again.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    const sorted = data1.slice().sort((a, b) => a - b);
    const modes = jStat.mode(data1);
    const distinct = new Set(data1).size;
    const hasMode = modes && modes.length > 0 && modes.length < distinct;

    $('res-count').textContent = fmt(data1.length, 0);
    $('res-sum').textContent = fmt(jStat.sum(data1));
    $('res-mean').textContent = fmt(jStat.mean(data1));
    $('res-median').textContent = fmt(jStat.median(data1));
    $('res-mode').textContent = hasMode ? modes.map((m) => fmt(m)).join(', ') : 'None';
    $('res-range').textContent = fmt(sorted[sorted.length - 1] - sorted[0]);

    $('res-pvar').textContent = fmt(jStat.variance(data1));
    $('res-svar').textContent = fmt(jStat.variance(data1, true));
    $('res-pstd').textContent = fmt(jStat.stdev(data1));
    $('res-sstd').textContent = fmt(jStat.stdev(data1, true));

    const ttestGroup = $('ttest-group');
    if (data2.length >= 2) {
      // Two-sample Student's t-test (pooled variance) using jStat primitives —
      // jStat.ttest() is one-sample only, so we build the t-score and pull the
      // p-value from jStat.studentt.cdf (df = n1 + n2 - 2).
      const n1 = data1.length, n2 = data2.length;
      const m1 = jStat.mean(data1), m2 = jStat.mean(data2);
      const v1 = jStat.variance(data1, true), v2 = jStat.variance(data2, true);
      const df = n1 + n2 - 2;
      const sp2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / df;
      const se = Math.sqrt(sp2 * (1 / n1 + 1 / n2));
      const t = se === 0 ? 0 : (m1 - m2) / se;
      const p = se === 0 ? (m1 === m2 ? 1 : 0) : 2 * (1 - jStat.studentt.cdf(Math.abs(t), df));
      $('res-t').textContent = fmt(t);
      $('res-df').textContent = fmt(df, 0);
      $('res-p').textContent = p < 0.0001 ? '< 0.0001' : fmt(p);
      ttestGroup.style.display = '';
    } else {
      ttestGroup.style.display = 'none';
    }

    $('results').style.display = 'block';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    $('dataset1').value = '';
    $('dataset2').value = '';
    $('results').style.display = 'none';
    setStatus('');
  });
})();
