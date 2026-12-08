/* ===== Photos to PDF Converter — 100% client-side via pdf-lib ===== */
(function () {
  'use strict';

  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const status = document.getElementById('tool-status');
  const thumbGrid = document.getElementById('thumb-grid');
  const actions = document.getElementById('tool-actions');
  const convertBtn = document.getElementById('convert-btn');
  const clearBtn = document.getElementById('clear-btn');

  const MAX_FILES = 50;
  const MAX_BYTES = 25 * 1024 * 1024;

  /** @type {{id:number, file:File, url:string, width:number, height:number}[]} */
  let images = [];
  let nextId = 1;

  const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

  function setStatus(msg, isError) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isError ? ' is-error' : '');
  }

  function isAccepted(file) {
    if (ACCEPTED.includes(file.type)) return true;
    return /\.(jpe?g|png|webp)$/i.test(file.name);
  }

  function loadImageMeta(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ url, width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
      img.src = url;
    });
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList).filter(isAccepted);
    const rejected = Array.from(fileList).length - files.length;

    if (!files.length) {
      setStatus(rejected ? 'Only JPG, PNG, and WebP images are supported.' : '', true);
      return;
    }
    if (images.length + files.length > MAX_FILES) {
      setStatus(`Maximum ${MAX_FILES} images per PDF.`, true);
      return;
    }

    setStatus('Loading images...');
    let added = 0;
    for (const file of files) {
      if (file.size > MAX_BYTES) {
        setStatus(`"${file.name}" is too large (max 25 MB).`, true);
        continue;
      }
      try {
        const meta = await loadImageMeta(file);
        images.push({ id: nextId++, file, url: meta.url, width: meta.width, height: meta.height });
        added++;
      } catch {
        setStatus(`Could not read "${file.name}".`, true);
      }
    }

    if (added) {
      setStatus(`${images.length} image${images.length === 1 ? '' : 's'} ready — click Convert to PDF.`);
      status.classList.add('is-success');
      renderThumbs();
    } else {
      setStatus('');
    }
  }

  function renderThumbs() {
    thumbGrid.innerHTML = '';
    thumbGrid.hidden = !images.length;
    actions.hidden = !images.length;

    images.forEach((img, index) => {
      const item = document.createElement('div');
      item.className = 'thumb-item';

      const thumb = document.createElement('img');
      thumb.src = img.url;
      thumb.alt = img.file.name;
      thumb.loading = 'lazy';

      const badge = document.createElement('span');
      badge.className = 'thumb-index';
      badge.textContent = index + 1;

      const name = document.createElement('span');
      name.className = 'thumb-name';
      name.textContent = img.file.name;
      name.title = img.file.name;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'thumb-remove';
      remove.setAttribute('aria-label', `Remove ${img.file.name}`);
      remove.textContent = '×';
      remove.addEventListener('click', () => removeImage(img.id));

      item.append(thumb, badge, name, remove);
      thumbGrid.appendChild(item);
    });
  }

  function removeImage(id) {
    const idx = images.findIndex((i) => i.id === id);
    if (idx === -1) return;
    URL.revokeObjectURL(images[idx].url);
    images.splice(idx, 1);
    renderThumbs();
    if (images.length) {
      setStatus(`${images.length} image${images.length === 1 ? '' : 's'} ready — click Convert to PDF.`);
      status.classList.add('is-success');
    } else {
      setStatus('');
    }
  }

  const A4_W = 595.28;
  const A4_H = 841.89;

  function fileToBytes(file) {
    return file.arrayBuffer().then((buf) => new Uint8Array(buf));
  }

  /** Embed the original file bytes directly — no canvas, no recompression. */
  async function imageToPdfImage(pdfDoc, img) {
    const type = img.file.type || '';
    const name = img.file.name.toLowerCase();

    if (type === 'image/png' || name.endsWith('.png')) {
      return pdfDoc.embedPng(await fileToBytes(img.file));
    }
    if (type === 'image/jpeg' || name.endsWith('.jpg') || name.endsWith('.jpeg')) {
      return pdfDoc.embedJpg(await fileToBytes(img.file));
    }
    // WebP and other formats pdf-lib can't embed: lossless PNG via canvas (no JPEG recompression)
    const image = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('decode'));
      el.src = img.url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d').drawImage(image, 0, 0);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('encode');
    return pdfDoc.embedPng(new Uint8Array(await blob.arrayBuffer()));
  }

  async function convert() {
    if (!images.length) {
      setStatus('Add at least one image first.', true);
      return;
    }

    convertBtn.disabled = true;
    convertBtn.textContent = 'Converting...';
    setStatus(`Building PDF from ${images.length} image${images.length === 1 ? '' : 's'}...`);

    try {
      const pdfDoc = await PDFLib.PDFDocument.create();

      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        setStatus(`Processing image ${i + 1} of ${images.length}...`);

        const pdfImage = await imageToPdfImage(pdfDoc, img);
        if (!pdfImage) throw new Error('embed failed');

        const page = pdfDoc.addPage([A4_W, A4_H]);
        const dims = pdfImage.scale(1);
        const scale = Math.min(A4_W / dims.width, A4_H / dims.height);
        const scaledWidth = dims.width * scale;
        const scaledHeight = dims.height * scale;
        const x = (A4_W - scaledWidth) / 2;
        const y = (A4_H - scaledHeight) / 2;

        page.drawImage(pdfImage, { x, y, width: scaledWidth, height: scaledHeight });
      }

      const bytes = await pdfDoc.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'winarty-photos.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);

      setStatus(`Done! ${images.length} page${images.length === 1 ? '' : 's'} saved as winarty-photos.pdf`);
      status.classList.add('is-success');
    } catch (err) {
      console.error(err);
      setStatus('Conversion failed. Please try different images.', true);
    } finally {
      convertBtn.disabled = false;
      convertBtn.textContent = 'Convert to PDF';
    }
  }

  function clearAll() {
    images.forEach((i) => URL.revokeObjectURL(i.url));
    images = [];
    renderThumbs();
    setStatus('');
    fileInput.value = '';
    dropzone.focus();
  }

  /* ===== Events ===== */
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', () => { addFiles(fileInput.files); fileInput.value = ''; });

  ['dragenter', 'dragover'].forEach((evt) =>
    dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('is-drag'); })
  );
  ['dragleave', 'drop'].forEach((evt) =>
    dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('is-drag'); })
  );
  dropzone.addEventListener('drop', (e) => { if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });

  // Prevent browser from opening dropped files anywhere on the page
  ['dragover', 'drop'].forEach((evt) =>
    document.addEventListener(evt, (e) => e.preventDefault())
  );

  convertBtn.addEventListener('click', convert);
  clearBtn.addEventListener('click', clearAll);
})();
