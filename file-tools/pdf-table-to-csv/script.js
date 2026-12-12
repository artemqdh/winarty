/* ===== Winarty PDF Table to CSV — 100% client-side (pdf.js) ===== */
'use strict';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const extractBtn = document.getElementById('extract-btn');
const clearBtn = document.getElementById('clear-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const progressLabel = document.getElementById('progress-label');
const extractStatus = document.getElementById('convert-status');
const outputWrap = document.getElementById('output-wrap');
const csvOutput = document.getElementById('csv-output');
const copyBtn = document.getElementById('copy-btn');
const downloadBtn = document.getElementById('download-btn');

let pdfFile = null;
let pdfFileName = 'document';
let csvText = '';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isPdf(file) {
  return file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name));
}

function setProgress(pct, label) {
  progressBar.classList.add('visible');
  progressFill.style.width = `${Math.round(pct * 100)}%`;
  if (label) progressLabel.textContent = label;
}

function hideProgress() {
  progressBar.classList.remove('visible');
  progressFill.style.width = '0%';
  progressLabel.textContent = 'Extracting table...';
}

function showStatus(msg, isError) {
  extractStatus.textContent = msg || '';
  extractStatus.classList.add('visible');
  extractStatus.classList.toggle('error', !!isError);
}

function hideStatus() {
  extractStatus.classList.remove('visible', 'error');
  extractStatus.textContent = '';
}

/* RFC-4180 CSV field escaping */
function csvEscape(field) {
  const s = String(field ?? '');
  if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

/*
 * Extract one page's text items into CSV rows.
 * Strategy: group items into rows by Y coordinate (PDF origin is bottom-left,
 * so larger Y = higher on the page → sort descending for top-to-bottom),
 * then split each row into columns wherever the horizontal gap between
 * consecutive items is wider than ~one line height.
 */
async function extractPageCsv(page) {
  const textContent = await page.getTextContent();
  const items = textContent.items.filter(
    (it) => it.str && it.str.trim().length && Number.isFinite(it.transform[4]) && Number.isFinite(it.transform[5])
  );
  if (!items.length) return [];

  const medH = median(items.map((it) => it.height || 0)) || 12;
  const rowTolerance = Math.max(3, medH * 0.35);   // items within this Y distance = same row
  const colGap = Math.max(4, medH * 0.9);          // horizontal gap wider than this = new column

  // Normalize each item: x = left edge, y = baseline, w = width
  const norm = items.map((it) => ({
    text: it.str,
    x: it.transform[4],
    y: it.transform[5],
    w: it.width || 0,
    h: it.height || medH,
  }));

  // Sort top-to-bottom (descending Y), then left-to-right
  norm.sort((a, b) => (b.y - a.y) || (a.x - b.x));

  // Group into rows by Y proximity
  const rows = [];
  let curRow = [];
  let rowY = null;
  for (const it of norm) {
    if (rowY === null || Math.abs(it.y - rowY) <= rowTolerance) {
      curRow.push(it);
      // keep rowY as the first (topmost) item's Y for stability
      if (rowY === null) rowY = it.y;
    } else {
      rows.push(curRow);
      curRow = [it];
      rowY = it.y;
    }
  }
  if (curRow.length) rows.push(curRow);

  // Build CSV lines: sort each row by X, split into cells on wide gaps
  const lines = [];
  for (const row of rows) {
    row.sort((a, b) => a.x - b.x);
    const cells = [];
    let cell = '';
    let prevRight = null;
    for (const it of row) {
      const gap = prevRight === null ? 0 : it.x - prevRight;
      if (prevRight !== null && gap > colGap) {
        cells.push(cell.trim());
        cell = '';
      }
      cell += it.text;
      prevRight = Math.max(prevRight ?? -Infinity, it.x + it.w);
    }
    cells.push(cell.trim());
    const line = cells.map(csvEscape).join(',');
    if (line.replace(/,/g, '').trim()) lines.push(line);
  }
  return lines;
}

async function extract() {
  if (!pdfFile) return;
  extractBtn.disabled = true;
  outputWrap.hidden = true;
  hideStatus();

  try {
    const data = await pdfFile.arrayBuffer();
    setProgress(0.05, 'Loading PDF...');
    const pdfDoc = await pdfjsLib.getDocument({ data }).promise;
    const total = pdfDoc.numPages;

    const allLines = [];
    for (let i = 1; i <= total; i++) {
      setProgress(0.05 + (i / total) * 0.9, `Extracting page ${i} of ${total}...`);
      const page = await pdfDoc.getPage(i);
      const lines = await extractPageCsv(page);
      if (lines.length) {
        if (allLines.length) allLines.push(''); // blank line between pages
        allLines.push(...lines);
      }
      page.cleanup();
    }

    csvText = allLines.join('\n');
    if (!csvText.trim()) {
      showStatus('No text found in this PDF — it may be a scanned image. Try an OCR tool first.', true);
      return;
    }

    csvOutput.value = csvText;
    outputWrap.hidden = false;
    setProgress(1, 'Done!');
    const rowCount = csvText.split('\n').filter((l) => l.trim()).length;
    showStatus(`Extracted ${rowCount} row${rowCount === 1 ? '' : 's'} from ${total} page${total === 1 ? '' : 's'}.`);
    extractStatus.classList.remove('error');
    extractStatus.classList.add('visible');
  } catch (err) {
    console.error(err);
    showStatus('Could not process this PDF. It may be encrypted or corrupted.', true);
  } finally {
    hideProgress();
    extractBtn.disabled = false;
  }
}

function handleFile(file) {
  if (!file) return;
  if (!isPdf(file)) {
    showStatus('Please choose a PDF file.', true);
    return;
  }
  pdfFile = file;
  pdfFileName = file.name.replace(/\.pdf$/i, '');
  fileName.textContent = file.name;
  fileMeta.textContent = `${formatBytes(file.size)} · ${file.lastModified ? new Date(file.lastModified).toLocaleDateString() : ''}`;
  fileInfo.classList.add('visible');
  extractBtn.disabled = false;
  outputWrap.hidden = true;
  csvText = '';
  csvOutput.value = '';
  hideStatus();
}

async function copyCsv() {
  if (!csvText) return;
  try {
    await navigator.clipboard.writeText(csvText);
    copyBtn.textContent = 'Copied!';
  } catch {
    csvOutput.select();
    document.execCommand('copy');
    copyBtn.textContent = 'Copied!';
  }
  setTimeout(() => { copyBtn.textContent = 'Copy CSV'; }, 1500);
}

function downloadCsv() {
  if (!csvText) return;
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${pdfFileName || 'document'}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function clearAll() {
  pdfFile = null;
  csvText = '';
  fileInfo.classList.remove('visible');
  fileName.textContent = '';
  fileMeta.textContent = '';
  extractBtn.disabled = true;
  outputWrap.hidden = true;
  csvOutput.value = '';
  fileInput.value = '';
  hideProgress();
  hideStatus();
  dropzone.focus();
}

/* ===== Events ===== */
dropzone.addEventListener('click', () => fileInput.click());
dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
});
fileInput.addEventListener('change', () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); fileInput.value = ''; });

['dragenter', 'dragover'].forEach((evt) =>
  dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); })
);
['dragleave', 'drop'].forEach((evt) =>
  dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('drag-over'); })
);
dropzone.addEventListener('drop', (e) => {
  if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
});
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', (e) => e.preventDefault());

extractBtn.addEventListener('click', extract);
clearBtn.addEventListener('click', clearAll);
copyBtn.addEventListener('click', copyCsv);
downloadBtn.addEventListener('click', downloadCsv);
