/* ===== Text Diff Checker — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const original = $('diff-original');
  const changed = $('diff-changed');
  const output = $('diff-output');
  const status = $('status');

  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function escapeHtml(s) {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function compare() {
    const a = original.value;
    const b = changed.value;

    if (!a.trim() || !b.trim()) {
      output.innerHTML = '';
      setStatus('Please fill in both text boxes before comparing.', 'is-error');
      return;
    }

    if (typeof Diff === 'undefined' || typeof Diff.diffWords !== 'function') {
      output.innerHTML = '';
      setStatus('Diff library failed to load — check your connection and refresh.', 'is-error');
      return;
    }

    try {
      // diffWords gives word-level granularity with whitespace preserved
      const parts = Diff.diffWords(a, b);
      let html = '';
      let added = 0;
      let removed = 0;

      parts.forEach((part) => {
        const text = escapeHtml(part.value);
        if (part.added) {
          html += '<ins>' + text + '</ins>';
          added++;
        } else if (part.removed) {
          html += '<del>' + text + '</del>';
          removed++;
        } else {
          html += '<span>' + text + '</span>';
        }
      });

      output.innerHTML = html;

      if (!added && !removed) {
        setStatus('No differences found — the texts are identical.', 'is-success');
      } else {
        setStatus(
          `Comparison complete — ${added} addition${added === 1 ? '' : 's'}, ${removed} deletion${removed === 1 ? '' : 's'} highlighted.`,
          'is-success'
        );
      }
    } catch (e) {
      output.innerHTML = '';
      setStatus('Comparison failed: ' + e.message, 'is-error');
    }
  }

  $('btn-compare').addEventListener('click', compare);

  /* ---------- Clear ---------- */
  $('btn-clear').addEventListener('click', () => {
    original.value = '';
    changed.value = '';
    output.innerHTML = '';
    setStatus('', '');
    original.focus();
  });
})();
