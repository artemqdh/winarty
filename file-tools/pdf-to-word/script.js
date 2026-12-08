/* ===== Winarty PDF to Word — 100% client-side (pdf.js + docx) ===== */
'use strict';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const convertBtn = document.getElementById('convert-btn');
const layoutBtn = document.getElementById('layout-btn');
const clearBtn = document.getElementById('clear-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const convertStatus = document.getElementById('convert-status');
const ocrActions = document.getElementById('ocr-actions');
const ocrBtn = document.getElementById('ocr-btn');

let pdfDoc = null;
let pdfFileName = 'document';
let ocrRunning = false;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isPdf(file) {
  return file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name));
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

function hideOcrOffer() {
  ocrActions.style.display = 'none';
}

function offerOcr() {
  ocrActions.style.display = 'flex';
}

// Extract text lines from a pdf.js page, grouped by Y coordinate
async function extractPageLines(page) {
  const textContent = await page.getTextContent();
  const items = textContent.items.filter(it => it.str && it.str.trim());
  const lines = [];
  let currentLine = '';
  let lastY = null;

  for (const item of items) {
    const y = item.transform[5];
    if (lastY !== null && Math.abs(y - lastY) > 2) {
      lines.push(currentLine.trim());
      currentLine = item.str;
    } else {
      currentLine += (currentLine ? ' ' : '') + item.str;
    }
    lastY = y;
  }
  if (currentLine.trim()) lines.push(currentLine.trim());
  return lines;
}

async function handleFile(file) {
  if (!file) return;
  if (!isPdf(file)) {
    alert('Please choose a PDF file.');
    return;
  }

  pdfFileName = file.name.replace(/\.pdf$/i, '');
  fileName.textContent = file.name;
  fileMeta.textContent = `${formatBytes(file.size)} · PDF`;
  fileInfo.classList.add('visible');
  convertBtn.disabled = false;
  layoutBtn.disabled = false;
  hideStatus();
  hideOcrOffer();
  ocrRunning = false;

  // Pre-load the document so conversion is fast
  try {
    const data = await file.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({ data }).promise;
    showStatus(`Ready — ${pdfDoc.numPages} page${pdfDoc.numPages === 1 ? '' : 's'} detected. Use "Convert to Word" for editable text, or "OCR & Layout" to preserve images and formatting.`);
    setTimeout(hideStatus, 5000);
  } catch (err) {
    console.error('PDF load failed:', err);
    pdfDoc = null;
    convertBtn.disabled = true;
    layoutBtn.disabled = true;
    showStatus('Could not read this PDF — it may be corrupted or password-protected.', true);
  }
}

function buildAndDownloadDocx(lines, pageBreaks) {
  const children = [];
  lines.forEach((line, idx) => {
    children.push(new docx.Paragraph({
      children: [new docx.TextRun(line)],
    }));
    if (pageBreaks.has(idx)) {
      children.push(new docx.Paragraph({
        children: [new docx.PageBreak()],
      }));
    }
  });

  const wordDoc = new docx.Document({ sections: [{ children }] });
  return docx.Packer.toBlob(wordDoc).then(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pdfFileName}.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  });
}

async function convertToDocx() {
  if (!pdfDoc) {
    alert('Please upload a valid PDF first.');
    return;
  }

  convertBtn.disabled = true;
  layoutBtn.disabled = true;
  hideStatus();
  hideOcrOffer();

  try {
    const lines = [];
    const pageBreaks = new Set();

    for (let i = 1; i <= pdfDoc.numPages; i++) {
      setProgress((i / pdfDoc.numPages) * 90);
      const page = await pdfDoc.getPage(i);
      const pageLines = await extractPageLines(page);
      pageLines.forEach(line => lines.push(line));
      if (i < pdfDoc.numPages) pageBreaks.add(lines.length - 1);
    }

    const totalChars = lines.join('').replace(/\s/g, '').length;
    if (totalChars < 20) {
      showStatus('No readable text found in this PDF — it looks like a scanned document.', true);
      offerOcr();
      return;
    }

    setProgress(95);
    await buildAndDownloadDocx(lines, pageBreaks);
    setProgress(100);
    showStatus('DOCX downloaded successfully!');
  } catch (err) {
    console.error('Text extraction failed:', err);
    showStatus('Text extraction failed — this PDF may be a scanned image.', true);
    offerOcr();
  } finally {
    convertBtn.disabled = false;
    layoutBtn.disabled = false;
    setTimeout(hideProgress, 500);
  }
}

// ----- OCR fallback (Tesseract.js) -----
function renderPageToCanvas(page, scale) {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return page.render({ canvasContext: ctx, viewport }).promise.then(() => canvas);
}

