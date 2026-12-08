/* ===== Cron Expression Generator — client-side via cronstrue CDN ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const FIELD_IDS = ['f-minute', 'f-hour', 'f-dom', 'f-month', 'f-dow'];
  const FIELD_LABELS = ['Minute', 'Hour', 'Day of Month', 'Month', 'Day of Week'];

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function fieldValue(id) {
    const v = $(id).value.trim();
    return v === '' ? '*' : v;
  }

  function update() {
    const parts = FIELD_IDS.map(fieldValue);
    const expr = parts.join(' ');
    $('cron-expr').textContent = expr;

    const human = $('human-text');
    human.classList.remove('is-error');

    if (typeof cronstrue === 'undefined' || typeof cronstrue.toString !== 'function') {
      human.textContent = 'Translator library failed to load — check your connection and reload.';
      human.classList.add('is-error');
      FIELD_IDS.forEach((id) => $(id).classList.remove('is-invalid'));
      setStatus('', '');
      return;
    }

    try {
      human.textContent = cronstrue.toString(expr);
      FIELD_IDS.forEach((id) => $(id).classList.remove('is-invalid'));
      setStatus('', '');
    } catch (e) {
      human.textContent = 'Invalid Cron Expression.';
      human.classList.add('is-error');
      FIELD_IDS.forEach((id) => $(id).classList.add('is-invalid'));
      setStatus('Check the highlighted fields — cron syntax supports *, */n, ranges, and lists.', 'is-error');
    }
  }

  /* Live updates on every field */
  FIELD_IDS.forEach((id) => $(id).addEventListener('input', update));

  /* Presets */
  $('preset-select').addEventListener('change', (e) => {
    const expr = e.target.value;
    if (!expr) return;
    const parts = expr.split(' ');
    FIELD_IDS.forEach((id, i) => { $(id).value = parts[i] || '*'; });
    e.target.value = '';
    update();
  });

  /* Copy */
  $('copy-btn').addEventListener('click', async () => {
    const text = $('cron-expr').textContent;
    const btn = $('copy-btn');
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (err) { /* give up */ }
      document.body.removeChild(ta);
    }
    const original = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = original; }, 1500);
  });

  /* Initial render */
  update();
})();
