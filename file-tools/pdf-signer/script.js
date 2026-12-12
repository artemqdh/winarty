/* ===== Winarty PDF Signer — 100% client-side (pdf-lib + signature_pad) ===== */
'use strict';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const signSection = document.getElementById('sign-section');
const tabDraw = document.getElementById('tab-draw');
const tabType = document.getElementById('tab-type');
const drawPane = document.getElementById('draw-pane');
const typePane = document.getElementById('type-pane');
const sigCanvas = document.getElementById('sig-canvas');
const sigHint = document.querySelector('.sig-hint');
const nameInput = document.getElementById('name-input');
const fontSelect = document.getElementById('font-select');
const typePreview = document.getElementById('type-preview');
const clearSigBtn = document.getElementById('clear-sig-btn');
const pageSelect = document.getElementById('page-select');
const signBtn = document.getElementById('sign-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const progressLabel = document.getElementById('progress-label');
const signStatus = document.getElementById('convert-status');

let pdfFile = null;
let pdfFileName = 'document';
let pdfBytes = null;
let pageCount = 0;
let pad = null;
let activeMode = 'draw'; // 'draw' | 'type'

const SIG_W = 640;
const SIG_H = 200;
const INK_COLOR = '#1e293b';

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
  progressLabel.textContent = 'Signing PDF...';
}

function showStatus(msg, isError) {
  signStatus.textContent = msg || '';
  signStatus.classList.add('visible');
  signStatus.classList.toggle('error', !!isError);
}

function hideStatus() {
  signStatus.classList.remove('visible', 'error');
  signStatus.textContent = '';
}

/* ---------- Signature pad ---------- */
function initPad() {
  if (pad) return;
  pad = new SignaturePad(sigCanvas, {
    backgroundColor: 'rgba(0,0,0,0)',
    penColor: INK_COLOR,
    minWidth: 0.8,
    maxWidth: 2.6,
    velocityFilterWeight: 0.6,
  });
}

/* ---------- Typed signature ---------- */
function selectedFontStack() {
  return fontSelect.value || "'Great Vibes', cursive";
}

function fontSpecForCanvas() {
  // canvas font shorthand: style weight size family
  return `400 96px ${selectedFontStack()}`;
}

function updateTypePreview() {
  const name = nameInput.value.trim();
  if (!name) {
    typePreview.textContent = '';
    typePreview.classList.remove('has-text');
    return;
  }
  typePreview.textContent = name;
  typePreview.style.fontFamily = selectedFontStack();
  typePreview.classList.add('has-text');
}

