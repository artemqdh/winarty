/* ===== URL Encoder / Decoder — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const input = $('url-input');
  const output = $('url-output');
  const status = $('status');
  const errorBanner = $('error-banner');

  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function showError(message) {
    errorBanner.innerHTML = '';
    const title = document.createElement('span');
    title.className = 'error-title';
    title.textContent = 'Error';
    const detail = document.createElement('span');
    detail.textContent = message;
    errorBanner.appendChild(title);
    errorBanner.appendChild(detail);
    errorBanner.classList.add('is-visible');
  }

  function hideError() {
    errorBanner.classList.remove('is-visible');
    errorBanner.innerHTML = '';
  }

  function getInput() {
    const raw = input.value;
    if (!raw.trim()) {
      hideError();
      output.value = '';
      setStatus('Please enter some text or a URL first.', 'is-error');
      return null;
    }
    return raw;
  }

  /* ---------- Encode ---------- */
  $('btn-encode').addEventListener('click', () => {
    const raw = getInput();
    if (raw === null) return;
    hideError();
    try {
      output.value = encodeURIComponent(raw);
      setStatus('URL encoded successfully.', 'is-success');
    } catch (e) {
      output.value = '';
      showError('Encoding failed unexpectedly.');
      setStatus('', '');
    }
  });

  /* ---------- Decode ---------- */
  $('btn-decode').addEventListener('click', () => {
    const raw = getInput();
    if (raw === null) return;
    try {
      output.value = decodeURIComponent(raw);
      hideError();
      setStatus('URL decoded successfully.', 'is-success');
    } catch (e) {
      // URIError on malformed percent-encoding like %E0%A4%A
      output.value = '';
      showError('Error: Invalid URL encoding. Please check your input.');
      setStatus('', '');
    }
  });

  /* ---------- Copy Output ---------- */
  $('btn-copy').addEventListener('click', function () {
    const text = output.value;
    if (!text) {
      setStatus('Nothing to copy — encode or decode something first.', 'is-error');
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
