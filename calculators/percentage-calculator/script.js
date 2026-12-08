/* ===== Percentage Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function setStatus(id, msg, cls) {
    const el = $(id);
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function num(id) {
    const raw = $(id).value.trim();
    if (raw === '') return null;
    const v = Number(raw);
    return isNaN(v) ? null : v;
  }

  function needBoth(statusId, ids) {
    for (const id of ids) {
      if (num(id) === null) {
        setStatus(statusId, 'Please enter a valid number in both fields.', 'is-error');
        return false;
      }
    }
    return true;
  }

  /* ---------- Section 1: X% of Y ---------- */
  $('btn-pct1').addEventListener('click', () => {
    const statusId = 'pct1-status';
    if (!needBoth(statusId, ['pct1-x', 'pct1-y'])) return;
    const result = (num('pct1-x') / 100) * num('pct1-y');
    $('pct1-result').textContent = 'Result: ' + Number(result.toFixed(2));
    setStatus(statusId, 'Calculated!', 'is-success');
  });

  /* ---------- Section 2: X is what % of Y? ---------- */
  $('btn-pct2').addEventListener('click', () => {
    const statusId = 'pct2-status';
    if (!needBoth(statusId, ['pct2-x', 'pct2-y'])) return;
    const y = num('pct2-y');
    if (y === 0) {
      $('pct2-result').textContent = '';
      setStatus(statusId, 'Cannot divide by zero', 'is-error');
      return;
    }
    const result = (num('pct2-x') / y) * 100;
    $('pct2-result').textContent = 'Result: ' + Number(result.toFixed(2)) + '%';
    setStatus(statusId, 'Calculated!', 'is-success');
  });

  /* ---------- Section 3: Increase / Decrease ---------- */
  $('btn-pct3').addEventListener('click', () => {
    const statusId = 'pct3-status';
    if (!needBoth(statusId, ['pct3-old', 'pct3-new'])) return;
    const old = num('pct3-old');
    if (old === 0) {
      $('pct3-result').textContent = '';
      setStatus(statusId, 'Cannot divide by zero', 'is-error');
      return;
    }
    const result = ((num('pct3-new') - old) / old) * 100;
    const rounded = Number(result.toFixed(2));
    const label = rounded > 0 ? 'Increase' : rounded < 0 ? 'Decrease' : 'No change';
    $('pct3-result').textContent = 'Result: ' + Math.abs(rounded) + '% ' + label;
    setStatus(statusId, 'Calculated!', 'is-success');
  });

  /* ---------- Clear All ---------- */
  $('btn-clear').addEventListener('click', () => {
    ['pct1-x', 'pct1-y', 'pct2-x', 'pct2-y', 'pct3-old', 'pct3-new'].forEach((id) => { $(id).value = ''; });
    ['pct1-result', 'pct2-result', 'pct3-result'].forEach((id) => { $(id).textContent = ''; });
    ['pct1-status', 'pct2-status', 'pct3-status'].forEach((id) => { setStatus(id, ''); });
  });
})();
