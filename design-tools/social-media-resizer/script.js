/* ===== Social Media Image Resizer — 100% client-side (Canvas) ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const PRESETS = [
    {
      platform: 'Instagram',
      items: [
        { name: 'Square Post', w: 1080, h: 1080 },
        { name: 'Portrait Post', w: 1080, h: 1350 },
        { name: 'Story / Reel', w: 1080, h: 1920 },
      ],
    },
    {
      platform: 'X (Twitter)',
      items: [
        { name: 'Post', w: 1200, h: 675 },
        { name: 'Header', w: 1500, h: 500 },
      ],
    },
    {
      platform: 'YouTube',
      items: [
        { name: 'Thumbnail', w: 1280, h: 720 },
        { name: 'Banner', w: 2048, h: 1152 },
      ],
    },
    {
      platform: 'Facebook',
      items: [
        { name: 'Cover', w: 820, h: 312 },
        { name: 'Post', w: 1200, h: 630 },
      ],
    },
    {
      platform: 'LinkedIn',
      items: [
        { name: 'Profile Banner', w: 1584, h: 396 },
      ],
    },
  ];

  const dropZone = $('drop-zone');
  const fileInput = $('file-input');
  const toolBody = $('tool-body');
  const presetGroups = $('preset-groups');
  const presetLabel = $('preset-label');
  const canvas = $('preview-canvas');
  const ctx = canvas.getContext('2d');
  const originalInfo = $('original-info');
  const statusEl = $('status');

  let sourceImg = null;   // HTMLImageElement
  let sourceName = '';
  let currentPreset = null;
  let offsetX = 0;        // pan offset in canvas pixels
  let offsetY = 0;
  let dragging = false;
  let lastPointer = null;

  function setStatus(msg, cls) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Preset buttons ---------- */
  function buildPresets() {
    presetGroups.innerHTML = '';
    PRESETS.forEach((group) => {
      const g = document.createElement('div');
      g.className = 'preset-group';

      const title = document.createElement('span');
      title.className = 'preset-group-title';
      title.textContent = group.platform;
      g.appendChild(title);

      const row = document.createElement('div');
      row.className = 'preset-row';

      group.items.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn';
        btn.innerHTML =
          '<span class="preset-name">' + p.name + '</span>' +
          '<span class="preset-dims">' + p.w + '×' + p.h + '</span>';
        btn.addEventListener('click', () => selectPreset(p));
        row.appendChild(btn);
      });

      g.appendChild(row);
      presetGroups.appendChild(g);
    });
  }

  function selectPreset(p) {
    currentPreset = p;
    offsetX = 0;
    offsetY = 0;
    presetLabel.textContent = p.name + ' — ' + p.w + ' × ' + p.h + ' px';
    document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
    // mark matching button
    document.querySelectorAll('.preset-btn').forEach((b) => {
      if (b.querySelector('.preset-dims').textContent === p.w + '×' + p.h &&
          b.querySelector('.preset-name').textContent === p.name) {
        b.classList.add('active');
      }
    });
    render();
  }

  /* ---------- Cover draw with pan offsets ---------- */
  function drawCover(img, w, h) {
    canvas.width = w;
    canvas.height = h;

    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;

    // Centered position, then apply pan offset
    let dx = (w - drawW) / 2 + offsetX;
    let dy = (h - drawH) / 2 + offsetY;

    // Clamp: image must always fully cover the frame (no empty space)
    dx = Math.min(0, Math.max(w - drawW, dx));
    dy = Math.min(0, Math.max(h - drawH, dy));
    offsetX = dx - (w - drawW) / 2;
    offsetY = dy - (h - drawH) / 2;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  /* ---------- Preview (scaled to fit container) ---------- */
  function render() {
    if (!sourceImg || !currentPreset) return;

    // Render at full preset resolution for download quality
    drawCover(sourceImg, currentPreset.w, currentPreset.h);

    // Scale down for on-screen preview only
    const boxW = canvas.parentElement.clientWidth - 28;
    const boxH = 340;
    const scale = Math.min(boxW / currentPreset.w, boxH / currentPreset.h, 1);
    canvas.style.width = Math.round(currentPreset.w * scale) + 'px';
    canvas.style.height = Math.round(currentPreset.h * scale) + 'px';

    setStatus('');
  }

  /* ---------- File handling ---------- */
  function handleFile(file) {
    if (!file) return;
    if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
      setStatus('Please upload a JPG, PNG, or WebP image.', 'is-error');
      return;
    }
    sourceName = file.name.replace(/\.[^.]+$/, '');

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      sourceImg = img;
      URL.revokeObjectURL(url);
      originalInfo.innerHTML =
        '<strong>' + img.naturalWidth + ' × ' + img.naturalHeight + '</strong><br>' +
        '<small>' + (file.size / 1024 / 1024).toFixed(2) + ' MB</small>';
      dropZone.style.display = 'none';
      toolBody.hidden = false;
      if (!currentPreset) selectPreset(PRESETS[0].items[0]);
      else render();
      setStatus('Image loaded — pick a preset and download.', 'is-success');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setStatus('Could not read that image file.', 'is-error');
    };
    img.src = url;
  }

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));

  ['dragover', 'dragenter'].forEach((ev) =>
    dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.add('dragover'); })
  );
  ['dragleave', 'drop'].forEach((ev) =>
    dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); })
  );
  dropZone.addEventListener('drop', (e) => {
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    handleFile(f);
  });

  /* ---------- Drag-to-pan on preview canvas ---------- */
  function canvasScale() {
    const rect = canvas.getBoundingClientRect();
    return { sx: canvas.width / rect.width, sy: canvas.height / rect.height };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!sourceImg || !currentPreset) return;
    dragging = true;
    lastPointer = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('grabbing');
    e.preventDefault();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging || !lastPointer) return;
    const { sx, sy } = canvasScale();
    offsetX += (e.clientX - lastPointer.x) * sx;
    offsetY += (e.clientY - lastPointer.y) * sy;
    lastPointer = { x: e.clientX, y: e.clientY };
    render();
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    lastPointer = null;
    canvas.classList.remove('grabbing');
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  /* ---------- Download ---------- */
  $('btn-download').addEventListener('click', () => {
    if (!sourceImg || !currentPreset) {
      setStatus('Upload an image and select a preset first.', 'is-error');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = sourceName + '-' + currentPreset.w + 'x' + currentPreset.h + '.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setStatus('Downloaded ' + currentPreset.w + '×' + currentPreset.h + ' JPEG.', 'is-success');
    } catch (err) {
      setStatus('Export failed — the image may be too large for this browser.', 'is-error');
    }
  });

  $('btn-clear').addEventListener('click', () => {
    sourceImg = null;
    currentPreset = null;
    fileInput.value = '';
    toolBody.hidden = true;
    dropZone.style.display = '';
    originalInfo.textContent = '—';
    presetLabel.textContent = 'Select a preset';
    document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
    setStatus('');
  });

  window.addEventListener('resize', render);

  buildPresets();
})();
