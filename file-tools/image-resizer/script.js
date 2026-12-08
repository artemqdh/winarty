/* ===== Image Resizer — 100% client-side via Canvas ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  let sourceImg = null;      // HTMLImageElement
  let sourceFileName = '';   // original file name for download
  let sourceExt = 'png';     // original extension
  let resizedDataUrl = null;

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function setControlsEnabled(on) {
    $('width-input').disabled = !on;
    $('height-input').disabled = !on;
    $('aspect-check').disabled = !on;
    $('resize-btn').disabled = !on;
    $('clear-btn').disabled = !on;
  }

  function setDownloadEnabled(on) {
    $('download-btn').disabled = !on;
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
        sourceImg = img;
        sourceFileName = file.name || 'image';
        const dot = sourceFileName.lastIndexOf('.');
        sourceExt = dot > -1 ? sourceFileName.slice(dot + 1).toLowerCase() : 'png';
        if (!['jpg', 'jpeg', 'png', 'webp'].includes(sourceExt)) sourceExt = 'png';

        $('original-img').src = reader.result;
        $('original-dims').textContent = img.naturalWidth + ' × ' + img.naturalHeight + ' px';
        $('original-preview').hidden = false;

        $('width-input').value = img.naturalWidth;
        $('height-input').value = img.naturalHeight;

        $('resized-preview').hidden = true;
        $('resized-img').src = '';
        resizedDataUrl = null;
        setDownloadEnabled(false);
        setControlsEnabled(true);
        setStatus(`Loaded ${img.naturalWidth}×${img.naturalHeight} image. Set dimensions and click Resize.`, 'is-success');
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

  /* ---------- Aspect ratio ---------- */
  function ratio() {
    return sourceImg ? sourceImg.naturalWidth / sourceImg.naturalHeight : 1;
  }

  $('width-input').addEventListener('input', () => {
    if (!$('aspect-check').checked || !sourceImg) return;
    const w = parseInt($('width-input').value, 10);
    if (w > 0) $('height-input').value = Math.max(1, Math.round(w / ratio()));
  });

  $('height-input').addEventListener('input', () => {
    if (!$('aspect-check').checked || !sourceImg) return;
    const h = parseInt($('height-input').value, 10);
    if (h > 0) $('width-input').value = Math.max(1, Math.round(h * ratio()));
  });

  /* ---------- Resize ---------- */
  function resize() {
    if (!sourceImg) {
      setStatus('Upload an image first.', 'is-error');
      return;
    }
    const w = parseInt($('width-input').value, 10);
    const h = parseInt($('height-input').value, 10);

    if (!w || !h || w < 1 || h < 1) {
      setStatus('Please enter valid width and height values (at least 1px).', 'is-error');
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      /* White background so transparent PNGs don't turn black on formats
         that lack alpha support downstream */
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(sourceImg, 0, 0, w, h);

      resizedDataUrl = canvas.toDataURL('image/' + (sourceExt === 'jpg' ? 'jpeg' : sourceExt));
      $('resized-img').src = resizedDataUrl;
      $('resized-dims').textContent = w + ' × ' + h + ' px';
      $('resized-preview').hidden = false;
      setDownloadEnabled(true);
      setStatus(`Resized to ${w}×${h}px.`, 'is-success');
    } catch (e) {
      resizedDataUrl = null;
      $('resized-preview').hidden = true;
      setDownloadEnabled(false);
      setStatus('Resize failed — the image may be too large for this browser.', 'is-error');
    }
  }

  $('resize-btn').addEventListener('click', resize);

  /* ---------- Download ---------- */
  $('download-btn').addEventListener('click', () => {
    if (!resizedDataUrl) return;
    const a = document.createElement('a');
    const base = sourceFileName.replace(/\.[^.]+$/, '') || 'image';
    a.href = resizedDataUrl;
    a.download = base + '-resized.' + sourceExt;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });

  /* ---------- Clear ---------- */
  $('clear-btn').addEventListener('click', () => {
    sourceImg = null;
    resizedDataUrl = null;
    sourceFileName = '';
    $('original-img').src = '';
    $('original-preview').hidden = true;
    $('resized-img').src = '';
    $('resized-preview').hidden = true;
    $('width-input').value = '';
    $('height-input').value = '';
    setDownloadEnabled(false);
    setControlsEnabled(false);
    setStatus('', '');
    fileInput.value = '';
  });
})();