async function runOCR() {
  if (!pdfDoc || ocrRunning) return;
  ocrRunning = true;
  hideOcrOffer();
  hideStatus();
  convertBtn.disabled = true;
  layoutBtn.disabled = true;

  convertStatus.innerHTML = '';
  const ocrStatus = document.createElement('div');
  ocrStatus.className = 'ocr-status';
  convertStatus.appendChild(ocrStatus);
  convertStatus.classList.add('visible');
  convertStatus.classList.remove('error');

  const spinner = document.createElement('span');
  spinner.className = 'ocr-spinner';
  ocrStatus.appendChild(spinner);

  const label = document.createElement('span');
  label.textContent = 'Performing OCR... This may take a moment.';
  ocrStatus.appendChild(label);

  try {
    const lines = [];
    const pageBreaks = new Set();

    for (let i = 1; i <= pdfDoc.numPages; i++) {
      label.textContent = `Performing OCR on page ${i} of ${pdfDoc.numPages}... This may take a moment.`;
      setProgress(((i - 1) / pdfDoc.numPages) * 95);

      const page = await pdfDoc.getPage(i);
      const canvas = await renderPageToCanvas(page, 2);
      const dataUrl = canvas.toDataURL('image/png');

      const result = await Tesseract.recognize(dataUrl, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(((i - 1) + m.progress) / pdfDoc.numPages * 95);
          }
        },
      });

      const pageLines = result.data.text.split('\n').map(l => l.trim()).filter(Boolean);
      pageLines.forEach(line => lines.push(line));
      if (i < pdfDoc.numPages && lines.length > 0) pageBreaks.add(lines.length - 1);
    }

    if (lines.length === 0) {
      convertStatus.innerHTML = '';
      showStatus('OCR finished but no text was detected. The scan quality may be too low.', true);
      return;
    }

    setProgress(97);
    await buildAndDownloadDocx(lines, pageBreaks);
    setProgress(100);

    convertStatus.innerHTML = '';
    showStatus('OCR complete — DOCX downloaded successfully!');
  } catch (err) {
    console.error('OCR failed:', err);
    convertStatus.innerHTML = '';
    showStatus('OCR failed. Please try a clearer scan or a text-based PDF.', true);
  } finally {
    ocrRunning = false;
    convertBtn.disabled = false;
    layoutBtn.disabled = false;
    setTimeout(hideProgress, 500);
  }
}

// ----- Layout-preserving conversion (page images in DOCX) -----
const CONTENT_WIDTH_PX = 602; // A4 width minus default margins at 96dpi

async function convertToDocxLayout() {
  if (!pdfDoc || ocrRunning) return;
  ocrRunning = true;
  hideOcrOffer();
  hideStatus();
  convertBtn.disabled = true;
  layoutBtn.disabled = true;

  convertStatus.innerHTML = '';
  const statusEl = document.createElement('div');
  statusEl.className = 'ocr-status';
  convertStatus.appendChild(statusEl);
  convertStatus.classList.add('visible');
  convertStatus.classList.remove('error');

  const spinner = document.createElement('span');
  spinner.className = 'ocr-spinner';
  statusEl.appendChild(spinner);

  const label = document.createElement('span');
  label.textContent = 'Rendering pages as high-resolution images for perfect layout preservation... This may take a moment.';
  statusEl.appendChild(label);

  try {
    const children = [];

    for (let i = 1; i <= pdfDoc.numPages; i++) {
      label.textContent = `Rendering page ${i} of ${pdfDoc.numPages} as a high-resolution image...`;
      setProgress(((i - 1) / pdfDoc.numPages) * 90);

      const page = await pdfDoc.getPage(i);
      const canvas = await renderPageToCanvas(page, 2);
      const dataUrl = canvas.toDataURL('image/png');
      const base64 = dataUrl.split(',')[1];

      const heightPx = Math.round(CONTENT_WIDTH_PX * (canvas.height / canvas.width));
      children.push(new docx.Paragraph({
        children: [new docx.ImageRun({
          data: base64,
          type: 'png',
          transformation: { width: CONTENT_WIDTH_PX, height: heightPx },
        })],
      }));

      if (i < pdfDoc.numPages) {
        children.push(new docx.Paragraph({
          children: [new docx.PageBreak()],
        }));
      }
    }

    setProgress(95);
    const wordDoc = new docx.Document({
      sections: [{
        properties: {
          page: {
            size: {
              width: docx.convertMillimetersToTwip(210),
              height: docx.convertMillimetersToTwip(297),
            },
          },
        },
        children,
      }],
    });
    const blob = await docx.Packer.toBlob(wordDoc);
    setProgress(100);

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pdfFileName}-layout.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);

    convertStatus.innerHTML = '';
    showStatus('Layout-preserving DOCX downloaded successfully!');
  } catch (err) {
    console.error('Layout conversion failed:', err);
    convertStatus.innerHTML = '';
    showStatus('Layout conversion failed. Please try the standard text conversion instead.', true);
  } finally {
    ocrRunning = false;
    convertBtn.disabled = false;
    layoutBtn.disabled = false;
    setTimeout(hideProgress, 500);
  }
}

function clearAll() {
  pdfDoc = null;
  pdfFileName = 'document';
  fileInput.value = '';
  fileInfo.classList.remove('visible');
  convertBtn.disabled = true;
  hideProgress();
  hideStatus();
  hideOcrOffer();
  layoutBtn.disabled = true;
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

convertBtn.addEventListener('click', convertToDocx);
ocrBtn.addEventListener('click', runOCR);
layoutBtn.addEventListener('click', convertToDocxLayout);
clearBtn.addEventListener('click', clearAll);
