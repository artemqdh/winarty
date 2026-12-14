/* ===== Scan to PDF with Camera & OCR — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const tabCamera = $('tab-camera');
  const tabUpload = $('tab-upload');
  const panelCamera = $('panel-camera');
  const panelUpload = $('panel-upload');
  const cameraStart = $('camera-start');
  const cameraLive = $('camera-live');
  const cameraBtn = $('camera-btn');
  const cameraVideo = $('camera-video');
  const captureBtn = $('capture-btn');
  const cameraStopBtn = $('camera-stop');
  const cameraError = $('camera-error');
  const dropZone = $('drop-zone');
  const fileInput = $('file-input');
  const inputError = $('input-error');
  const previewSection = $('preview-section');
  const previewImg = $('preview-img');
  const ocrBtn = $('ocr-btn');
  const pdfBtn = $('pdf-btn');
  const clearBtn = $('clear-btn');
  const ocrStatus = $('ocr-status');
  const outputSection = $('output-section');
  const ocrOutput = $('ocr-output');
  const copyTextBtn = $('copy-text-btn');

  let imageDataUrl = null;
  let stream = null;
  let ocrRunning = false;

  /* ---------- Helpers ---------- */

  function showError(el, message) {
    el.innerHTML = '';
    const title = document.createElement('span');
    title.className = 'error-title';
    title.textContent = 'Error';
    const detail = document.createElement('span');
    detail.textContent = message;
    el.appendChild(title);
    el.appendChild(detail);
    el.classList.add('is-visible');
  }

  function hideError(el) {
    el.classList.remove('is-visible');
    el.innerHTML = '';
  }

  function setStatus(msg, isError) {
    ocrStatus.textContent = msg;
    ocrStatus.className = 'tool-status' + (isError ? ' is-error' : (msg.indexOf('Done') === 0 || msg.indexOf('Extracted') === 0 ? ' is-success' : ''));
  }

  /* ---------- Tab switching ---------- */

  function showPanel(which) {
    const isCam = which === 'camera';
    tabCamera.classList.toggle('active', isCam);
    tabUpload.classList.toggle('active', !isCam);
    panelCamera.hidden = !isCam;
    panelUpload.hidden = isCam;
    if (!isCam) stopCamera();
  }

  tabCamera.addEventListener('click', function () { showPanel('camera'); });
  tabUpload.addEventListener('click', function () { showPanel('upload'); });

  /* ---------- Camera ---------- */

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    cameraVideo.srcObject = null;
    cameraLive.hidden = true;
    cameraStart.hidden = false;
  }

  cameraBtn.addEventListener('click', function () {
    hideError(cameraError);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showError(cameraError, 'Camera access is not supported in this browser. Try "Upload Image" instead, or use HTTPS/localhost.');
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(function (s) {
        stream = s;
        cameraVideo.srcObject = s;
        cameraStart.hidden = true;
        cameraLive.hidden = false;
      })
      .catch(function (err) {
        let msg = 'Could not access the camera.';
        if (err && err.name === 'NotAllowedError') msg = 'Camera permission was denied. Allow camera access in your browser settings, or use "Upload Image" instead.';
        else if (err && err.name === 'NotFoundError') msg = 'No camera found on this device. Use "Upload Image" instead.';
        else if (err && err.name === 'NotReadableError') msg = 'The camera is in use by another app. Close it and try again.';
        showError(cameraError, msg);
      });
  });

  cameraStopBtn.addEventListener('click', stopCamera);

  captureBtn.addEventListener('click', function () {
    if (!stream) return;
    const w = cameraVideo.videoWidth;
    const h = cameraVideo.videoHeight;
    if (!w || !h) { showError(cameraError, 'Camera is not ready yet — wait a moment and try again.'); return; }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(cameraVideo, 0, 0, w, h);
    setImage(canvas.toDataURL('image/jpeg', 0.92));
    stopCamera();
  });

  /* ---------- Upload ---------- */

  function handleImageFile(file) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
      showError(inputError, 'Please choose a JPG, PNG, or WebP image.');
      return;
    }
    hideError(inputError);
    const reader = new FileReader();
    reader.onload = function (e) { setImage(e.target.result); };
    reader.onerror = function () { showError(inputError, 'Could not read that file.'); };
    reader.readAsDataURL(file);
  }

  fileInput.addEventListener('change', function () {
    if (fileInput.files && fileInput.files[0]) handleImageFile(fileInput.files[0]);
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
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleImageFile(f);
  });

  /* ---------- Preview ---------- */

  function setImage(dataUrl) {
    imageDataUrl = dataUrl;
    previewImg.src = dataUrl;
    previewSection.hidden = false;
    outputSection.hidden = true;
    ocrOutput.value = '';
    setStatus('');
    hideError(cameraError);
    hideError(inputError);
  }

  /* ---------- OCR ---------- */

  ocrBtn.addEventListener('click', function () {
    if (!imageDataUrl) { setStatus('Add a photo or upload an image first.', true); return; }
    if (typeof Tesseract === 'undefined') { setStatus('OCR engine failed to load. Check your connection and reload.', true); return; }
    if (ocrRunning) return;

    ocrRunning = true;
    ocrBtn.disabled = true;
    outputSection.hidden = true;
    ocrOutput.value = '';
    setStatus('Loading OCR engine…');

    Tesseract.recognize(imageDataUrl, 'eng', {
      logger: function (m) {
        if (m.status === 'recognizing text') {
          setStatus('Recognizing text… ' + Math.round(m.progress * 100) + '%');
        } else if (m.status) {
          setStatus(m.status + '…');
        }
      }
    }).then(function (result) {
      const text = (result && result.data && result.data.text ? result.data.text : '').trim();
      ocrOutput.value = text;
      outputSection.hidden = false;
      setStatus(text ? 'Done — ' + text.length + ' characters extracted.' : 'Done — no text detected in this image.');
    }).catch(function (err) {
      setStatus('OCR failed: ' + (err && err.message ? err.message : 'unknown error'), true);
    }).finally(function () {
      ocrRunning = false;
      ocrBtn.disabled = false;
    });
  });

  /* ---------- PDF ---------- */

  pdfBtn.addEventListener('click', function () {
    if (!imageDataUrl) { setStatus('Add a photo or upload an image first.', true); return; }
    if (typeof window.jspdf === 'undefined' || typeof window.jspdf.jsPDF !== 'function') {
      setStatus('PDF library failed to load. Check your connection and reload.', true);
      return;
    }

    const img = new Image();
    img.onload = function () {
      const doc = new window.jspdf.jsPDF(); // A4 portrait, mm units
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 10;
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;

      // Fit image inside A4 preserving aspect ratio
      const scale = Math.min(maxW / img.width, maxH / img.height, 1);
      const w = img.width * scale;
      const h = img.height * scale;
      const x = (pageW - w) / 2;
      const y = (pageH - h) / 2;

      const format = imageDataUrl.indexOf('data:image/png') === 0 ? 'PNG' : 'JPEG';
      doc.addImage(imageDataUrl, format, x, y, w, h);
      doc.save('winarty-scanned-document.pdf');
      setStatus('PDF downloaded.');
    };
    img.onerror = function () { setStatus('Could not load the image for PDF export.', true); };
    img.src = imageDataUrl;
  });

  /* ---------- Copy & clear ---------- */

  copyTextBtn.addEventListener('click', function () {
    const text = ocrOutput.value;
    if (!text) return;
    const done = () => {
      const original = this.textContent;
      this.textContent = 'Copied!';
      setTimeout(() => { this.textContent = original; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  });

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* give up */ }
    document.body.removeChild(ta);
    done();
  }

  clearBtn.addEventListener('click', function () {
    stopCamera();
    imageDataUrl = null;
    previewImg.removeAttribute('src');
    previewSection.hidden = true;
    outputSection.hidden = true;
    ocrOutput.value = '';
    setStatus('');
    hideError(cameraError);
    hideError(inputError);
  });
})();
