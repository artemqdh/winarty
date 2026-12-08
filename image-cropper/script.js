/* ===== Image Cropper — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const dropZone = $('drop-zone');
  const fileInput = $('file-input');
  const container = $('crop-container');
  const img = $('crop-image');
  const aspectSelect = $('aspect-ratio');
  const btnCrop = $('btn-crop');
  const btnClear = $('btn-clear');

  let cropper = null;

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function destroyCropper() {
    if (cropper) {
      cropper.destroy();
      cropper = null;
    }
  }

  function resetUI() {
    destroyCropper();
    img.src = '';
    container.style.display = 'none';
    aspectSelect.disabled = true;
    aspectSelect.value = 'NaN';
    btnCrop.disabled = true;
    btnClear.disabled = true;
  }

  function loadFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      setStatus('Please choose an image file (JPG, PNG, or WebP).', 'is-error');
      return;
    }

    resetUI();
    const reader = new FileReader();
    reader.onload = (e) => {
      img.src = e.target.result;
      img.onload = () => {
        container.style.display = 'block';
        aspectSelect.disabled = false;
        btnCrop.disabled = false;
        btnClear.disabled = false;
        setStatus('Drag to move, scroll to zoom, drag corners to resize the crop area.', 'is-success');

        if (typeof Cropper === 'undefined') {
          setStatus('Cropper library failed to load. Check your connection and try again.', 'is-error');
          return;
        }
        cropper = new Cropper(img, {
          viewMode: 1,
          dragMode: 'move',
          autoCropArea: 0.9,
          responsive: true
        });
      };
      img.onerror = () => setStatus('Could not read that image.', 'is-error');
    };
    reader.onerror = () => setStatus('Could not read that file.', 'is-error');
    reader.readAsDataURL(file);
  }

  /* ---------- Events ---------- */
  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', (e) => {
    loadFile(e.target.files[0]);
    e.target.value = '';
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); });
  });
  dropZone.addEventListener('drop', (e) => {
    loadFile(e.dataTransfer.files && e.dataTransfer.files[0]);
  });

  aspectSelect.addEventListener('change', () => {
    if (!cropper) return;
    const val = aspectSelect.value;
    cropper.setAspectRatio(val === 'NaN' ? NaN : parseFloat(val));
  });

  btnCrop.addEventListener('click', () => {
    if (!cropper) return;
    const canvas = cropper.getCroppedCanvas({ imageSmoothingEnabled: true, imageSmoothingQuality: 'high' });
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'winarty-cropped-image.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setStatus('Cropped image downloaded!', 'is-success');
  });

  btnClear.addEventListener('click', () => {
    resetUI();
    setStatus('');
  });
})();
