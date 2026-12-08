/* ===== JSON Formatter / Validator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const input = $('json-input');
  const output = $('json-output');
  const status = $('status');
  const errorBanner = $('json-error');

  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function showError(message) {
    errorBanner.innerHTML = '';
    const title = document.createElement('span');
    title.className = 'error-title';
    title.textContent = 'Invalid JSON';
    const detail = document.createElement('span');
    detail.textContent = message;
    errorBanner.appendChild(title);
    errorBanner.appendChild(detail);
    errorBanner.classList.add('is-visible');
    output.value = '';
    setStatus('', '');
  }

  function hideError() {
    errorBanner.classList.remove('is-visible');
    errorBanner.innerHTML = '';
  }

  /* Returns parsed JSON or null (error already displayed). */
  function parseInput() {
    const raw = input.value;
    if (!raw.trim()) {
      hideError();
      setStatus('Paste or type some JSON first.', 'is-error');
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      showError(e.message);
      return null;
    }
  }

  /* ---------- Format / Beautify ---------- */
  $('btn-format').addEventListener('click', () => {
    const data = parseInput();
    if (data === null) return;
    hideError();
    output.value = JSON.stringify(data, null, 4);
    setStatus('JSON formatted with 4-space indentation.', 'is-success');
  });

  /* ---------- Minify ---------- */
  $('btn-minify').addEventListener('click', () => {
    const data = parseInput();
    if (data === null) return;
    hideError();
    output.value = JSON.stringify(data);
    setStatus('JSON minified to a single line.', 'is-success');
  });

  /* ---------- Validate ---------- */
  $('btn-validate').addEventListener('click', () => {
    const raw = input.value;
    if (!raw.trim()) {
      hideError();
      setStatus('Paste or type some JSON first.', 'is-error');
      return;
    }
    try {
      const data = JSON.parse(raw);
      hideError();
      output.value = '';
      const type = Array.isArray(data) ? 'array' : typeof data;
      setStatus(`Valid JSON — parsed successfully as a ${type}.`, 'is-success');
    } catch (e) {
      showError(e.message);
    }
  });

  /* ---------- Copy Output ---------- */
  $('btn-copy').addEventListener('click', function () {
    const text = output.value;
    if (!text) {
      setStatus('Nothing to copy — format or minify some JSON first.', 'is-error');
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
    hideError();
    setStatus('', '');
    input.focus();
  });
})();
