/* ===== Image to ASCII Art Generator — 100% client-side ===== */
(function () {
  'use strict';

  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const previewWrap = document.getElementById('preview-wrap');
  const previewImg = document.getElementById('preview-img');
  const previewName = document.getElementById('preview-name');
  const previewDims = document.getElementById('preview-dims');
  const controls = document.getElementById('ascii-controls');
  const widthInput = document.getElementById('width-input');
  const convertBtn = document.getElementById('convert-btn');
  const clearBtn = document.getElementById('clear-btn');
  const status = document.getElementById('tool-status');
  const outputWrap = document.getElementById('output-wrap');
  const asciiOutput = document.getElementById('ascii-output');
  const copyBtn = document.getElementById('copy-btn');
  const downloadBtn = document.getElementById('download-btn');

  // Density ramp: '@' darkest -> ' ' brightest
  const DENSITY = '@%#*+=-:. ';
  const MAX_BYTES = 25 * 1024 * 1024;

  let imageUrl = null;
  let imageEl = null;
  let lastAscii = '';

  function setStatus(msg, isError) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isError ? ' is-error' : '');
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ url, img });
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }

  async function handleFile(file) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
      setStatus('Please choose a JPG, PNG, or WebP image.', true);
      return;
    }
    if (file.size > MAX_BYTES) {
      setStatus('Image is too large (max 25 MB).', true);
      return;
    }

    try {
      const { url, img } = await loadImage(file);
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      imageUrl = url;
      imageEl = img;

      previewImg.src = url;
      previewName.textContent = file.name;
      previewDims.textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
      previewWrap.hidden = false;
      controls.hidden = false;
      outputWrap.hidden = true;
      lastAscii = '';
      asciiOutput.textContent = '';

      setStatus('Image loaded — click Convert to ASCII.');
      status.classList.add('is-success');
    } catch {
      setStatus('Could not read that image.', true);
    }
  }

  function convert() {
    if (!imageEl) {
      setStatus('Add an image first.', true);
      return;
    }

    const charWidth = Math.min(300, Math.max(20, parseInt(widthInput.value, 10) || 100));
    widthInput.value = charWidth;

    const aspect = imageEl.naturalHeight / imageEl.naturalWidth;
    // Characters are ~2x taller than wide — halve rows to keep proportions
    const charHeight = Math.max(1, Math.round(charWidth * aspect * 0.5));

    const canvas = document.createElement('canvas');
    canvas.width = charWidth;
    canvas.height = charHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imageEl, 0, 0, charWidth, charHeight);

    const { data } = ctx.getImageData(0, 0, charWidth, charHeight);
    const levels = DENSITY.length - 1;
    let out = '';

    for (let y = 0; y < charHeight; y++) {
      for (let x = 0; x < charWidth; x++) {
        const i = (y * charWidth + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const a = data[i + 3];
        if (a < 128) { out += ' '; continue; }
        const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
        // brightness 0 (black) -> '@', 255 (white) -> ' '
        const idx = Math.min(levels, Math.floor((255 - brightness) / 256 * levels));
        out += DENSITY[Math.max(0, idx)];
      }
      out += '\n';
    }

    lastAscii = out;
    asciiOutput.textContent = out;
    outputWrap.hidden = false;
    setStatus(`Done — ${charWidth}×${charHeight} characters.`);
    status.classList.add('is-success');
    outputWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  async function copyAscii() {
    if (!lastAscii) return;
    try {
      await navigator.clipboard.writeText(lastAscii);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy ASCII'; }, 1500);
    } catch {
      // Fallback for non-secure contexts
      const ta = document.createElement('textarea');
      ta.value = lastAscii;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy ASCII'; }, 1500);
    }
  }

  function downloadTxt() {
    if (!lastAscii) return;
    const blob = new Blob([lastAscii], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'winarty-ascii.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  function clearAll() {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = null;
    imageEl = null;
    lastAscii = '';
    previewWrap.hidden = true;
    controls.hidden = true;
    outputWrap.hidden = true;
    asciiOutput.textContent = '';
    previewImg.src = '';
    fileInput.value = '';
    setStatus('');
    dropzone.focus();
  }

  /* ===== Events ===== */
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); fileInput.value = ''; });

  ['dragenter', 'dragover'].forEach((evt) =>
    dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('is-drag'); })
  );
  ['dragleave', 'drop'].forEach((evt) =>
    dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('is-drag'); })
  );
  dropzone.addEventListener('drop', (e) => {
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => e.preventDefault());

  // Paste support — handy for screenshots
  document.addEventListener('paste', (e) => {
    const item = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith('image/'));
    if (item) {
      const file = item.getAsFile();
      if (file) handleFile(file);
    }
  });

  convertBtn.addEventListener('click', convert);
  clearBtn.addEventListener('click', clearAll);
  copyBtn.addEventListener('click', copyAscii);
  downloadBtn.addEventListener('click', downloadTxt);
  widthInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') convert(); });
})();
