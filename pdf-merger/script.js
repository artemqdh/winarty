/* ===== Winarty PDF Merger — 100% client-side ===== */
'use strict';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileList = document.getElementById('file-list');
const mergeBtn = document.getElementById('merge-btn');
const clearBtn = document.getElementById('clear-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const mergeStatus = document.getElementById('merge-status');
const downloadActions = document.getElementById('download-actions');
const downloadBtn = document.getElementById('download-btn');

let pdfFiles = [];        // [{ id, file, name, size }]
let mergedBlob = null;
let nextId = 1;

function formatBytes(bytes) {
  if (bytes == null || isNaN(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function isPdf(file) {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
}

function renderList() {
  fileList.innerHTML = pdfFiles.map((entry, i) => `
    <li class="file-row">
      <span class="file-order">${i + 1}</span>
      <span class="file-row-name" title="${escapeHtml(entry.name)}">${escapeHtml(entry.name)}</span>
      <span class="file-row-size">${formatBytes(entry.size)}</span>
      <button class="file-remove" type="button" data-id="${entry.id}" aria-label="Remove ${escapeHtml(entry.name)}">×</button>
    </li>
  `).join('');

  mergeBtn.disabled = pdfFiles.length < 2;
  if (pdfFiles.length === 0) {
    mergedBlob = null;
    downloadActions.style.display = 'none';
    mergeStatus.classList.remove('visible', 'error');
    mergeStatus.textContent = '';
  }
}

function addFiles(fileListObj) {
  const incoming = Array.from(fileListObj || []).filter(isPdf);
  const rejected = (fileListObj ? Array.from(fileListObj).length : 0) - incoming.length;
  if (rejected > 0) alert('Only PDF files are supported.');

  incoming.forEach(file => {
    pdfFiles.push({ id: nextId++, file, name: file.name, size: file.size });
  });
  mergedBlob = null;
  downloadActions.style.display = 'none';
  mergeStatus.classList.remove('visible', 'error');
  renderList();
}

function removeFile(id) {
  pdfFiles = pdfFiles.filter(e => e.id !== id);
  mergedBlob = null;
  downloadActions.style.display = 'none';
  mergeStatus.classList.remove('visible', 'error');
  renderList();
}

function setProgress(pct) {
  progressBar.classList.add('visible');
  progressFill.style.width = `${Math.round(pct * 100)}%`;
}

function hideProgress() {
  progressBar.classList.remove('visible');
  progressFill.style.width = '0%';
}

function showStatus(message, isError) {
  mergeStatus.textContent = message;
  mergeStatus.classList.add('visible');
  mergeStatus.classList.toggle('error', !!isError);
}

async function mergePDFs() {
  if (pdfFiles.length < 2) return;

  mergeBtn.disabled = true;
  downloadActions.style.display = 'none';
  mergeStatus.classList.remove('visible', 'error');
  setProgress(0);

  try {
    const { PDFDocument } = PDFLib;
    const merged = await PDFDocument.create();

    for (let i = 0; i < pdfFiles.length; i++) {
      const entry = pdfFiles[i];
      const bytes = await entry.file.arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pages = await merged.copyPages(src, src.getPageIndices());
      pages.forEach(p => merged.addPage(p));
      setProgress(((i + 1) / pdfFiles.length) * 90);
    }

    const mergedBytes = await merged.save();
    mergedBlob = new Blob([mergedBytes], { type: 'application/pdf' });
    setProgress(100);

    const totalPages = merged.getPageCount();
    showStatus(`Done! Merged ${pdfFiles.length} PDFs (${totalPages} pages) into one file.`);
    downloadActions.style.display = 'flex';
  } catch (err) {
    console.error('Merge failed:', err);
    showStatus('Merge failed — one of the files may be corrupted or password-protected.', true);
  } finally {
    mergeBtn.disabled = pdfFiles.length < 2;
    setTimeout(hideProgress, 400);
  }
}

function downloadMerged() {
  if (!mergedBlob) return;
  const url = URL.createObjectURL(mergedBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'merged-document.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function clearAll() {
  pdfFiles = [];
  mergedBlob = null;
  fileInput.value = '';
  hideProgress();
  downloadActions.style.display = 'none';
  mergeStatus.classList.remove('visible', 'error');
  mergeStatus.textContent = '';
  renderList();
}

// ----- Events -----
dropzone.addEventListener('click', () => fileInput.click());
dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
});
fileInput.addEventListener('change', (e) => {
  addFiles(e.target.files);
  e.target.value = '';
});

['dragenter', 'dragover'].forEach(evt =>
  dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); })
);
['dragleave', 'drop'].forEach(evt =>
  dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('drag-over'); })
);
dropzone.addEventListener('drop', (e) => {
  addFiles(e.dataTransfer.files);
});

fileList.addEventListener('click', (e) => {
  const btn = e.target.closest('.file-remove');
  if (btn) removeFile(Number(btn.dataset.id));
});

mergeBtn.addEventListener('click', mergePDFs);
downloadBtn.addEventListener('click', downloadMerged);
clearBtn.addEventListener('click', clearAll);
