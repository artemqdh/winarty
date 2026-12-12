/* ===== Photo Collage Maker — 100% client-side (Canvas) ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const CANVAS_SIZE = 1080;
  const MAX_IMAGES = 4;

  // Layout defs: cols x rows, and which/how many slots
  const LAYOUTS = {
    '2x2': { cols: 2, rows: 2, cells: 4 },
    '2x1': { cols: 2, rows: 1, cells: 2 },
    '1x2': { cols: 1, rows: 2, cells: 2 },
    '3x1': { cols: 3, rows: 1, cells: 3 },
  };

  const dropZone = $('drop-zone');
  const fileInput = $('file-input');
  const thumbsRow = $('thumbs-row');
  const toolBody = $('tool-body');
  const layoutSelect = $('layout-select');
  const gapSlider = $('gap-slider');
  const gapValue = $('gap-value');
  const canvas = $('collage-canvas');
  const ctx = canvas.getContext('2d');
  const statusEl = $('status');

  let images = [];        // [{ img: HTMLImageElement, name: string, url: string }]
  let imagesLoaded = 0;

  function setStatus(msg, cls) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Cover-draw into a cell rect ---------- */
  function drawCoverCell(img, x, y, w, h) {
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function drawPlaceholder(x, y, w, h) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#64748b';
    ctx.font = '600 28px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('No image', x + w / 2, y + h / 2);
  }

  /* ---------- Render collage ---------- */
  function render() {
    const layout = LAYOUTS[layoutSelect.value];
    const gap = parseInt(gapSlider.value, 10);

    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;

    // White background so padding is visible
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    const { cols, rows, cells } = layout;
    const cellW = (CANVAS_SIZE - gap * (cols + 1)) / cols;
    const cellH = (CANVAS_SIZE - gap * (rows + 1)) / rows;

    for (let i = 0; i < cells; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = gap + col * (cellW + gap);
      const y = gap + row * (cellH + gap);

      const entry = images[i];
      if (entry && entry.img && entry.img.complete && entry.img.naturalWidth > 0) {
        drawCoverCell(entry.img, x, y, cellW, cellH);
      } else {
        drawPlaceholder(x, y, cellW, cellH);
      }
    }

    // Scale preview to fit
    const boxW = canvas.parentElement.clientWidth - 28;
    const boxH = 480;
    const scale = Math.min(boxW / CANVAS_SIZE, boxH / CANVAS_SIZE, 1);
    canvas.style.width = Math.round(CANVAS_SIZE * scale) + 'px';
    canvas.style.height = Math.round(CANVAS_SIZE * scale) + 'px';
  }

  /* ---------- Thumbnails ---------- */
  function renderThumbs() {
    thumbsRow.innerHTML = '';
    images.forEach((entry, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'thumb-wrap';

      const img = document.createElement('img');
      img.src = entry.url;
      img.alt = entry.name;
      img.className = 'thumb-img';

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'thumb-remove';
      remove.textContent = '×';
      remove.title = 'Remove image';
      remove.setAttribute('aria-label', 'Remove ' + entry.name);
      remove.addEventListener('click', () => {
        URL.revokeObjectURL(entry.url);
        images.splice(i, 1);
        renderThumbs();
        if (images.length === 0) {
          toolBody.hidden = true;
          dropZone.style.display = '';
        } else {
          render();
        }
      });

      const label = document.createElement('span');
      label.className = 'thumb-label';
      label.textContent = entry.name.length > 14 ? entry.name.slice(0, 12) + '…' : entry.name;

      wrap.appendChild(img);
      wrap.appendChild(remove);
      wrap.appendChild(label);
      thumbsRow.appendChild(wrap);
    });
    thumbsRow.hidden = images.length === 0;
  }

  /* ---------- File handling ---------- */
  function handleFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) =>
      f.type.match(/^image\/(jpeg|png)$/) || /\.jpe?g|\.png$/i.test(f.name)
    );
    if (!files.length) {
      setStatus('Please upload JPG or PNG images.', 'is-error');
      return;
    }

    let added = 0;
    files.forEach((file) => {
      if (images.length >= MAX_IMAGES) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        images.push({ img, name: file.name.replace(/\.[^.]+$/, ''), url });
        added++;
        renderThumbs();
        dropZone.style.display = 'none';
        toolBody.hidden = false;
        render();
        if (added === files.length || images.length === MAX_IMAGES) {
          setStatus(images.length + ' image' + (images.length === 1 ? '' : 's') + ' loaded.', 'is-success');
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
      };
      img.src = url;
    });

    if (files.length > MAX_IMAGES - images.length) {
      setStatus('Maximum ' + MAX_IMAGES + ' images — extra files ignored.', 'is-error');
    }
  }

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', () => {
    handleFiles(fileInput.files);
    fileInput.value = '';
  });

  ['dragover', 'dragenter'].forEach((ev) =>
    dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.add('dragover'); })
  );
  ['dragleave', 'drop'].forEach((ev) =>
    dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); })
  );
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  });

  /* ---------- Controls ---------- */
  layoutSelect.addEventListener('change', render);
  gapSlider.addEventListener('input', () => {
    gapValue.textContent = gapSlider.value;
    render();
  });
  window.addEventListener('resize', render);

  /* ---------- Download ---------- */
  $('btn-download').addEventListener('click', () => {
    if (!images.length) {
      setStatus('Upload at least one image first.', 'is-error');
      return;
    }
    render();
    try {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'collage-' + layoutSelect.value.replace('x', 'x') + '.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setStatus('Collage downloaded (1080×1080 JPEG).', 'is-success');
    } catch (err) {
      setStatus('Export failed — try fewer or smaller images.', 'is-error');
    }
  });

  $('btn-clear').addEventListener('click', () => {
    images.forEach((e) => URL.revokeObjectURL(e.url));
    images = [];
    renderThumbs();
    toolBody.hidden = true;
    dropZone.style.display = '';
    setStatus('');
  });
})();
