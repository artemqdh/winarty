/* ===== Image to Text (OCR) — 100% client-side via Tesseract.js ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const dropzone = $('dropzone');
  const fileInput = $('file-input');
  const fileInfo = $('file-info');
  const fileName = $('file-name');
  const fileMeta = $('file-meta');
  const previewWrap = $('preview-wrap');
  const previewImg = $('preview-img');
  const extractBtn = $('extract-btn');
  const copyBtn = $('copy-btn');
  const clearBtn = $('clear-btn');
  const ocrStatus = $('ocr-status');
  const ocrStatusText = $('ocr-status-text');
  const toolStatus = $('tool-status');
  const outputWrap = $('output-wrap');
  const ocrOutput = $('ocr-output');
  const outputMeta = $('output-meta');

  const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
  const MAX_SIZE = 20 * 1024 * 1024; // 20 MB

  let currentFile = null;
  let objectUrl = null;
  let ocrRunning = false;

  /* ---------- helpers ---------- */
  function setStatus(msg, isError) {
    toolStatus.textContent = msg || '';
    toolStatus.className = 'tool-status' + (isError ? ' is-error' : '');
  }

  function formatBytes(b) {
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function revokeUrl() {
    if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
  }

  function resetOutput() {
    outputWrap.hidden = true;
    ocrOutput.value = '';
    outputMeta.textContent = '';
    copyBtn.hidden = true;
    copyBtn.textContent = 'Copy Text';
  }

  function setBusy(busy) {
    ocrRunning = busy;
    extractBtn.disabled = busy || !currentFile;
    dropzone.style.pointerEvents = busy ? 'none' : '';
    ocrStatus.hidden = !busy;
  }

  /* ---------- file handling ---------- */
  function handleFile(file) {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setStatus('Please upload a JPG, PNG, or WebP image.', true);
      return;
    }
    if (file.size > MAX_SIZE) {
      setStatus('That image is too large (max 20 MB). Try a smaller file.', true);
      return;
    }

    revokeUrl();
    objectUrl = URL.createObjectURL(file);
    currentFile = file;

    fileName.textContent = file.name;
    fileInfo.classList.add('visible');
    setStatus('');
    resetOutput();
    extractBtn.disabled = false;

    previewImg.onload = () => {
      fileMeta.textContent = `${previewImg.naturalWidth} × ${previewImg.naturalHeight}px · ${formatBytes(file.size)}`;
    };
    previewImg.src = objectUrl;
    previewWrap.hidden = false;
  }

  function clearAll() {
    if (ocrRunning) return;
    revokeUrl();
    currentFile = null;
    fileInput.value = '';
    fileInfo.classList.remove('visible');
    previewWrap.hidden = true;
    previewImg.removeAttribute('src');
    extractBtn.disabled = true;
    resetOutput();
    setStatus('');
  }

  /* ---------- OCR ---------- */
  async function extractText() {
    if (!currentFile || ocrRunning || typeof Tesseract === 'undefined') {
      if (typeof Tesseract === 'undefined') setStatus('OCR engine failed to load. Check your connection and refresh.', true);
      return;
    }

    setBusy(true);
    ocrStatusText.textContent = 'Scanning image for text...';
    setStatus('');

    try {
      const result = await Tesseract.recognize(objectUrl, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            ocrStatusText.textContent = `Scanning image for text... ${Math.round(m.progress * 100)}%`;
          }
        },
      });

      const text = (result.data.text || '').trim();
      const confidence = result.data.confidence;

      if (!text) {
        setStatus('No readable text could be found in this image.', true);
        return;
      }

      ocrOutput.value = text;
      outputWrap.hidden = false;
      copyBtn.hidden = false;
      const words = text.split(/\s+/).filter(Boolean).length;
      outputMeta.textContent = `${words} words · OCR confidence ${Math.round(confidence)}% — review before relying on it`;
      setStatus('Text extracted!', false);
      toolStatus.classList.add('is-success');
    } catch (err) {
      console.error('OCR failed:', err);
      setStatus('OCR failed to process this image. Try a clearer, higher-contrast photo.', true);
    } finally {
      setBusy(false);
      ocrStatusText.textContent = 'Scanning image for text...';
    }
  }

  /* ---------- events ---------- */
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));

  ['dragenter', 'dragover'].forEach((evt) =>
    dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); })
  );
  ['dragleave', 'drop'].forEach((evt) =>
    dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('drag-over'); })
  );
  dropzone.addEventListener('drop', (e) => handleFile(e.dataTransfer.files[0]));

  extractBtn.addEventListener('click', extractText);
  clearBtn.addEventListener('click', clearAll);

  copyBtn.addEventListener('click', async () => {
    const text = ocrOutput.value;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ocrOutput.removeAttribute('readonly');
      ocrOutput.select();
      document.execCommand('copy');
      ocrOutput.setAttribute('readonly', 'readonly');
    }
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = 'Copy Text'; }, 1600);
  });
})();
