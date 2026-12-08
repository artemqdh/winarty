/* ===== Base64 Encoder / Decoder — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  /* UTF-8 safe base64 encode: text -> base64 string */
  function encodeBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    const CHUNK = 0x8000;
    for (let i = 0; i < bytes.length; i += CHUNK) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
    }
    return btoa(binary);
  }

  /* UTF-8 safe base64 decode: base64 string -> text (throws on invalid input) */
  function decodeBase64(b64) {
    const cleaned = b64.replace(/\s+/g, '');
    if (!cleaned) throw new Error('empty');
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }

  function setStatus(el, msg, cls) {
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function showResult(wrapId, outputId, value) {
    $(outputId).value = value;
    $(wrapId).hidden = false;
  }

  async function copyText(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      // fallback for older browsers / non-secure contexts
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
  }

  /* ---------- Encode ---------- */
  $('encode-btn').addEventListener('click', () => {
    const input = $('encode-input').value;
    const status = $('encode-status');
    if (!input) {
      setStatus(status, 'Type or paste some text first.', 'is-error');
      return;
    }
    try {
      const out = encodeBase64(input);
      showResult('encode-result-wrap', 'encode-output', out);
      setStatus(status, `Encoded ${input.length.toLocaleString()} characters.`, 'is-success');
    } catch (e) {
      setStatus(status, 'Encoding failed — please try again.', 'is-error');
    }
  });

  $('encode-clear').addEventListener('click', () => {
    $('encode-input').value = '';
    $('encode-result-wrap').hidden = true;
    setStatus($('encode-status'), '');
  });

  $('encode-copy').addEventListener('click', function () {
    copyText($('encode-output').value, this);
  });

  $('encode-use-decode').addEventListener('click', () => {
    $('decode-input').value = $('encode-output').value;
    $('decode-input').focus();
    $('decode-input').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  /* ---------- Decode ---------- */
  $('decode-btn').addEventListener('click', () => {
    const input = $('decode-input').value;
    const status = $('decode-status');
    if (!input.trim()) {
      setStatus(status, 'Paste some Base64 first.', 'is-error');
      return;
    }
    try {
      const out = decodeBase64(input);
      showResult('decode-result-wrap', 'decode-output', out);
      setStatus(status, `Decoded to ${out.length.toLocaleString()} characters.`, 'is-success');
    } catch (e) {
      setStatus(status, 'Invalid Base64 — check the input and try again.', 'is-error');
      $('decode-result-wrap').hidden = true;
    }
  });

  $('decode-clear').addEventListener('click', () => {
    $('decode-input').value = '';
    $('decode-result-wrap').hidden = true;
    setStatus($('decode-status'), '');
  });

  $('decode-copy').addEventListener('click', function () {
    copyText($('decode-output').value, this);
  });

  $('decode-use-encode').addEventListener('click', () => {
    $('encode-input').value = $('decode-output').value;
    $('encode-input').focus();
    $('encode-input').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
