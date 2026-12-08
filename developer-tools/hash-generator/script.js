/* ===== Hash Generator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const input = $('hash-input');
  const output = $('hash-output');
  const status = $('status');

  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function getInput() {
    const raw = input.value;
    if (!raw.trim()) {
      output.value = '';
      setStatus('Please enter text to hash.', 'is-error');
      return null;
    }
    return raw;
  }

  function generate(kind) {
    const raw = getInput();
    if (raw === null) return;

    if (typeof CryptoJS === 'undefined') {
      output.value = '';
      setStatus('Hash library failed to load — check your connection and refresh.', 'is-error');
      return;
    }

    try {
      const hash = kind === 'md5'
        ? CryptoJS.MD5(raw).toString()
        : CryptoJS.SHA256(raw).toString();
      output.value = hash;
      setStatus(kind === 'md5' ? 'MD5 hash generated.' : 'SHA-256 hash generated.', 'is-success');
    } catch (e) {
      output.value = '';
      setStatus('Hash generation failed — please try again.', 'is-error');
    }
  }

  $('btn-md5').addEventListener('click', () => generate('md5'));
  $('btn-sha256').addEventListener('click', () => generate('sha256'));

  /* ---------- Copy Hash ---------- */
  $('btn-copy').addEventListener('click', function () {
    const text = output.value;
    if (!text) {
      setStatus('Nothing to copy — generate a hash first.', 'is-error');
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
    setStatus('', '');
    input.focus();
  });
})();
