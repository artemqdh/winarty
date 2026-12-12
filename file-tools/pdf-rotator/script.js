/* ===== Winarty PDF Rotator & Watermarker — 100% client-side (pdf-lib) ===== */
'use strict';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const controls = document.getElementById('controls');
const rotLeft = document.getElementById('rot-left');
const rotRight = document.getElementById('rot-right');
const rot180 = document.getElementById('rot-180');
const rotIndicator = document.getElementById('rot-indicator');
const wmText = document.getElementById('wm-text');
const wmColor = document.getElementById('wm-color');
const wmOpacity = document.getElementById('wm-opacity');
const wmOpacityVal = document.getElementById('wm-opacity-val');
const processBtn = document.getElementById('process-btn');
const downloadBtn = document.getElementById('download-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const progressLabel = document.getElementById('progress-label');
const toolStatus = document.getElementById('convert-status');

let pdfFile = null;
let pdfFileName = 'document';
let pdfBytes = null;
let pageCount = 0;
let totalRotation = 0;      // cumulative user-requested rotation in degrees
let processedBytes = null;  // result of last Process run
let settingsDirty = true;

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
  progressLabel.textContent = 'Processing PDF...';
}

function showStatus(msg, isError) {
  toolStatus.textContent = msg || '';
  toolStatus.classList.add('visible');
  toolStatus.classList.toggle('error', !!isError);
}

function hideStatus() {
  toolStatus.classList.remove('visible', 'error');
  toolStatus.textContent = '';
}

function markDirty() {
  settingsDirty = true;
  processedBytes = null;
  downloadBtn.disabled = true;
}

/* ---------- Rotation controls ---------- */
function applyRotationDelta(delta) {
  totalRotation = ((totalRotation + delta) % 360 + 360) % 360;
  rotIndicator.textContent = `${totalRotation}°`;
  markDirty();
}

rotLeft.addEventListener('click', () => applyRotationDelta(-90));
rotRight.addEventListener('click', () => applyRotationDelta(90));
rot180.addEventListener('click', () => applyRotationDelta(180));

/* ---------- Watermark inputs ---------- */
wmOpacity.addEventListener('input', () => {
  wmOpacityVal.textContent = `${wmOpacity.value}%`;
  markDirty();
});
wmText.addEventListener('input', markDirty);
wmColor.addEventListener('input', markDirty);

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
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
  controls.hidden = false;
  markDirty();
  hideStatus();
}

/* ---------- Process ---------- */
async function processPdf() {
  if (!pdfFile || !pdfBytes) return;
  processBtn.disabled = true;
  hideStatus();

  try {
    setProgress(0.1, 'Loading PDF...');
    const pdfDoc = await PDFLib.PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const pages = pdfDoc.getPages();
    const wm = wmText.value.trim();
    const opacity = parseInt(wmOpacity.value, 10) / 100;
    const color = PDFLib.rgb(...Object.values(hexToRgb(wmColor.value)));

    setProgress(0.35, `Processing ${pages.length} page${pages.length === 1 ? '' : 's'}...`);

    let font = null;
    if (wm) {
      font = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    }

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];

      // Rotation: add user delta on top of the page's existing rotation
      if (totalRotation) {
        const current = page.getRotation().angle || 0;
        page.setRotation(PDFLib.degrees((current + totalRotation) % 360));
      }

      // Watermark: diagonal text across the page center
      if (wm && font) {
        const { width: w, height: h } = page.getSize();
        const size = Math.max(14, Math.min(w / 14, 90));
        const textW = font.widthOfTextAtSize(wm, size);
        const angle = Math.PI / 4; // 45°
        const cx = w / 2;
        const cy = h / 2;
        const x = cx - (textW / 2) * Math.cos(angle);
        const y = cy - (textW / 2) * Math.sin(angle) - size * 0.35;
        page.drawText(wm, {
          x,
          y,
          size,
          font,
          color,
          opacity,
          rotate: PDFLib.degrees(45),
        });
      }

      if (i % 10 === 9) setProgress(0.35 + (i / pages.length) * 0.55, `Processing page ${i + 1} of ${pages.length}...`);
    }

    setProgress(0.92, 'Saving PDF...');
    processedBytes = await pdfDoc.save();
    settingsDirty = false;
    downloadBtn.disabled = false;

    setProgress(1, 'Done!');
    const didRotate = totalRotation !== 0;
    const didMark = !!wm;
    const what = [didRotate ? `rotated ${totalRotation}°` : null, didMark ? 'watermarked' : null].filter(Boolean).join(' & ') || 'processed';
    showStatus(`${pages.length} page${pages.length === 1 ? '' : 's'} ${what} — click Download to save.`);
    toolStatus.classList.remove('error');
    toolStatus.classList.add('visible');
  } catch (err) {
    console.error(err);
    showStatus('Could not process this PDF. It may be encrypted or corrupted.', true);
  } finally {
    hideProgress();
    processBtn.disabled = false;
  }
}

/* ---------- Download ---------- */
function downloadProcessed() {
  if (!processedBytes || settingsDirty) return;
  const blob = new Blob([processedBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'winarty-rotated-watermarked.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  showStatus('Download started — winarty-rotated-watermarked.pdf');
  toolStatus.classList.remove('error');
  toolStatus.classList.add('visible');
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

processBtn.addEventListener('click', processPdf);
downloadBtn.addEventListener('click', downloadProcessed);
