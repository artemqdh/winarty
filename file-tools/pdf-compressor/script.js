/* ===== PDF Compressor — render pages to JPEG via pdf.js, rebuild via pdf-lib ===== */
(function () {
  'use strict';

  const { PDFDocument } = PDFLib;

  const $ = (id) => document.getElementById(id);

  let pdfBytes = null;
  let compressedBytes = null;
  let pageCount = 0;

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function setProgress(pct) {
    $('progress-bar').style.width = Math.min(100, Math.max(0, pct)) + '%';
  }

  function showProgress(show) {
    $('progress-wrap').classList.toggle('is-active', show);
    if (!show) setProgress(0);
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  /* ---------- File loading ---------- */
  function loadFile(file) {
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      setStatus('That file does not look like a PDF.', 'is-error');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      pdfBytes = new Uint8Array(reader.result);
      compressedBytes = null;
      $('download-btn').hidden = true;
      $('result-sizes').hidden = true;

      try {
        /* Probe page count with pdf-lib (fast, no rendering) */
        const probe = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
        pageCount = probe.getPageCount();

        $('file-name').textContent = file.name;
        $('pages-badge').textContent = pageCount + (pageCount === 1 ? ' page' : ' pages');
        $('file-info').hidden = false;

        $('quality-slider').disabled = false;
        $('compress-btn').disabled = false;
        $('clear-btn').disabled = false;
        updateQualityLabel();
        setStatus('Loaded ' + file.name + ' — ' + pageCount + ' pages.', 'is-success');
      } catch (e) {
        pdfBytes = null;
        $('file-info').hidden = true;
        setStatus('Could not read that PDF — it may be corrupted or password-protected.', 'is-error');
      }
    };
    reader.onerror = () => setStatus('Could not read that file.', 'is-error');
    reader.readAsArrayBuffer(file);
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

  /* ---------- Quality slider ---------- */
  function updateQualityLabel() {
    const slider = $('quality-slider');
    const val = parseInt(slider.value, 10);
    $('quality-label').textContent = val + '%';
    const pct = ((val - slider.min) / (slider.max - slider.min)) * 100;
    slider.style.setProperty('--fill', pct + '%');
  }
  $('quality-slider').addEventListener('input', updateQualityLabel);

  function resetDownloadButton() {
    const btn = $('download-btn');
    btn.classList.remove('btn-warning');
    btn.classList.add('btn-primary');
    btn.textContent = 'Download Compressed PDF';
  }

  /* ---------- Compress ---------- */
  async function compress() {
    if (!pdfBytes) {
      setStatus('Upload a PDF first.', 'is-error');
      return;
    }

    const quality = parseInt($('quality-slider').value, 10) / 100;
    const originalSize = pdfBytes.length;

    resetDownloadButton();
    showProgress(true);
    $('compress-btn').disabled = true;
    $('clear-btn').disabled = true;
    setStatus('Rendering page 1 of ' + pageCount + '…');

    let loadingTask = null;
    try {
      /* 1. Load with pdf.js */
      loadingTask = pdfjsLib.getDocument({ data: pdfBytes.slice() });
      const pdfjsDoc = await loadingTask.promise;

      /* 2. Create output PDF with pdf-lib */
      const outDoc = await PDFDocument.create();

      for (let i = 1; i <= pdfjsDoc.numPages; i++) {
        setStatus('Rendering page ' + i + ' of ' + pdfjsDoc.numPages + '…');
        setProgress((i - 1) / pdfjsDoc.numPages * 80);

        const page = await pdfjsDoc.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });

        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext('2d');

        /* White background so transparent regions don't go black in JPEG */
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvasContext: ctx, viewport }).promise;

        /* 3. JPEG data URL at chosen quality */
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1];
        const imgBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

        /* 4. Embed + add full-page */
        const jpg = await outDoc.embedJpg(imgBytes);
        const outPage = outDoc.addPage([viewport.width, viewport.height]);
        outPage.drawImage(jpg, { x: 0, y: 0, width: viewport.width, height: viewport.height });
      }

      setStatus('Saving compressed PDF…');
      setProgress(90);
      compressedBytes = await outDoc.save();
      setProgress(100);

      const newSize = compressedBytes.length;
      const diff = originalSize - newSize;
      const pct = originalSize > 0 ? Math.round(Math.abs(diff) / originalSize * 100) : 0;
      const grew = newSize > originalSize;

      $('orig-size').textContent = formatBytes(originalSize);
      $('new-size').textContent = formatBytes(newSize);
      const savedEl = $('saved-size');
      savedEl.textContent = grew
        ? '+' + formatBytes(diff * -1) + ' (' + pct + '% larger)'
        : '-' + formatBytes(diff) + ' (' + pct + '% smaller)';
      savedEl.classList.toggle('is-larger', grew);
      savedEl.classList.toggle('is-smaller', !grew);
      $('result-sizes').hidden = false;
      $('download-btn').hidden = false;

      if (grew) {
        const btn = $('download-btn');
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-warning');
        btn.textContent = 'Download (Larger Size)';
        setStatus(
          'File size increased by ' + formatBytes(newSize - originalSize) + ' (' + pct + '% larger). This PDF was mostly text — try a lower quality setting.',
          'is-error'
        );
      } else {
        setStatus(
          'Done — saved ' + formatBytes(diff) + ' (' + pct + '% smaller).',
          'is-success'
        );
      }
    } catch (e) {
      console.error(e);
      compressedBytes = null;
      $('download-btn').hidden = true;
      $('result-sizes').hidden = true;
      setStatus('Compression failed. The PDF may be corrupted, password-protected, or too complex for this browser.', 'is-error');
    } finally {
      if (loadingTask) { try { await loadingTask.destroy(); } catch (e) {} }
      showProgress(false);
      $('compress-btn').disabled = false;
      $('clear-btn').disabled = false;
    }
  }

  $('compress-btn').addEventListener('click', compress);

  /* ---------- Download ---------- */
  $('download-btn').addEventListener('click', () => {
    if (!compressedBytes) return;
    const blob = new Blob([compressedBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'winarty-compressed.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  });

  /* ---------- Clear ---------- */
  $('clear-btn').addEventListener('click', () => {
    pdfBytes = null;
    compressedBytes = null;
    pageCount = 0;
    $('file-info').hidden = true;
    $('file-name').textContent = '';
    $('pages-badge').textContent = '';
    $('quality-slider').disabled = true;
    $('quality-slider').value = 70;
    updateQualityLabel();
    $('compress-btn').disabled = true;
    $('clear-btn').disabled = true;
    $('download-btn').hidden = true;
    resetDownloadButton();
    $('result-sizes').hidden = true;
    showProgress(false);
    setStatus('', '');
    fileInput.value = '';
  });
})();