/* Render typed name to an offscreen transparent canvas → PNG data URL */
async function typedSignatureDataUrl() {
  const name = nameInput.value.trim();
  if (!name) return null;
  const fontStack = selectedFontStack();
  try {
    await document.fonts.load(`96px ${fontStack.split(',')[0].trim()}`);
  } catch (e) { /* fall back to system cursive */ }
  await document.fonts.ready;

  const c = document.createElement('canvas');
  c.width = SIG_W;
  c.height = SIG_H;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, SIG_W, SIG_H);
  ctx.fillStyle = INK_COLOR;
  ctx.font = `400 110px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // shrink font if the name is too wide
  const maxW = SIG_W - 40;
  let fontPx = 110;
  while (ctx.measureText(name).width > maxW && fontPx > 40) {
    fontPx -= 6;
    ctx.font = `400 ${fontPx}px ${fontStack}`;
  }
  ctx.fillText(name, SIG_W / 2, SIG_H / 2 + fontPx * 0.06);
  return c.toDataURL('image/png');
}

async function currentSignatureDataUrl() {
  if (activeMode === 'type') {
    return typedSignatureDataUrl();
  }
  initPad();
  if (!pad || pad.isEmpty()) return null;
  return pad.toDataURL('image/png');
}

/* ---------- Mode tabs ---------- */
function setMode(mode) {
  activeMode = mode;
  const isDraw = mode === 'draw';
  tabDraw.classList.toggle('active', isDraw);
  tabType.classList.toggle('active', !isDraw);
  tabDraw.setAttribute('aria-selected', String(isDraw));
  tabType.setAttribute('aria-selected', String(!isDraw));
  drawPane.hidden = !isDraw;
  typePane.hidden = isDraw;
  hideStatus();
}

/* ---------- File handling ---------- */
async function handleFile(file) {
  if (!file) return;
  if (!isPdf(file)) {
    showStatus('Please choose a PDF file.', true);
    return;
  }
  try {
    pdfBytes = await file.arrayBuffer();
    const probe = await PDFLib.PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    pageCount = probe.getPageCount();
  } catch (err) {
    console.error(err);
    showStatus('Could not read this PDF. It may be encrypted or corrupted.', true);
    return;
  }

  pdfFile = file;
  pdfFileName = file.name.replace(/\.pdf$/i, '');
  fileName.textContent = file.name;
  fileMeta.textContent = `${formatBytes(file.size)} · ${pageCount} page${pageCount === 1 ? '' : 's'}`;
  fileInfo.classList.add('visible');

  // populate page selector
  pageSelect.innerHTML = '';
  for (let i = 1; i <= pageCount; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `Page ${i} of ${pageCount}`;
    pageSelect.appendChild(opt);
  }
  pageSelect.value = '1';

  signSection.hidden = false;
  initPad();
  signBtn.disabled = false;
  hideStatus();
}

/* ---------- Sign & download ---------- */
async function signPdf() {
  if (!pdfFile || !pdfBytes) return;

  setProgress(0.1, 'Preparing signature...');
  const sigDataUrl = await currentSignatureDataUrl();
  if (!sigDataUrl) {
    showStatus(activeMode === 'type'
      ? 'Please type your name first.'
      : 'Please draw your signature first.', true);
    return;
  }

  signBtn.disabled = true;
  hideStatus();

  try {
    setProgress(0.3, 'Loading PDF...');
    const pdfDoc = await PDFLib.PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const pageIndex = Math.min(Math.max(parseInt(pageSelect.value, 10) || 1, 1), pdfDoc.getPageCount()) - 1;
    const page = pdfDoc.getPage(pageIndex);
    const { width: pageW, height: pageH } = page.getSize();

    setProgress(0.6, 'Embedding signature...');
    const pngImage = await pdfDoc.embedPng(sigDataUrl);

    // Scale signature to ~35% of page width, keep aspect ratio, bottom-right margin
    const margin = 36;
    const maxW = pageW * 0.38;
    const maxH = pageH * 0.14;
    const scale = Math.min(maxW / pngImage.width, maxH / pngImage.height, 1);
    const drawW = pngImage.width * scale;
    const drawH = pngImage.height * scale;
    const x = pageW - drawW - margin;
    const y = margin;

    page.drawImage(pngImage, { x, y, width: drawW, height: drawH });

    setProgress(0.85, 'Saving PDF...');
    const outBytes = await pdfDoc.save();
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pdfFileName}-signed.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);

    setProgress(1, 'Done!');
    showStatus(`Signed page ${pageIndex + 1} of ${pdfDoc.getPageCount()} — ${pdfFileName}-signed.pdf downloaded.`);
    signStatus.classList.remove('error');
    signStatus.classList.add('visible');
  } catch (err) {
    console.error(err);
    showStatus('Could not sign this PDF. It may be encrypted or corrupted.', true);
  } finally {
    hideProgress();
    signBtn.disabled = false;
  }
}

function clearSignature() {
  if (pad) pad.clear();
  nameInput.value = '';
  updateTypePreview();
  hideStatus();
}

/* ---------- Events ---------- */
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

tabDraw.addEventListener('click', () => setMode('draw'));
tabType.addEventListener('click', () => setMode('type'));
nameInput.addEventListener('input', updateTypePreview);
fontSelect.addEventListener('change', updateTypePreview);
clearSigBtn.addEventListener('click', clearSignature);
signBtn.addEventListener('click', signPdf);
