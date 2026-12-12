/* ===== Winarty PDF to EPUB — 100% client-side (pdf.js + JSZip) ===== */
'use strict';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const warningNote = document.getElementById('warning-note');
const convertBtn = document.getElementById('convert-btn');
const downloadBtn = document.getElementById('download-btn');
const clearBtn = document.getElementById('clear-btn');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const progressLabel = document.getElementById('progress-label');
const convertSpinner = document.getElementById('convert-spinner');
const convertStatus = document.getElementById('convert-status');

let pdfFile = null;
let pdfFileName = 'document';
let epubBlob = null;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isPdf(file) {
  return file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name));
}

function setBusy(busy, label) {
  convertSpinner.hidden = !busy;
  convertBtn.disabled = busy || !pdfFile;
  if (label) progressLabel.textContent = label;
}

function setProgress(pct, label) {
  progressBar.classList.add('visible');
  progressFill.style.width = `${Math.round(pct * 100)}%`;
  if (label) progressLabel.textContent = label;
}

function hideProgress() {
  progressBar.classList.remove('visible');
  progressFill.style.width = '0%';
  progressLabel.textContent = '';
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

/* Extract a page's text as an array of paragraph strings */
async function extractPageParagraphs(page) {
  const textContent = await page.getTextContent();

  // The simplest way to extract text without crashing on missing transforms:
  const textString = textContent.items
    .map((item) => item.str || '') // If it doesn't have a string, use empty string
    .join(' ') // Join with a space
    .replace(/\s+/g, ' ') // Clean up extra spaces
    .trim();

  // Return as a single paragraph per page (plain text — buildEpub wraps/escapes it)
  return textString.length > 0 ? [textString] : [];
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function buildEpub(paragraphs) {
  const zip = new JSZip();
  const modified = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const uid = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

  // mimetype MUST be first and stored uncompressed
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  zip.file('META-INF/container.xml', `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`);

  zip.file('OEBPS/content.opf', `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="en">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/">
    <dc:identifier id="bookid">urn:uuid:${uid}</dc:identifier>
    <dc:title>Winarty PDF Conversion</dc:title>
    <dc:creator>Unknown</dc:creator>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">${modified}</meta>
  </metadata>
  <manifest>
    <item id="index" href="index.xhtml" media-type="application/xhtml+xml"/>
  </manifest>
  <spine>
    <itemref idref="index"/>
  </spine>
</package>`);

  const bodyParas = paragraphs
    .map((p) => `<p>${escapeXml(p)}</p>`)
    .join('\n');

  zip.file('OEBPS/index.xhtml', `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en">
<head>
  <title>Winarty PDF Conversion</title>
</head>
<body>
${bodyParas}
</body>
</html>`);

  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/epub+zip',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });
}

async function convert() {
  if (!pdfFile) return;
  setBusy(true, 'Loading PDF...');
  downloadBtn.disabled = true;
  epubBlob = null;
  hideStatus();

  try {
    const data = await pdfFile.arrayBuffer();
    setProgress(0.05, 'Loading PDF...');
    const pdfDoc = await pdfjsLib.getDocument({ data }).promise;
    const total = pdfDoc.numPages;

    const paragraphs = [];
    for (let i = 1; i <= total; i++) {
      setProgress(0.05 + (i / total) * 0.75, `Extracting page ${i} of ${total}...`);
      const page = await pdfDoc.getPage(i);
      const paras = await extractPageParagraphs(page);
      if (paras.length) paragraphs.push(`\u0000PAGE${i}\u0000` + paras.join('\n'));
      page.cleanup();
    }

    // Flatten page markers into a single paragraph stream, inserting a
    // "[Page N]" separator between pages of multi-page documents
    const flat = paragraphs.join('\n').split('\n').map((l) => l.trim()).filter(Boolean);
    const finalParas = [];
    let lastPage = 0;
    for (const line of flat) {
      const m = line.match(/^\u0000PAGE(\d+)\u0000(.*)$/);
      if (m) {
        const p = parseInt(m[1], 10);
        if (total > 1 && lastPage && p !== lastPage) finalParas.push(`[Page ${p}]`);
        lastPage = p;
        if (m[2]) finalParas.push(m[2]);
      } else {
        finalParas.push(line);
      }
    }

    if (!finalParas.length) {
      showStatus('No extractable text found — this PDF may be scanned images. Try an OCR tool instead.', true);
      return;
    }

    setProgress(0.85, 'Building EPUB...');
    epubBlob = await buildEpub(finalParas);

    setProgress(1, 'Done!');
    downloadBtn.disabled = false;
    showStatus(`Converted ${total} page${total === 1 ? '' : 's'} — EPUB ready to download.`);
    convertStatus.classList.remove('error');
    convertStatus.classList.add('visible');
  } catch (err) {
    console.error(err);
    showStatus('Could not process this PDF. It may be encrypted or corrupted.', true);
  } finally {
    hideProgress();
    convertSpinner.hidden = true;
    convertBtn.disabled = !pdfFile;
  }
}

function handleFile(file) {
  if (!file) return;
  if (!isPdf(file)) {
    showStatus('Please choose a PDF file.', true);
    return;
  }
  pdfFile = file;
  pdfFileName = file.name.replace(/\.pdf$/i, '') || 'document';
  fileName.textContent = file.name;
  fileMeta.textContent = `${formatBytes(file.size)} · ${file.lastModified ? new Date(file.lastModified).toLocaleDateString() : ''}`;
  fileInfo.classList.add('visible');
  warningNote.hidden = false;
  convertBtn.disabled = false;
  downloadBtn.disabled = true;
  epubBlob = null;
  hideStatus();
}

function downloadEpub() {
  if (!epubBlob) return;
  const url = URL.createObjectURL(epubBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${pdfFileName}.epub`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function clearAll() {
  pdfFile = null;
  epubBlob = null;
  fileInfo.classList.remove('visible');
  fileName.textContent = '';
  fileMeta.textContent = '';
  warningNote.hidden = true;
  convertBtn.disabled = true;
  downloadBtn.disabled = true;
  fileInput.value = '';
  hideProgress();
  hideStatus();
  convertSpinner.hidden = true;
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
downloadBtn.addEventListener('click', downloadEpub);
clearBtn.addEventListener('click', clearAll);
