/* ===== UUID Generator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const countInput = $('uuid-count');
  const output = $('uuid-output');
  const status = $('status');
  const errorBanner = $('error-banner');

  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function showError(message) {
    errorBanner.innerHTML = '';
    const detail = document.createElement('span');
    detail.textContent = message;
    errorBanner.appendChild(detail);
    errorBanner.classList.add('is-visible');
  }

  function hideError() {
    errorBanner.classList.remove('is-visible');
    errorBanner.innerHTML = '';
  }

  function generate() {
    const n = parseInt(countInput.value, 10);
    if (isNaN(n) || n < 1 || n > 100) {
      output.value = '';
      hideError();
      showError('Please enter a number between 1 and 100.');
      setStatus('', '');
      return;
    }

    if (!crypto.randomUUID) {
      output.value = '';
      hideError();
      setStatus('crypto.randomUUID() is not available in this browser — try a modern browser over HTTPS or localhost.', 'is-error');
      return;
    }

    hideError();
    const uuids = [];
    for (let i = 0; i < n; i++) uuids.push(crypto.randomUUID());
    output.value = uuids.join('\n');
    setStatus(`Generated ${n} UUID${n === 1 ? '' : 's'} (v4).`, 'is-success');
  }

  $('btn-generate').addEventListener('click', generate);
  countInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') generate();
  });

  /* ---------- Copy to Clipboard ---------- */
  $('btn-copy').addEventListener('click', function () {
    const text = output.value;
    if (!text) {
      setStatus('Nothing to copy — generate some UUIDs first.', 'is-error');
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
    countInput.value = '1';
    output.value = '';
    hideError();
    setStatus('', '');
  });
})();
