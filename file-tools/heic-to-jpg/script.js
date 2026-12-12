/* ===== Winarty HEIC to JPG — 100% client-side (heic2any) ===== */
'use strict';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileList = document.getElementById('file-list');
const convertBtn = document.getElementById('convert-btn');
const clearBtn = document.getElementById('clear-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const progressLabel = document.getElementById('progress-label');
const toolStatus = document.getElementById('convert-status');

const MAX_BYTES = 100 * 1024 * 1024; // 100 MB per file
const OUT_QUALITY = 0.9;

/* items: { file, name, size, row, img, statusEl, dlBtn, url, done } */
let items = [];
let converting = false;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isHeic(file) {
  return /\.(heic|heif)$/i.test(file.name) ||
    ['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence'].includes(file.type);
}

function setStatus(msg, isError) {
  toolStatus.textContent = msg || '';
  toolStatus.classList.add('visible');
  toolStatus.classList.toggle('error', !!isError);
}

function hideStatus() {
  toolStatus.classList.remove('visible', 'error');
  toolStatus.textContent = '';
}

function setProgress(pct, label) {
  progressBar.classList.add('visible');
  progressFill.style.width = `${Math.round(pct * 100)}%`;
  if (label) progressLabel.textContent = label;
}

function hideProgress() {
  progressBar.classList.remove('visible');
  progressFill.style.width = '0%';
  progressLabel.textContent = 'Converting...';
}

function updateButtons() {
  const pending = items.some((it) => !it.done && !it.error);
  convertBtn.disabled = converting || !pending;
  convertBtn.textContent = converting ? 'Converting...' : 'Convert & Download';
}

function makeRow(file) {
  const row = document.createElement('div');
  row.className = 'heic-item';

  const img = document.createElement('img');
  img.className = 'heic-thumb';
  img.alt = '';

  const meta = document.createElement('div');
  meta.className = 'heic-meta';
  const nameEl = document.createElement('span');
  nameEl.className = 'heic-name';
  nameEl.textContent = file.name;
  const subEl = document.createElement('span');
  subEl.className = 'heic-sub';
  subEl.textContent = formatBytes(file.size);
  meta.appendChild(nameEl);
  meta.appendChild(subEl);

  const statusEl = document.createElement('span');
  statusEl.className = 'heic-status';
  statusEl.textContent = 'Queued';

  const dlBtn = document.createElement('a');
  dlBtn.className = 'btn btn-primary heic-dl';
  dlBtn.textContent = 'Download JPG';
  dlBtn.hidden = true;

  row.appendChild(img);
  row.appendChild(meta);
  row.appendChild(statusEl);
  row.appendChild(dlBtn);
  return { row, img, nameEl, subEl, statusEl, dlBtn };
}

function addFiles(fileListObj) {
  let added = 0;
  let rejected = 0;
  for (const file of fileListObj) {
    if (!isHeic(file)) { rejected++; continue; }
    if (file.size > MAX_BYTES) { rejected++; continue; }
    if (items.some((it) => it.file.name === file.name && it.file.size === file.size)) continue;

    const parts = makeRow(file);
    fileList.appendChild(parts.row);
    items.push({ file, name: file.name, ...parts, done: false, error: false });
    added++;
  }
  fileList.hidden = items.length === 0;
  if (rejected) setStatus(`${rejected} file${rejected === 1 ? '' : 's'} skipped — only .heic/.heif up to 100 MB are supported.`, true);
  else hideStatus();
  updateButtons();
  return added;
}

async function convertOne(item, index) {
  item.statusEl.textContent = 'Converting…';
  item.statusEl.classList.add('busy');
  try {
    let result = await heic2any({
      blob: item.file,
      toType: 'image/jpeg',
      quality: OUT_QUALITY,
    });
    // heic2any returns a Blob, or an array of Blobs for image sequences
    const blob = Array.isArray(result) ? result[0] : result;
    if (!blob) throw new Error('empty result');

    if (item.url) URL.revokeObjectURL(item.url);
    item.url = URL.createObjectURL(blob);
    item.img.src = item.url;
    item.img.classList.add('loaded');
    item.subEl.textContent = `${formatBytes(item.file.size)} → ${formatBytes(blob.size)}`;

    const base = item.name.replace(/\.(heic|heif)$/i, '');
    item.dlBtn.href = item.url;
    item.dlBtn.download = `${base}.jpg`;
    item.dlBtn.hidden = false;

    item.done = true;
    item.statusEl.textContent = 'Done';
    item.statusEl.classList.remove('busy');
    item.statusEl.classList.add('ok');
  } catch (err) {
    console.error(err);
    item.done = true;
    item.error = true;
    item.statusEl.textContent = 'Failed';
    item.statusEl.classList.remove('busy');
    item.statusEl.classList.add('err');
  }
}

async function convertAll() {
  if (converting) return;
  const pending = items.filter((it) => !it.done);
  if (!pending.length) return;
  if (typeof heic2any !== 'function') {
    setStatus('Converter library failed to load — check your connection and refresh.', true);
    return;
  }

  converting = true;
  updateButtons();
  hideStatus();

  for (let i = 0; i < pending.length; i++) {
    setProgress((i / pending.length) * 100, `Converting ${i + 1} of ${pending.length}…`);
    await convertOne(pending[i], i);
  }

  setProgress(100, 'Done!');
  setTimeout(hideProgress, 800);
  const failed = items.filter((it) => it.error).length;
  const ok = items.filter((it) => it.done && !it.error).length;
  if (failed) {
    setStatus(`Converted ${ok} file${ok === 1 ? '' : 's'} — ${failed} failed (unsupported or corrupted HEIC).`, true);
  } else {
    setStatus(`All ${ok} photo${ok === 1 ? '' : 's'} converted — use the Download JPG buttons below.`);
    toolStatus.classList.remove('error');
    toolStatus.classList.add('visible');
  }

  converting = false;
  updateButtons();
}

function clearAll() {
  items.forEach((it) => { if (it.url) URL.revokeObjectURL(it.url); });
  items = [];
  fileList.innerHTML = '';
  fileList.hidden = true;
  fileInput.value = '';
  converting = false;
  hideProgress();
  hideStatus();
  updateButtons();
  dropzone.focus();
}

/* ===== Events ===== */
dropzone.addEventListener('click', () => fileInput.click());
dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
});
fileInput.addEventListener('change', () => {
  if (fileInput.files.length) addFiles(fileInput.files);
  fileInput.value = '';
});

['dragenter', 'dragover'].forEach((evt) =>
  dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); })
);
['dragleave', 'drop'].forEach((evt) =>
  dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('drag-over'); })
);
dropzone.addEventListener('drop', (e) => {
  if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
});
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', (e) => e.preventDefault());

convertBtn.addEventListener('click', convertAll);
clearBtn.addEventListener('click', clearAll);
