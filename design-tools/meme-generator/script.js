/* ===== Meme Generator — 100% client-side (Canvas) ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const dropZone = $('drop-zone');
  const fileInput = $('file-input');
  const toolBody = $('tool-body');
  const topText = $('top-text');
  const bottomText = $('bottom-text');
  const fontSizeSlider = $('font-size');
  const fontSizeValue = $('font-size-value');
  const canvas = $('meme-canvas');
  const ctx = canvas.getContext('2d');
  const statusEl = $('status');

  let sourceImg = null;
  let sourceName = '';

  function setStatus(msg, cls) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Text wrapping ---------- */
  // Greedy word-wrap to fit maxWidth; returns array of lines
  function wrapText(text, maxWidth) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let line = '';
    words.forEach((word) => {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width <= maxWidth || !line) {
        line = test;
      } else {
        lines.push(line);
        line = word;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  /* ---------- Draw meme text block ---------- */
  // position: 'top' anchors first line near top; 'bottom' anchors last line near bottom
  function drawTextBlock(text, position, fontSize) {
    const raw = text.value.trim().toUpperCase();
    if (!raw) return;

    const maxWidth = canvas.width - fontSize * 1.2; // padding on both sides

    // Set font BEFORE measuring so wrapText uses correct metrics
    ctx.font = fontSize + 'px Impact, "Arial Narrow", sans-serif';
    ctx.textAlign = 'center';
    const lines = wrapText(raw, maxWidth);
    if (!lines.length) return;

    const lineHeight = fontSize * 1.15;
    ctx.textBaseline = 'top';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, fontSize * 0.09); // ~4-5px at 50px font
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#ffffff';

    const totalHeight = lines.length * lineHeight;
    const cx = canvas.width / 2;

    lines.forEach((line, i) => {
      let y;
      if (position === 'top') {
        // first line starts at fontSize + 10 margin; extra lines stack downward
        y = fontSize + 10 + i * lineHeight;
      } else {
        // last line ends ~10px above bottom; lines stack upward
        y = canvas.height - 10 - totalHeight + i * lineHeight;
      }
      // slight per-line vertical centering within lineHeight
      ctx.strokeText(line, cx, y);
      ctx.fillText(line, cx, y);
    });
  }

  /* ---------- Render ---------- */
  function render() {
    if (!sourceImg) return;

    const w = sourceImg.naturalWidth;
    const h = sourceImg.naturalHeight;
    canvas.width = w;
    canvas.height = h;

    ctx.drawImage(sourceImg, 0, 0, w, h);

    const fontSize = parseInt(fontSizeSlider.value, 10);
    drawTextBlock(topText, 'top', fontSize);
    drawTextBlock(bottomText, 'bottom', fontSize);

    // Fit preview into container
    const boxW = canvas.parentElement.clientWidth - 28;
    const boxH = 480;
    const scale = Math.min(boxW / w, boxH / h, 1);
    canvas.style.width = Math.round(w * scale) + 'px';
    canvas.style.height = Math.round(h * scale) + 'px';
  }

  /* ---------- Events ---------- */
  topText.addEventListener('input', render);
  bottomText.addEventListener('input', render);
  fontSizeSlider.addEventListener('input', () => {
    fontSizeValue.textContent = fontSizeSlider.value;
    render();
  });
  window.addEventListener('resize', render);

  /* ---------- File handling ---------- */
  function handleFile(file) {
    if (!file) return;
    if (!file.type.match(/^image\/(jpeg|png)$/)) {
      setStatus('Please upload a JPG or PNG image.', 'is-error');
      return;
    }
    sourceName = file.name.replace(/\.[^.]+$/, '');

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      sourceImg = img;
      URL.revokeObjectURL(url);
      dropZone.style.display = 'none';
      toolBody.hidden = false;
      render();
      setStatus('Image loaded — type your meme text!', 'is-success');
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
    e.preventDefault();
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    handleFile(f);
  });

  /* ---------- Download ---------- */
  $('btn-download').addEventListener('click', () => {
    if (!sourceImg) {
      setStatus('Upload an image first.', 'is-error');
      return;
    }
    render(); // ensure canvas is current
    try {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = sourceName + '-meme.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setStatus('Meme downloaded!', 'is-success');
    } catch (err) {
      setStatus('Export failed — the image may be too large for this browser.', 'is-error');
    }
  });

  $('btn-clear').addEventListener('click', () => {
    sourceImg = null;
    fileInput.value = '';
    topText.value = '';
    bottomText.value = '';
    fontSizeSlider.value = '50';
    fontSizeValue.textContent = '50';
    toolBody.hidden = true;
    dropZone.style.display = '';
    setStatus('');
  });
})();
