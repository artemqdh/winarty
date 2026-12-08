/* ===== PDF Splitter — 100% client-side via pdf-lib ===== */
(function () {
  'use strict';

  const { PDFDocument } = PDFLib;

  const $ = (id) => document.getElementById(id);

  let pdfDoc = null;
  let pdfBytes = null;
  let extractedBytes = null;

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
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
      try {
        pdfBytes = new Uint8Array(reader.result);
        pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });

        const count = pdfDoc.getPageCount();
        $('file-name').textContent = file.name;
        $('pages-badge').textContent = count + (count === 1 ? ' page' : ' pages');
        $('file-info').hidden = false;

        $('pages-input').disabled = false;
        $('pages-input').placeholder = '1-' + count;
        $('extract-btn').disabled = false;
        $('clear-btn').disabled = false;
        $('download-btn').hidden = true;
        extractedBytes = null;
        setStatus('Loaded ' + file.name + ' — ' + count + ' pages.', 'is-success');
      } catch (e) {
        pdfDoc = null;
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

  /* ---------- Page range parsing ---------- */
  /* "1-3, 5, 8" -> [0,1,2,4] (0-based). Returns null on invalid input. */
  function parsePageRange(input, totalPages) {
    if (!input || !input.trim()) return null;

    const pages = new Set();
    const parts = input.split(',');

    for (let raw of parts) {
      raw = raw.trim();
      if (!raw) continue;

      const rangeMatch = raw.match(/^(\d+)\s*-\s*(\d+)$/);
      if (rangeMatch) {
        const start = parseInt(rangeMatch[1], 10);
        const end = parseInt(rangeMatch[2], 10);
        if (start < 1 || end < 1 || start > end || end > totalPages) return null;
        for (let p = start; p <= end; p++) pages.add(p - 1);
      } else if (/^\d+$/.test(raw)) {
        const p = parseInt(raw, 10);
        if (p < 1 || p > totalPages) return null;
        pages.add(p - 1);
      } else {
        return null;
      }
    }

    if (pages.size === 0) return null;
    return [...pages].sort((a, b) => a - b);
  }

  /* ---------- Extract ---------- */
  async function extract() {
    if (!pdfDoc) {
      setStatus('Upload a PDF first.', 'is-error');
      return;
    }

    const total = pdfDoc.getPageCount();
    const indices = parsePageRange($('pages-input').value, total);

    if (!indices) {
      setStatus('Invalid page range. Please check your input.', 'is-error');
      return;
    }

    try {
      setStatus('Extracting ' + indices.length + ' page' + (indices.length === 1 ? '' : 's') + '…');
      const newDoc = await PDFDocument.create();
      const copied = await newDoc.copyPages(pdfDoc, indices);
      copied.forEach((page) => newDoc.addPage(page));
      extractedBytes = await newDoc.save();

      $('download-btn').hidden = false;
      setStatus('Extracted ' + indices.length + ' page' + (indices.length === 1 ? '' : 's') + ' — ready to download.', 'is-success');
    } catch (e) {
      extractedBytes = null;
      $('download-btn').hidden = true;
      setStatus('Extraction failed. Please try a different page range.', 'is-error');
    }
  }

  $('extract-btn').addEventListener('click', extract);
  $('pages-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') extract();
  });

  /* ---------- Download ---------- */
  $('download-btn').addEventListener('click', () => {
    if (!extractedBytes) return;
    const blob = new Blob([extractedBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'winarty-extracted-pages.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  });

  /* ---------- Clear ---------- */
  $('clear-btn').addEventListener('click', () => {
    pdfDoc = null;
    pdfBytes = null;
    extractedBytes = null;
    $('file-info').hidden = true;
    $('file-name').textContent = '';
    $('pages-badge').textContent = '';
    $('pages-input').value = '';
    $('pages-input').disabled = true;
    $('pages-input').placeholder = '1-3, 5, 8';
    $('extract-btn').disabled = true;
    $('download-btn').hidden = true;
    $('clear-btn').disabled = true;
    setStatus('', '');
    fileInput.value = '';
  });
})();
