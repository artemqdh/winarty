/* ===== Image Color Extractor — ColorThief palette extraction ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const colorThief = new ColorThief();
  const hexCodes = [];

  /* Pixel picker state */
  let pixelCanvas = null;
  let pixelCtx = null;
  let sourceImg = null;
  let lastPixelHex = '';
  let rafPending = false;
  let pendingEvent = null;

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Helpers ---------- */
  function rgbToHex(r, g, b) {
    return '#' + [r, g, b]
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }

  function luminance(r, g, b) {
    /* Perceived brightness 0-255 — used to pick readable text color */
    return (0.299 * r + 0.587 * g + 0.114 * b);
  }

  /* ---------- File loading ---------- */
  function loadFile(file) {
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      setStatus('That file is not an image — please choose a JPG, PNG, or WebP.', 'is-error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        $('preview-img').src = reader.result;
        $('preview-box').hidden = false;
        extractPalette(img);
        setupPixelPicker(img);
      };
      img.onerror = () => setStatus('Could not read that image file.', 'is-error');
      img.src = reader.result;
    };
    reader.onerror = () => setStatus('Could not read that file.', 'is-error');
    reader.readAsDataURL(file);
  }

  function handleFiles(files) {
    if (files && files.length) loadFile(files[0]);
  }

  const dropZone = $('drop-zone');
  const fileInput = $('file-input');

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') fileInput.click(); });
  fileInput.addEventListener('change', () => { handleFiles(fileInput.files); fileInput.value = ''; });

  ['dragenter', 'dragover'].forEach((evt) =>
    dropZone.addEventListener(evt, (e) => { e.preventDefault(); dropZone.classList.add('dragover'); })
  );
  ['dragleave', 'drop'].forEach((evt) =>
    dropZone.addEventListener(evt, (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); })
  );
  dropZone.addEventListener('drop', (e) => handleFiles(e.dataTransfer.files));

  /* ---------- Palette extraction ---------- */
  function extractPalette(img) {
    try {
      const palette = colorThief.getPalette(img, 5);

      if (!palette || palette.length === 0) {
        setStatus('Could not extract colors from that image — try a different one.', 'is-error');
        $('swatch-grid').hidden = true;
        return;
      }

      hexCodes.length = 0;

      for (let i = 0; i < 5; i++) {
        const [r, g, b] = palette[i] || [0, 0, 0];
        const hex = rgbToHex(r, g, b);
        hexCodes[i] = hex;

        const swatch = $('swatch-' + i);
        swatch.style.backgroundColor = hex;
        /* Keep the HEX text readable on light swatches */
        const info = swatch.parentElement.querySelector('.swatch-info');
        info.style.color = luminance(r, g, b) > 160 ? '#0f172a' : '#f1f5f9';
        info.querySelector('.swatch-rgb').style.color =
          luminance(r, g, b) > 160 ? '#475569' : '#94a3b8';

        $('hex-' + i).textContent = hex;
        $('rgb-' + i).textContent = 'rgb(' + r + ', ' + g + ', ' + b + ')';
      }

      $('swatch-grid').hidden = false;
      $('clear-btn').disabled = false;
      setStatus('Extracted ' + palette.length + ' dominant colors.', 'is-success');
    } catch (e) {
      $('swatch-grid').hidden = true;
      setStatus('Could not analyze that image — it may be too small or unsupported.', 'is-error');
    }
  }

  /* ---------- Pixel color picker ---------- */
  function setupPixelPicker(img) {
    sourceImg = img;
    lastPixelHex = '';

    /* Draw at natural resolution so getImageData reads true pixels */
    pixelCanvas = document.createElement('canvas');
    pixelCanvas.width = img.naturalWidth;
    pixelCanvas.height = img.naturalHeight;
    pixelCtx = pixelCanvas.getContext('2d', { willReadFrequently: true });
    pixelCtx.drawImage(img, 0, 0);

    $('pixel-picker').hidden = false;
    $('pixel-hex').textContent = 'Click the image to pick a color';
    $('pixel-rgb').textContent = '—';
    $('pixel-swatch').style.backgroundColor = 'transparent';
    $('pixel-copy').disabled = true;
    $('magnifier').classList.remove('is-visible');
  }

  function pickPixel(clientX, clientY) {
    if (!pixelCtx || !sourceImg) return;

    const el = $('preview-img');
    const rect = el.getBoundingClientRect();

    /* Scale factor: displayed size vs natural size */
    const scaleX = sourceImg.naturalWidth / el.clientWidth;
    const scaleY = sourceImg.naturalHeight / el.clientHeight;

    const x = Math.floor((clientX - rect.left) * scaleX);
    const y = Math.floor((clientY - rect.top) * scaleY);

    if (x < 0 || y < 0 || x >= sourceImg.naturalWidth || y >= sourceImg.naturalHeight) return;

    const data = pixelCtx.getImageData(x, y, 1, 1).data;
    const hex = rgbToHex(data[0], data[1], data[2]);
    lastPixelHex = hex;

    $('pixel-swatch').style.backgroundColor = hex;
    $('pixel-hex').textContent = hex;
    $('pixel-rgb').textContent = 'rgb(' + data[0] + ', ' + data[1] + ', ' + data[2] + ')';
    $('pixel-copy').disabled = false;
  }

  function updateMagnifier(clientX, clientY) {
    if (!pixelCtx || !sourceImg) return;

    const el = $('preview-img');
    const rect = el.getBoundingClientRect();
    const mag = $('magnifier');

    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    if (relX < 0 || relY < 0 || relX > el.clientWidth || relY > el.clientHeight) {
      mag.classList.remove('is-visible');
      return;
    }

    const scaleX = sourceImg.naturalWidth / el.clientWidth;
    const scaleY = sourceImg.naturalHeight / el.clientHeight;
    const x = Math.floor(relX * scaleX);
    const y = Math.floor(relY * scaleY);

    if (x < 0 || y < 0 || x >= sourceImg.naturalWidth || y >= sourceImg.naturalHeight) {
      mag.classList.remove('is-visible');
      return;
    }

    const data = pixelCtx.getImageData(x, y, 1, 1).data;
    const hex = rgbToHex(data[0], data[1], data[2]);

    $('mag-color').style.backgroundColor = hex;
    $('mag-text').textContent = '🔍 ' + hex;
    mag.style.left = relX + 'px';
    mag.style.top = relY + 'px';
    mag.classList.add('is-visible');
  }

  const previewImg = $('preview-img');
  previewImg.addEventListener('click', (e) => pickPixel(e.clientX, e.clientY));

  previewImg.addEventListener('mousemove', (e) => {
    pendingEvent = e;
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        if (pendingEvent) updateMagnifier(pendingEvent.clientX, pendingEvent.clientY);
      });
    }
  });

  previewImg.addEventListener('mouseleave', () => {
    $('magnifier').classList.remove('is-visible');
  });

  $('pixel-copy').addEventListener('click', async () => {
    if (!lastPixelHex) return;
    try {
      await navigator.clipboard.writeText(lastPixelHex);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = lastPixelHex;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    const btn = $('pixel-copy');
    const original = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = original; }, 2000);
  });

  /* ---------- Copy ---------- */
  document.querySelectorAll('.swatch-copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = parseInt(btn.dataset.idx, 10);
      const hex = hexCodes[idx];
      if (!hex) return;
      try {
        await navigator.clipboard.writeText(hex);
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = hex;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      const original = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = original; }, 2000);
    });
  });

  /* ---------- Clear ---------- */
  $('clear-btn').addEventListener('click', () => {
    $('preview-img').src = '';
    $('preview-box').hidden = true;
    $('swatch-grid').hidden = true;
    $('pixel-picker').hidden = true;
    $('magnifier').classList.remove('is-visible');
    pixelCanvas = null;
    pixelCtx = null;
    sourceImg = null;
    lastPixelHex = '';
    hexCodes.length = 0;
    for (let i = 0; i < 5; i++) {
      $('swatch-' + i).style.backgroundColor = '';
      $('hex-' + i).textContent = '—';
      $('rgb-' + i).textContent = '—';
      const info = $('swatch-' + i).parentElement.querySelector('.swatch-info');
      info.style.color = '';
      info.querySelector('.swatch-rgb').style.color = '';
    }
    $('clear-btn').disabled = true;
    setStatus('', '');
    fileInput.value = '';
  });
})();
