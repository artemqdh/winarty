/* ===== Winarty Image Compressor — 100% client-side ===== */
'use strict';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const qualitySlider = document.getElementById('quality-slider');
const qualityValue = document.getElementById('quality-value');
const targetInput = document.getElementById('target-size');
const sizePreview = document.getElementById('size-preview');
const compressBtn = document.getElementById('compress-btn');
const clearBtn = document.getElementById('clear-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const resultsGrid = document.getElementById('results-grid');
const statOriginal = document.getElementById('stat-original');
const statCompressed = document.getElementById('stat-compressed');
const statSaved = document.getElementById('stat-saved');

let selectedFile = null;
let previewBlob = null;
let previewKey = '';
let previewTimer = null;
let previewRunId = 0;

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const PREVIEW_DEBOUNCE_MS = 450;

function formatBytes(bytes) {
  if (bytes == null || isNaN(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getTargetKB() {
  const val = parseFloat(targetInput.value);
  return Number.isFinite(val) && val > 0 ? val : null;
}

// Build compression options. If a target size (KB) is set, use the library's
// maxSizeMB loop — it automatically lowers quality until the file fits.
function buildOptions(withProgress) {
  const targetKB = getTargetKB();
  const isPng = selectedFile && selectedFile.type === 'image/png';
  const options = {
    maxSizeMB: targetKB ? targetKB / 1024 : 100,
    maxWidthOrHeight: 100000,
    initialQuality: Number(qualitySlider.value) / 100,
    useWebWorker: true,
    fileType: isPng ? 'image/png' : (selectedFile ? selectedFile.type : 'image/jpeg'),
  };
  if (withProgress) options.onProgress = setProgress;
  return options;
}

function optionsKey() {
  return `${qualitySlider.value}|${targetInput.value}`;
}

function setProgress(pct) {
  progressBar.classList.add('visible');
  progressFill.style.width = `${Math.round(pct * 100)}%`;
}

function hideProgress() {
  progressBar.classList.remove('visible');
  progressFill.style.width = '0%';
}

function resetResults() {
  resultsGrid.innerHTML = '';
  statOriginal.textContent = '—';
  statCompressed.textContent = '—';
  statSaved.textContent = '—';
}

function renderPreview(originalSize, newSize, note) {
  const saved = Math.max(0, originalSize - newSize);
  const savedPct = originalSize > 0 ? Math.round((saved / originalSize) * 100) : 0;
  sizePreview.innerHTML = `
    <span class="preview-original">Original: ${formatBytes(originalSize)}</span>
    <span class="preview-arrow">➔</span>
    <span class="preview-new">New: ${formatBytes(newSize)}</span>
    <span class="preview-saved">(${savedPct}% smaller)</span>
    ${note ? `<span class="preview-note">${note}</span>` : ''}
  `;
  sizePreview.classList.add('visible');
  sizePreview.classList.remove('previewing');
}

function showPreviewing() {
  sizePreview.classList.add('visible', 'previewing');
  sizePreview.innerHTML = `<span class="preview-note">Estimating compressed size…</span>`;
}

function hidePreview() {
  sizePreview.classList.remove('visible', 'previewing');
  sizePreview.innerHTML = '';
}

async function runPreview() {
  if (!selectedFile) return;
  const runId = ++previewRunId;
  const key = optionsKey();
  showPreviewing();
  try {
    const blob = await imageCompression(selectedFile, buildOptions(false));
    if (runId !== previewRunId || !selectedFile) return; // stale
    previewBlob = blob;
    previewKey = key;
    const note = getTargetKB()
      ? `Target ${formatBytes(getTargetKB() * 1024)} — quality auto-adjusted`
      : '';
    renderPreview(selectedFile.size, blob.size, note);
  } catch (err) {
    if (runId === previewRunId) {
      sizePreview.classList.remove('previewing');
      sizePreview.innerHTML = `<span class="preview-note">Preview failed — try again.</span>`;
    }
  }
}

function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(runPreview, PREVIEW_DEBOUNCE_MS);
}

function handleFile(file) {
  if (!file) return;
  if (!ACCEPTED_TYPES.includes(file.type)) {
    alert('Please choose a JPG, PNG, or WebP image.');
    return;
  }
  selectedFile = file;
  previewBlob = null;
  previewKey = '';
  fileName.textContent = file.name;
  fileMeta.textContent = `${formatBytes(file.size)} · ${file.type.split('/')[1].toUpperCase()}`;
  fileInfo.classList.add('visible');
  compressBtn.disabled = false;
  resetResults();
  runPreview();
}

function clearAll() {
  selectedFile = null;
  previewBlob = null;
  previewKey = '';
  clearTimeout(previewTimer);
  previewRunId++;
  fileInput.value = '';
  fileInfo.classList.remove('visible');
  compressBtn.disabled = true;
  hideProgress();
  hidePreview();
  resetResults();
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function compressImage() {
  if (!selectedFile) return;

  // Reuse the preview result if the settings haven't changed since it ran
  let compressed = (previewBlob && previewKey === optionsKey()) ? previewBlob : null;

  if (!compressed) {
    try {
      compressed = await imageCompression(selectedFile, buildOptions(true));
    } catch (err) {
      console.error('Compression failed:', err);
      alert('Compression failed. Please try a different image.');
      hideProgress();
      return;
    }
  }

  const saved = Math.max(0, selectedFile.size - compressed.size);
  const savedPct = selectedFile.size > 0 ? Math.round((saved / selectedFile.size) * 100) : 0;

  statOriginal.textContent = formatBytes(selectedFile.size);
  statCompressed.textContent = formatBytes(compressed.size);
  statSaved.textContent = savedPct > 0 ? `${savedPct}%` : '0%';

  const base = selectedFile.name.replace(/\.[^.]+$/, '');
  const ext = (compressed.type || selectedFile.type).split('/')[1] || 'jpg';
  downloadBlob(compressed, `${base}-compressed.${ext === 'jpeg' ? 'jpg' : ext}`);
  hideProgress();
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

qualitySlider.addEventListener('input', () => {
  qualityValue.textContent = `${qualitySlider.value}%`;
  schedulePreview();
});
targetInput.addEventListener('input', schedulePreview);

compressBtn.addEventListener('click', compressImage);
clearBtn.addEventListener('click', clearAll);
