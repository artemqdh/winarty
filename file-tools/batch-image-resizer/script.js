/* ===== Batch Image Resizer & Compressor — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const dropZone = $('drop-zone');
  const fileInput = $('file-input');
  const errorBanner = $('error-banner');
  const listSection = $('list-section');
  const fileCount = $('file-count');
  const fileList = $('file-list');
  const settingsSection = $('settings-section');
  const maxWidthInput = $('max-width');
  const maxHeightInput = $('max-height');
  const formatSelect = $('output-format');
  const qualityInput = $('quality');
  const qualityValue = $('quality-value');
  const qualityField = $('quality-field');
  const progressWrap = $('progress-wrap');
  const progressFill = $('progress-fill');
  const progressText = $('progress-text');
  const processBtn = $('process-btn');
  const zipBtn = $('zip-btn');
  const clearBtn = $('clear-btn');

  const FORMAT_MIME = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  const FORMAT_EXT = { jpeg: 'jpg', png: 'png', webp: 'webp' };

  let images = []; // { id, file, name, size, thumbUrl, status, blob, newSize, newName, dims }
  let processing = false;
  let nextId = 1;

  /* ---------- Helpers ---------- */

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

  function fmtBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function isImageFile(f) {
    return /^image\/(jpeg|png|webp)$/i.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name);
  }

  /* ---------- File list ---------- */

  function addFiles(fileListObj) {
    const files = Array.prototype.slice.call(fileListObj || []);
    const accepted = files.filter(isImageFile);
    const rejected = files.length - accepted.length;
    if (rejected > 0) showError(rejected + ' file(s) skipped — only JPG, PNG, and WebP images are supported.');
    if (!accepted.length) return;
    hideError();

    accepted.forEach((f) => {
      images.push({
        id: nextId++,
        file: f,
        name: f.name,
        size: f.size,
        thumbUrl: URL.createObjectURL(f),
        status: 'queued',
        blob: null,
        newSize: 0,
        newName: '',
        dims: ''
      });
    });

    renderList();
    listSection.hidden = false;
    settingsSection.hidden = false;
    fileCount.textContent = images.length;
    zipBtn.disabled = true;
    progressWrap.hidden = true;
  }

  function renderList() {
    fileList.innerHTML = '';
    images.forEach((img) => {
      const item = document.createElement('div');
      item.className = 'file-item';

      const thumb = document.createElement('img');
      thumb.className = 'file-thumb';
      thumb.src = img.thumbUrl;
      thumb.alt = '';

      const info = document.createElement('div');
      info.className = 'file-info';
      const nameEl = document.createElement('span');
      nameEl.className = 'file-name';
      nameEl.textContent = img.name;
      const sizesEl = document.createElement('span');
      sizesEl.className = 'file-sizes';
      sizesEl.textContent = fmtBytes(img.size);
      if (img.newSize) {
        sizesEl.appendChild(document.createTextNode(' → '));
        const ns = document.createElement('span');
        ns.className = 'new-size';
        ns.textContent = fmtBytes(img.newSize);
        sizesEl.appendChild(ns);
      }
      if (img.dims) {
        sizesEl.appendChild(document.createTextNode(' · ' + img.dims));
      }
      info.appendChild(nameEl);
      info.appendChild(sizesEl);

      const status = document.createElement('span');
      status.className = 'file-status ' + img.status;
      status.textContent = img.status === 'queued' ? '' :
        img.status === 'processing' ? 'processing…' :
        img.status === 'done' ? 'done' :
        img.status === 'error' ? (img.errMsg || 'failed') : '';

      item.appendChild(thumb);
      item.appendChild(info);
      item.appendChild(status);
      fileList.appendChild(item);
    });
  }

  /* ---------- Image decode ---------- */

  function loadImage(file) {
    if (typeof createImageBitmap === 'function') {
      return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => loadImageFallback(file));
    }
    return loadImageFallback(file);
  }

  function loadImageFallback(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('Could not decode image'));
      };
      img.src = url;
    });
  }

  function canvasToBlob(canvas, mime, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b); else reject(new Error('Canvas export failed'));
      }, mime, quality);
    });
  }

  /* ---------- Process one image ---------- */

  async function processImage(img) {
    const maxW = Math.max(1, parseInt(maxWidthInput.value, 10) || 1200);
    const maxH = Math.max(1, parseInt(maxHeightInput.value, 10) || 1200);
    const format = formatSelect.value;
    const quality = Math.min(100, Math.max(10, parseInt(qualityInput.value, 10) || 80)) / 100;
    const mime = FORMAT_MIME[format];

    const bmp = await loadImage(img.file);
    const srcW = bmp.width;
    const srcH = bmp.height;

    // Fit inside max bounds, preserve aspect ratio, never upscale
    const scale = Math.min(maxW / srcW, maxH / srcH, 1);
    const newW = Math.max(1, Math.round(srcW * scale));
    const newH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = newW;
    canvas.height = newH;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bmp, 0, 0, newW, newH);
    if (bmp.close) bmp.close();

    const blob = await canvasToBlob(canvas, mime, format === 'png' ? undefined : quality);
    const base = img.name.replace(/\.[^.]+$/, '');
    return {
      blob: blob,
      newName: base + '-' + newW + 'x' + newH + '.' + FORMAT_EXT[format],
      newSize: blob.size,
      dims: newW + '×' + newH
    };
  }

  /* ---------- Process all ---------- */

  async function processAll() {
    if (processing) return;
    if (!images.length) { showError('Add some images first.'); return; }
    const maxW = parseInt(maxWidthInput.value, 10);
    const maxH = parseInt(maxHeightInput.value, 10);
    if (isNaN(maxW) || maxW < 1 || isNaN(maxH) || maxH < 1) {
      showError('Max Width and Max Height must be positive numbers.');
      return;
    }
    hideError();

    processing = true;
    processBtn.disabled = true;
    zipBtn.disabled = true;
    progressWrap.hidden = false;

    let done = 0;
    let okCount = 0;
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      img.status = 'processing';
      img.blob = null;
      img.newSize = 0;
      renderList();
      progressText.textContent = 'Processing image ' + (i + 1) + ' of ' + images.length + '…';
      progressFill.style.width = Math.round((i / images.length) * 100) + '%';

      try {
        const result = await processImage(img);
        img.blob = result.blob;
        img.newName = result.newName;
        img.newSize = result.newSize;
        img.dims = result.dims;
        img.status = 'done';
        okCount++;
      } catch (e) {
        img.status = 'error';
        img.errMsg = 'failed';
      }
      done++;
      renderList();
    }

    progressFill.style.width = '100%';
    progressText.textContent = 'Done — ' + okCount + ' of ' + images.length + ' images processed.';
    processing = false;
    processBtn.disabled = false;
    if (okCount > 0) zipBtn.disabled = false;
  }

  /* ---------- ZIP download ---------- */

  async function downloadZip() {
    if (typeof JSZip === 'undefined') {
      showError('ZIP library failed to load. Check your connection and reload.');
      return;
    }
    const ready = images.filter((i) => i.blob);
    if (!ready.length) { showError('Process images first.'); return; }

    zipBtn.disabled = true;
    progressWrap.hidden = false;
    progressFill.style.width = '0%';
    progressText.textContent = 'Packaging ZIP…';

    try {
      const zip = new JSZip();
      ready.forEach((img) => zip.file(img.newName, img.blob));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'winarty-batch-images.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      progressText.textContent = 'ZIP downloaded — ' + ready.length + ' images.';
    } catch (e) {
      showError('ZIP creation failed: ' + e.message);
      progressText.textContent = '';
    } finally {
      zipBtn.disabled = false;
    }
  }

  /* ---------- Clear ---------- */

  function clearAll() {
    images.forEach((i) => URL.revokeObjectURL(i.thumbUrl));
    images = [];
    processing = false;
    fileCount.textContent = '0';
    fileList.innerHTML = '';
    listSection.hidden = true;
    settingsSection.hidden = true;
    progressWrap.hidden = true;
    progressFill.style.width = '0%';
    progressText.textContent = '';
    zipBtn.disabled = true;
    processBtn.disabled = false;
    hideError();
  }

  /* ---------- Quality slider / format ---------- */

  function syncQualityUI() {
    const isPng = formatSelect.value === 'png';
    qualityInput.disabled = isPng;
    qualityField.style.opacity = isPng ? '0.45' : '1';
  }

  qualityInput.addEventListener('input', function () {
    qualityValue.textContent = this.value;
  });
  formatSelect.addEventListener('change', syncQualityUI);

  /* ---------- Events ---------- */

  fileInput.addEventListener('change', function () {
    if (fileInput.files && fileInput.files.length) addFiles(fileInput.files);
    fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    dropZone.addEventListener(evt, function (e) {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    dropZone.addEventListener(evt, function (e) {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
    });
  });
  dropZone.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
      addFiles(e.dataTransfer.files);
    }
  });

  processBtn.addEventListener('click', processAll);
  zipBtn.addEventListener('click', downloadZip);
  clearBtn.addEventListener('click', clearAll);

  syncQualityUI();
})();
