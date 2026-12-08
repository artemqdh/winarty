/* ===== Remove Duplicate Lines — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const input = $('dedup-input');
  const output = $('dedup-output');
  const status = $('status');
  const stats = $('line-stats');
  const ignoreCaseCb = $('opt-ignore-case');
  const trimCb = $('opt-trim');
  const removeEmptyCb = $('opt-remove-empty');

  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function dedup() {
    const raw = input.value;
    if (!raw.trim()) {
      output.value = '';
      stats.textContent = 'Original: 0 lines ➔ Unique: 0 lines';
      setStatus('Please paste some text first.', 'is-error');
      return;
    }

    const lines = raw.split('\n');
    const trimWhitespace = trimCb.checked;
    const ignoreCase = ignoreCaseCb.checked;
    const removeEmpty = removeEmptyCb.checked;

    const seen = new Set();
    const uniqueLines = lines.filter(line => {
      let val = line;
      if (trimWhitespace) val = val.trim();
      if (ignoreCase) val = val.toLowerCase();
      if (removeEmpty && val === '') return false;
      if (seen.has(val)) return false;
      seen.add(val);
      return true;
    });

    output.value = uniqueLines.join('\n');

    const removed = lines.length - uniqueLines.length;
    stats.textContent = `Original: ${lines.length.toLocaleString()} lines ➔ Unique: ${uniqueLines.length.toLocaleString()} lines`;
    setStatus(
      removed > 0
        ? `Removed ${removed.toLocaleString()} duplicate${removed === 1 ? '' : 's'} — first occurrence kept, order preserved.`
        : 'No duplicates found — every line is unique!',
      removed > 0 ? 'is-success' : 'is-error'
    );
  }

  $('btn-dedup').addEventListener('click', dedup);

  /* ---------- Copy Output ---------- */
  $('btn-copy').addEventListener('click', function () {
    const text = output.value;
    if (!text) {
      setStatus('Nothing to copy — remove duplicates first.', 'is-error');
      return;
    }
    const done = () => {
      const original = this.textContent;
      this.textContent = 'Copied!';
      setTimeout(() => { this.textContent = original; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  });

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* give up */ }
    document.body.removeChild(ta);
    done();
  }

  /* ---------- Clear ---------- */
  $('btn-clear').addEventListener('click', () => {
    input.value = '';
    output.value = '';
    stats.textContent = 'Original: — ➔ Unique: —';
    ignoreCaseCb.checked = false;
    trimCb.checked = false;
    removeEmptyCb.checked = true;
    setStatus('', '');
    input.focus();
  });
})();
