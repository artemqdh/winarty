/* ===== Winarty image converter � 100% client-side ===== */
(function () {
  'use strict';

  const ACCEPT = ['image/jpeg','image/jpg'];
  const ACCEPT_EXT = /\.jpe?g$/i;
  const OUT_TYPE = 'image/png';
  const OUT_EXT = 'png';
  const OUT_QUALITY = undefined;
  const MAX_BYTES = 25 * 1024 * 1024;

  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const previewWrap = document.getElementById('preview-wrap');
  const previewImg = document.getElementById('preview-img');
  const previewName = document.getElementById('preview-name');
  const previewDims = document.getElementById('preview-dims');
  const convertBtn = document.getElementById('convert-btn');
  const clearBtn = document.getElementById('clear-btn');
  const status = document.getElementById('tool-status');

  let imageUrl = null;
  let imageEl = null;
  let fileName = 'image';

  function setStatus(msg, isError) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isError ? ' is-error' : ' is-success');
  }

  function isAccepted(file) {
    return ACCEPT.includes(file.type) || ACCEPT_EXT.test(file.name);
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ url, img });
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }

  async function handleFile(file) {
    if (!file) return;
    if (!isAccepted(file)) { setStatus('Unsupported file type.', true); return; }
    if (file.size > MAX_BYTES) { setStatus('Image is too large (max 25 MB).', true); return; }
    try {
      const { url, img } = await loadImage(file);
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      imageUrl = url; imageEl = img;
      fileName = file.name.replace(/.[^.]+$/, '');
      previewImg.src = url;
      previewName.textContent = file.name;
      previewDims.textContent = img.naturalWidth + ' ? ' + img.naturalHeight + ' px � ' + (file.size / 1024 / 1024).toFixed(2) + ' MB';
      previewWrap.hidden = false;
      convertBtn.disabled = false;
      setStatus('Image loaded � click Convert.');
    } catch { setStatus('Could not read that image.', true); }
  }

  function convert() {
    if (!imageEl) return;
    convertBtn.disabled = true;
    convertBtn.textContent = 'Converting...';
    setStatus('Converting...');
    status.classList.remove('is-success');

    try {
      const canvas = document.createElement('canvas');
      canvas.width = imageEl.naturalWidth;
      canvas.height = imageEl.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (OUT_TYPE === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(imageEl, 0, 0);
      canvas.toBlob((blob) => {
        if (!blob) {
          setStatus('Conversion failed.', true);
          convertBtn.disabled = false;
          convertBtn.textContent = 'Convert';
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'winarty-' + fileName + '.' + OUT_EXT;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        setStatus('Done! Saved as winarty-' + fileName + '.' + OUT_EXT + ' (' + (blob.size / 1024 / 1024).toFixed(2) + ' MB).');
        convertBtn.disabled = false;
        convertBtn.textContent = 'Convert';
      }, OUT_TYPE, OUT_QUALITY);
    } catch (e) {
      setStatus('Conversion failed.', true);
      convertBtn.disabled = false;
      convertBtn.textContent = 'Convert';
    }
  }

  function clearAll() {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = null; imageEl = null;
    previewWrap.hidden = true;
    previewImg.src = '';
    convertBtn.disabled = true;
    convertBtn.textContent = 'Convert';
    setStatus('');
    fileInput.value = '';
    dropzone.focus();
  }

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
  dropzone.addEventListener('drop', (e) => { if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => e.preventDefault());

  convertBtn.addEventListener('click', convert);
  clearBtn.addEventListener('click', clearAll);
})();
