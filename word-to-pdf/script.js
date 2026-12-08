/* ===== Winarty Word to PDF — 100% client-side ===== */
'use strict';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const convertBtn = document.getElementById('convert-btn');
const clearBtn = document.getElementById('clear-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const convertStatus = document.getElementById('convert-status');
const previewWrap = document.getElementById('preview-wrap');
const docxPreview = document.getElementById('docx-preview');

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

let selectedFile = null;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isDocx(file) {
  return file && (file.type === DOCX_MIME || /\.docx$/i.test(file.name));
}

function setProgress(pct) {
  progressBar.classList.add('visible');
  progressFill.style.width = `${Math.round(pct * 100)}%`;
}

function hideProgress() {
  progressBar.classList.remove('visible');
  progressFill.style.width = '0%';
}

function showStatus(msg, isError) {
  convertStatus.textContent = msg || '';
  convertStatus.classList.add('visible');
  convertStatus.classList.toggle('error', !!isError);
}

function hideStatus() {
  convertStatus.classList.remove('visible', 'error');
  convertStatus.textContent = '';
}

async function handleFile(file) {
  if (!file) return;
  if (!isDocx(file)) {
    alert('Please choose a .docx file (Word 2007 or later).');
    return;
  }

  selectedFile = file;
  fileName.textContent = file.name;
  fileMeta.textContent = `${formatBytes(file.size)} · DOCX`;
  fileInfo.classList.add('visible');
  convertBtn.disabled = false;
  hideStatus();

  // Render preview
  docxPreview.innerHTML = '';
  previewWrap.classList.add('visible');
  showStatus('Rendering preview…');
  try {
    const buffer = await file.arrayBuffer();
    await docx.renderAsync(buffer, docxPreview);
    showStatus('Preview ready — click "Convert to PDF" to download.');
    setTimeout(hideStatus, 4000);
  } catch (err) {
    console.error('Preview failed:', err);
    previewWrap.classList.remove('visible');
    showStatus('Could not preview this file — it may be corrupted or password-protected.', true);
  }
}

const A4_RATIO = 297 / 210;      // height / width
const MAX_CANVAS_PX = 15000;     // stay safely under browser canvas limits
const MIN_PAGE_RATIO = 0.4;      // don't emit pages shorter than 40% of A4

async function convertToPDF() {
  if (!selectedFile || !docxPreview.hasChildNodes()) {
    alert('Please upload a valid .docx file first.');
    return;
  }

  convertBtn.disabled = true;
  hideStatus();
  setProgress(10);

  // Temporarily expand the preview so html2canvas captures the FULL document height
  const preview = docxPreview;
  const saved = {
    maxHeight: preview.style.maxHeight,
    overflow: preview.style.overflow,
    height: preview.style.height,
    padding: preview.style.padding,
  };
  preview.style.maxHeight = 'none';
  preview.style.overflow = 'visible';
  preview.style.height = 'auto';
  preview.style.padding = '0';

  try {
    const contentH = preview.scrollHeight;
    const contentW = preview.clientWidth;

    // Scale down if the full document would exceed canvas height limits
    let scale = 2;
    if (contentH * scale > MAX_CANVAS_PX) {
      scale = Math.max(0.4, MAX_CANVAS_PX / contentH);
    }

    setProgress(30);
    const canvas = await html2canvas(preview, {
      scale,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    });
    setProgress(55);

    // Collect element boundary positions (in canvas px) so page breaks
    // land on paragraph/table edges instead of slicing text in half.
    const previewRect = preview.getBoundingClientRect();
    const seen = new Set();
    const boundaries = [];
    preview.querySelectorAll('p, div, table, ul, ol, img, h1, h2, h3, h4, h5, h6, section')
      .forEach(el => {
        const r = el.getBoundingClientRect();
        const y = Math.round((r.top - previewRect.top) * scale);
        if (y > 4 && y < canvas.height - 4 && !seen.has(y)) {
          seen.add(y);
          boundaries.push(y);
        }
      });
    boundaries.sort((a, b) => a - b);

    const sliceH = Math.round(canvas.width * A4_RATIO); // ideal A4 slice height
    const minAdvance = Math.round(sliceH * MIN_PAGE_RATIO);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const pageWmm = pdf.internal.pageSize.getWidth();
    const pageHmm = pdf.internal.pageSize.getHeight();

    let start = 0;
    let pageIndex = 0;
    const totalPages = Math.ceil(canvas.height / sliceH);

    while (start < canvas.height - 2) {
      const idealEnd = Math.min(start + sliceH, canvas.height);
      let end = idealEnd;

      if (idealEnd < canvas.height) {
        // Find the closest element boundary at or before the ideal break
        let best = null;
        for (const b of boundaries) {
          if (b <= start + minAdvance) continue;
          if (b > idealEnd) break;
          best = b;
        }
        if (best !== null) end = best;
      }

      const h = end - start;
      if (h <= 0) break;

      const slice = document.createElement('canvas');
      slice.width = canvas.width;
      slice.height = h;
      const ctx = slice.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, slice.width, slice.height);
      ctx.drawImage(canvas, 0, start, canvas.width, h, 0, 0, canvas.width, h);

      // Fit the slice onto the A4 page preserving aspect ratio
      if (pageIndex > 0) pdf.addPage();
      const imgWmm = pageWmm;
      const imgHmm = pageWmm * (h / canvas.width);
      if (imgHmm > pageHmm) {
        // Extremely rare: slice taller than A4 — scale to fit height instead
        const scaleF = pageHmm / imgHmm;
        pdf.addImage(slice.toDataURL('image/jpeg', 0.95), 'JPEG',
          (pageWmm - pageWmm * scaleF) / 2, 0, pageWmm * scaleF, pageHmm);
      } else {
        pdf.addImage(slice.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, imgWmm, imgHmm);
      }

      start = end;
      pageIndex++;
      setProgress(55 + (pageIndex / totalPages) * 40);
      if (pageIndex >= totalPages + 2) break; // safety
    }

    const baseName = selectedFile.name.replace(/\.docx$/i, '');
    pdf.save(`${baseName}.pdf`);
    setProgress(100);
    showStatus(`PDF downloaded successfully (${pageIndex} page${pageIndex === 1 ? '' : 's'})!`);
  } catch (err) {
    console.error('PDF conversion failed:', err);
    showStatus('Conversion failed. Please try a different file.', true);
  } finally {
    preview.style.maxHeight = saved.maxHeight;
    preview.style.overflow = saved.overflow;
    preview.style.height = saved.height;
    preview.style.padding = saved.padding;
    convertBtn.disabled = false;
    setTimeout(() => { hideProgress(); }, 500);
  }
}

function clearAll() {
  selectedFile = null;
  fileInput.value = '';
  fileInfo.classList.remove('visible');
  convertBtn.disabled = true;
  previewWrap.classList.remove('visible');
  docxPreview.innerHTML = '';
  hideProgress();
  hideStatus();
}

// ----- Events -----
dropzone.addEventListener('click', () => fileInput.click());
dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
});
fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));

['dragenter', 'dragover'].forEach(evt =>
  dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); })
);
['dragleave', 'drop'].forEach(evt =>
  dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('drag-over'); })
);
dropzone.addEventListener('drop', (e) => handleFile(e.dataTransfer.files[0]));

convertBtn.addEventListener('click', convertToPDF);
clearBtn.addEventListener('click', clearAll);
