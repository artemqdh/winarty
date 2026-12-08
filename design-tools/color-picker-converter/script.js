/* ===== Color Picker & HEX/RGB Converter — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  let isUpdating = false;

  const picker = $('color-picker');
  const hexInput = $('hex-input');
  const rInput = $('rgb-r');
  const gInput = $('rgb-g');
  const bInput = $('rgb-b');
  const rgbOutput = $('rgb-output');
  const preview = $('color-preview');

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function clamp(v) {
    return Math.max(0, Math.min(255, Math.round(v)));
  }

  function toHex(n) {
    return clamp(n).toString(16).padStart(2, '0').toUpperCase();
  }

  function rgbToHex(r, g, b) {
    return '#' + toHex(r) + toHex(g) + toHex(b);
  }

  /* Parse HEX: supports #RGB and #RRGGBB */
  function hexToRgb(hex) {
    let h = hex.trim();
    if (!h.startsWith('#')) h = '#' + h;
    h = h.toUpperCase();
    if (!/^#([0-9A-F]{3}|[0-9A-F]{6})$/.test(h)) return null;
    h = h.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16)
    };
  }

  function applyColor(hex, rgb) {
    preview.style.backgroundColor = hex;
    picker.value = hex;
    hexInput.value = hex;
    rInput.value = rgb.r;
    gInput.value = rgb.g;
    bInput.value = rgb.b;
    rgbOutput.value = 'rgb(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ')';
  }

  /* ---------- Picker → HEX/RGB ---------- */
  picker.addEventListener('input', () => {
    if (isUpdating) return;
    isUpdating = true;
    const hex = picker.value.toUpperCase();
    const rgb = hexToRgb(hex);
    applyColor(hex, rgb);
    setStatus('');
    isUpdating = false;
  });

  /* ---------- HEX → RGB/Picker ---------- */
  hexInput.addEventListener('input', () => {
    if (isUpdating) return;
    const raw = hexInput.value.trim();
    if (raw === '') {
      setStatus('');
      return;
    }
    const rgb = hexToRgb(raw);
    if (!rgb) {
      setStatus('Invalid HEX code. Use #RGB or #RRGGBB.', 'is-error');
      return;
    }
    setStatus('');
    isUpdating = true;
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    applyColor(hex, rgb);
    isUpdating = false;
  });

  hexInput.addEventListener('blur', () => {
    /* Normalize to 6-digit uppercase on blur */
    const rgb = hexToRgb(hexInput.value);
    if (rgb) {
      isUpdating = true;
      applyColor(rgbToHex(rgb.r, rgb.g, rgb.b), rgb);
      isUpdating = false;
    }
  });

  /* ---------- RGB → HEX/Picker ---------- */
  function onRgbInput() {
    if (isUpdating) return;
    const r = parseInt(rInput.value, 10);
    const g = parseInt(gInput.value, 10);
    const b = parseInt(bInput.value, 10);
    if ([r, g, b].some((v) => isNaN(v))) {
      setStatus('Enter numbers between 0 and 255.', 'is-error');
      return;
    }
    const cr = clamp(r), cg = clamp(g), cb = clamp(b);
    setStatus('');
    isUpdating = true;
    const rgb = { r: cr, g: cg, b: cb };
    applyColor(rgbToHex(cr, cg, cb), rgb);
    isUpdating = false;
  }
  rInput.addEventListener('input', onRgbInput);
  gInput.addEventListener('input', onRgbInput);
  bInput.addEventListener('input', onRgbInput);

  /* ---------- Copy ---------- */
  function copyText(text, btn) {
    const done = () => {
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallback());
    } else {
      fallback();
    }
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { setStatus('Copy failed.', 'is-error'); }
      document.body.removeChild(ta);
    }
  }

  $('btn-copy-hex').addEventListener('click', () => {
    copyText(hexInput.value, $('btn-copy-hex'));
  });
  $('btn-copy-rgb').addEventListener('click', () => {
    copyText(rgbOutput.value, $('btn-copy-rgb'));
  });
})();
