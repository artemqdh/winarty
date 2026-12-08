/* ===== Winarty PDF to Image — 100% client-side (pdf.js) ===== */
'use strict';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://unpkg.com/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const clearBtn = document.getElementById('clear-btn');
const pageControls = document.getElementById('page-controls');
const formatSelect = document.getElementById('format-select');
const zipBtn = document.getElementById('zip-btn');
const loadStatus = document.getElementById('load-status');
const pageGrid = document.getElementById('page-grid');

const MAX_PREVIEW_PAGES = 50;
const PREVIEW_WIDTH = 440;   // px — retina-sharp thumbnails
const EXPORT_SCALE = 3;      // 3× resolution for downloads
const JPEG_QUALITY = 0.92;

let pdfDoc = null;
let pdfFileName = 'document';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function isPdf(file) {
  return file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name));
}

function setStatus(msg) {
  loadStatus.textContent = msg || '';
  loadStatus.classList.toggle('visible', !!msg);
}

function renderPageToCanvas(page, scale) {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  // White background so transparent PDFs don't render black
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return page.render({ canvasContext: ctx, viewport }).promise.then(() => canvas);
}

async function loadPDF(file) {
  resetAll();
  if (!isPdf(file)) {
    alert('Please choose a PDF file.');
    return;
  }

  pdfFileName = file.name.replace(/\.pdf$/i, '');
  fileName.textContent = file.name;
  fileMeta.textContent = `${formatBytes(file.size)} · PDF`;
  fileInfo.classList.add('visible');

  setStatus('Loading PDF…');
  try {
    const data = await file.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({ data }).promise;

    const total = pdfDoc.numPages;
    const previewCount = Math.min(total, MAX_PREVIEW_PAGES);
    setStatus(`Rendering ${previewCount} of ${total} page${total === 1 ? '' : 's'}…`);

    pageControls.style.display = 'flex';
    zipBtn.disabled = false;

    for (let i = 1; i <= previewCount; i++) {
      const page = await pdfDoc.getPage(i);
      const base = page.getViewport({ scale: 1 });
      const scale = PREVIEW_WIDTH / base.width;
      const canvas = await renderPageToCanvas(page, scale);

      const card = document.createElement('div');
      card.className = 'page-card';
      card.innerHTML = `
        <img class="page-thumb" alt="Page ${i} preview" />
        <div class="page-label">Page ${i} of ${total}</div>
        <button class="btn btn-primary" type="button">Download</button>
      `;
      card.querySelector('.page-thumb').src = canvas.toDataURL('image/jpeg', 0.85);
      card.querySelector('button').addEventListener('click', () => downloadPage(i));
      pageGrid.appendChild(card);
    }

    setStatus(total > MAX_PREVIEW_PAGES
      ? `Showing previews for the first ${MAX_PREVIEW_PAGES} of ${total} pages. Download any page individually below.`
      : '');
    // Keep status visible briefly then clear if short message
    if (total <= MAX_PREVIEW_PAGES) setTimeout(() => setStatus(''), 600);
  } catch (err) {
    console.error('PDF load failed:', err);
    setStatus('Could not read this PDF — it may be corrupted or password-protected.');
    resetAll();
  }
}

async function downloadPage(pageNum) {
  if (!pdfDoc) return;
  const format = formatSelect.value; // 'jpeg' | 'png'
  const cards = pageGrid.querySelectorAll('.page-card');
  const card = cards[pageNum - 1];
  const button = card ? card.querySelector('button') : null;
  const originalText = button ? button.textContent : '';
  if (button) { button.disabled = true; button.textContent = 'Rendering…'; }

  try {
    const page = await pdfDoc.getPage(pageNum);
    const canvas = await renderPageToCanvas(page, EXPORT_SCALE);
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const blob = await new Promise(resolve => canvas.toBlob(resolve, mime, JPEG_QUALITY));
    const ext = format === 'png' ? 'png' : 'jpg';

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pdfFileName}-page-${pageNum}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } catch (err) {
    console.error('Page export failed:', err);
    alert(`Could not export page ${pageNum}.`);
  } finally {
    if (button) { button.disabled = false; button.textContent = originalText; }
  }
}

async function zipAllPages() {
  if (!pdfDoc) return;
  const total = pdfDoc.numPages;
  const format = formatSelect.value;
  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const ext = format === 'png' ? 'png' : 'jpg';

  zipBtn.disabled = true;
  const originalText = zipBtn.textContent;
  try {
    const zip = new JSZip();
    const folder = zip.folder(`${pdfFileName}-images`);

    for (let i = 1; i <= total; i++) {
      zipBtn.textContent = `Zipping page ${i}/${total}…`;
      const page = await pdfDoc.getPage(i);
      const canvas = await renderPageToCanvas(page, EXPORT_SCALE);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, mime, JPEG_QUALITY));
      folder.file(`${pdfFileName}-page-${String(i).padStart(3, '0')}.${ext}`, blob);
      setStatus(`Rendering page ${i} of ${total}…`);
    }

    zipBtn.textContent = 'Creating ZIP…';
    const zipBlob = await zip.generateAsync({ type: 'blob' });

    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'winarty-pdf-images.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (err) {
    console.error('ZIP export failed:', err);
    alert('Could not create the ZIP file. Try downloading pages individually.');
  } finally {
    zipBtn.disabled = false;
    zipBtn.textContent = originalText;
    setStatus('');
  }
}

function resetAll() {
  pdfDoc = null;
  pdfFileName = 'document';
  fileInput.value = '';
  fileInfo.classList.remove('visible');
  pageControls.style.display = 'none';
  pageGrid.innerHTML = '';
  zipBtn.disabled = true;
  setStatus('');
}

// ----- Events -----
dropzone.addEventListener('click', () => fileInput.click());
dropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
});
fileInput.addEventListener('change', (e) => {
  loadPDF(e.target.files[0]);
});

['dragenter', 'dragover'].forEach(evt =>
  dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); })
);
['dragleave', 'drop'].forEach(evt =>
  dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('drag-over'); })
);
dropzone.addEventListener('drop', (e) => {
  loadPDF(e.dataTransfer.files[0]);
});

clearBtn.addEventListener('click', resetAll);
zipBtn.addEventListener('click', zipAllPages);
