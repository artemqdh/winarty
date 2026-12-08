/* ===== SQL Formatter — client-side via sql-formatter CDN ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function setCopyEnabled(on) {
    $('copy-btn').disabled = !on;
  }

  function format() {
    const input = $('sql-input').value;
    const output = $('sql-output');
    const dialect = $('dialect-select').value;

    if (!input.trim()) {
      output.value = '';
      setCopyEnabled(false);
      setStatus('Please enter SQL code to format.', 'is-error');
      return;
    }

    if (typeof sqlFormatter === 'undefined' || typeof sqlFormatter.format !== 'function') {
      output.value = '';
      setCopyEnabled(false);
      setStatus('Formatter library failed to load — check your connection and reload.', 'is-error');
      return;
    }

    try {
      const formatted = sqlFormatter.format(input, { language: dialect });
      output.value = formatted;
      setCopyEnabled(true);
      const lines = formatted.split('\n').length;
      setStatus(`Formatted into ${lines} line${lines === 1 ? '' : 's'}.`, 'is-success');
    } catch (e) {
      output.value = '';
      setCopyEnabled(false);
      setStatus('Formatting failed: ' + e.message, 'is-error');
    }
  }

  $('format-btn').addEventListener('click', format);
  $('dialect-select').addEventListener('change', format);

  $('clear-btn').addEventListener('click', () => {
    $('sql-input').value = '';
    $('sql-output').value = '';
    setCopyEnabled(false);
    setStatus('', '');
  });

  $('copy-btn').addEventListener('click', async () => {
    const text = $('sql-output').value;
    if (!text) return;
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

  /* Ctrl/Cmd+Enter formats from the input box */
  $('sql-input').addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') format();
  });
})();
