/* ===== Winarty PDF to Markdown — 100% client-side (pdf.js) ===== */
'use strict';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const convertBtn = document.getElementById('convert-btn');
const clearBtn = document.getElementById('clear-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const progressLabel = document.getElementById('progress-label');
const convertStatus = document.getElementById('convert-status');
const outputWrap = document.getElementById('output-wrap');
const mdOutput = document.getElementById('md-output');
const copyBtn = document.getElementById('copy-btn');
const downloadBtn = document.getElementById('download-btn');

let pdfFile = null;
let pdfFileName = 'document';
let markdownText = '';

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
  progressLabel.textContent = 'Extracting text...';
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

/* Extract one page's text as Markdown-ish lines grouped by Y position */
async function extractPageMarkdown(page) {
  const textContent = await page.getTextContent();
  const items = textContent.items.filter((it) => it.str && it.str.trim().length);
  if (!items.length) return '';

  // Group items into visual lines by transform[5] (y coord)
  const lines = [];
  let cur = [];
  let lastY = null;
  let lastX = null;

  for (const item of items) {
    const y = item.transform[5];
    const x = item.transform[4];
    if (lastY !== null && Math.abs(y - lastY) > 2) {
      lines.push(cur);
      cur = [];
    }
    // insert space when there's a horizontal gap (column break)
    if (cur.length && lastX !== null && x - lastX > 8) cur.push({ str: ' ', x, y });
    cur.push(item);
    lastY = y;
    lastX = x + (item.width || 0);
  }
  if (cur.length) lines.push(cur);

  // Measure typical line height for paragraph detection
  const heights = [];
  for (const line of lines) {
    for (const it of line) heights.push(it.height || 0);
  }
  heights.sort((a, b) => a - b);
  const medianH = heights.length ? heights[Math.floor(heights.length / 2)] : 12;

  const out = [];
  let prevBottom = null;
  for (const line of lines) {
    const text = line.map((it) => it.str).join('').replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const top = Math.min(...line.map((it) => it.transform[5]));
    const bottom = Math.max(...line.map((it) => it.transform[5] - (it.height || medianH)));
    // paragraph break when vertical gap is clearly larger than a line
    if (prevBottom !== null && prevBottom - top > medianH * 1.6) out.push('');
    out.push(text);
    prevBottom = bottom;
  }
  return out.join('\n');
}

async function convert() {
  if (!pdfFile) return;
  convertBtn.disabled = true;
  outputWrap.hidden = true;
  hideStatus();

  try {
    const data = await pdfFile.arrayBuffer();
    setProgress(0.05, 'Loading PDF...');
    const pdfDoc = await pdfjsLib.getDocument({ data }).promise;
    const total = pdfDoc.numPages;

    const pageTexts = [];
    for (let i = 1; i <= total; i++) {
      setProgress(0.05 + (i / total) * 0.9, `Extracting page ${i} of ${total}...`);
      const page = await pdfDoc.getPage(i);
      const md = await extractPageMarkdown(page);
      if (md.trim()) pageTexts.push(md.trim());
      page.cleanup();
    }

    markdownText = pageTexts.join('\n\n---\n\n');
    if (!markdownText.trim()) {
      showStatus('No extractable text found — this PDF may be scanned images. Try OCR tools instead.', true);
      return;
    }

    mdOutput.value = markdownText;
    outputWrap.hidden = false;
    setProgress(1, 'Done!');
    showStatus(`Converted ${total} page${total === 1 ? '' : 's'} — ${markdownText.length.toLocaleString()} characters.`);
    convertStatus.classList.remove('error');
    convertStatus.classList.add('visible');
  } catch (err) {
    console.error(err);
    showStatus('Could not process this PDF. It may be encrypted or corrupted.', true);
  } finally {
    hideProgress();
    convertBtn.disabled = false;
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
  convertBtn.disabled = false;
  outputWrap.hidden = true;
  markdownText = '';
  mdOutput.value = '';
  hideStatus();
}

async function copyMarkdown() {
  if (!markdownText) return;
  try {
    await navigator.clipboard.writeText(markdownText);
    copyBtn.textContent = 'Copied!';
  } catch {
    mdOutput.select();
    document.execCommand('copy');
    copyBtn.textContent = 'Copied!';
  }
  setTimeout(() => { copyBtn.textContent = 'Copy Markdown'; }, 1500);
}

function downloadMd() {
  if (!markdownText) return;
  const blob = new Blob([markdownText], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${pdfFileName || 'document'}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function clearAll() {
  pdfFile = null;
  markdownText = '';
  fileInfo.classList.remove('visible');
  fileName.textContent = '';
  fileMeta.textContent = '';
  convertBtn.disabled = true;
  outputWrap.hidden = true;
  mdOutput.value = '';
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

convertBtn.addEventListener('click', convert);
clearBtn.addEventListener('click', clearAll);
copyBtn.addEventListener('click', copyMarkdown);
downloadBtn.addEventListener('click', downloadMd);
