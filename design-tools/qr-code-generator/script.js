/* ===== QR Code Generator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const input = $('qr-input');
  const status = $('status');
  const outputWrap = $('qr-output');
  const container = $('qr-container');
  const caption = $('qr-caption');
  const downloadBtn = $('btn-download');

  let qr = null;
  let lastText = '';

  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function clearQR() {
    if (qr && qr.clear) qr.clear();
    qr = null;
    container.innerHTML = '';
    outputWrap.hidden = true;
    downloadBtn.hidden = true;
    caption.textContent = '';
  }

  function generate() {
    const text = input.value.trim();
    if (!text) {
      clearQR();
      setStatus('Please enter text or a URL.', 'is-error');
      input.focus();
      return;
    }

    if (typeof QRCode === 'undefined') {
      setStatus('QR library failed to load — check your connection and refresh.', 'is-error');
      return;
    }

    clearQR();
    lastText = text;

    try {
      qr = new QRCode(container, {
        text: text,
        width: 256,
        height: 256,
        colorDark: '#0f172a',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M,
      });
      caption.textContent = text.length > 80 ? text.slice(0, 80) + '…' : text;
      outputWrap.hidden = false;
      downloadBtn.hidden = false;
      setStatus('QR code generated — scan it with any camera app.', 'is-success');
    } catch (e) {
      clearQR();
      setStatus('Could not generate QR code: ' + e.message, 'is-error');
    }
  }

  function downloadPNG() {
    // qrcodejs renders a <canvas>; fall back to the <img> it also injects
    const canvas = container.querySelector('canvas');
    const img = container.querySelector('img');
    let url = null;

    if (canvas) {
      try { url = canvas.toDataURL('image/png'); } catch (e) { url = null; }
    }
    if (!url && img && img.src) url = img.src;

    if (!url) {
      setStatus('Could not create PNG — try generating again.', 'is-error');
      return;
    }

    const a = document.createElement('a');
    a.href = url;
    a.download = 'winarty-qr-code.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setStatus('PNG downloaded!', 'is-success');
  }

  $('btn-generate').addEventListener('click', generate);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') generate();
  });
  $('btn-clear').addEventListener('click', () => {
    input.value = '';
    clearQR();
    setStatus('', '');
    input.focus();
  });
  downloadBtn.addEventListener('click', downloadPNG);
})();
