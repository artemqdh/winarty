/* ===== Image ↔ Base64 Converter — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Mode tabs ---------- */
  const tabEncode = $('tab-encode');
  const tabDecode = $('tab-decode');
  const panelEncode = $('panel-encode');
  const panelDecode = $('panel-decode');

  function setMode(decode) {
    tabEncode.classList.toggle('is-active', !decode);
    tabDecode.classList.toggle('is-active', decode);
    tabEncode.setAttribute('aria-selected', String(!decode));
    tabDecode.setAttribute('aria-selected', String(decode));
    panelEncode.hidden = decode;
    panelDecode.hidden = !decode;
  }

  tabEncode.addEventListener('click', () => setMode(false));
  tabDecode.addEventListener('click', () => setMode(true));

  /* ---------- Mode 1: Image → Base64 ---------- */
  const dropZone = $('drop-zone');
  const fileInput = $('file-input');

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') fileInput.click(); });
  fileInput.addEventListener('change', () => { if (fileInput.files.length) loadFile(fileInput.files[0]); fileInput.value = ''; });

  ['dragenter', 'dragover'].forEach((evt) =>
    dropZone.addEventListener(evt, (e) => { e.preventDefault(); dropZone.classList.add('dragover'); })
  );
  ['dragleave', 'drop'].forEach((evt) =>
    dropZone.addEventListener(evt, (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); })
  );
  dropZone.addEventListener('drop', (e) => {
    if (e.dataTransfer.files.length) loadFile(e.dataTransfer.files[0]);
  });

  function loadFile(file) {
    if (!file.type || !file.type.startsWith('image/')) {
      setStatus('That file is not an image — please choose a JPG, PNG, or WebP.', 'is-error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const img = new Image();
      img.onload = () => {
        $('encode-img').src = dataUrl;
        $('encode-preview').hidden = false;
        $('encode-meta').textContent =
          img.naturalWidth + ' × ' + img.naturalHeight + ' px · ' + file.type;

        $('base64-output').value = dataUrl;
        const kb = (dataUrl.length * 0.75 / 1024).toFixed(1);
        $('encode-size').textContent =
          '≈ ' + kb + ' KB image · ' + dataUrl.length.toLocaleString() + ' characters';

        $('copy-btn').disabled = false;
        $('clear-encode').disabled = false;
      };
      img.onerror = () => setStatus('Could not read that image file.', 'is-error');
      img.src = dataUrl;
    };
    reader.onerror = () => setStatus('Could not read that file.', 'is-error');
    reader.readAsDataURL(file);
  }

  $('copy-btn').addEventListener('click', async () => {
    const text = $('base64-output').value;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Base64 string copied to clipboard.', 'is-success');
    } catch (e) {
      const ta = $('base64-output');
      ta.select();
      document.execCommand('copy');
      setStatus('Base64 string copied to clipboard.', 'is-success');
    }
  });

  $('clear-encode').addEventListener('click', () => {
    $('encode-img').src = '';
    $('encode-preview').hidden = true;
    $('base64-output').value = '';
    $('encode-meta').textContent = '';
    $('encode-size').textContent = '';
    $('copy-btn').disabled = true;
    $('clear-encode').disabled = true;
    fileInput.value = '';
  });

  /* ---------- Mode 2: Base64 → Image ---------- */
  function renderImage() {
    const raw = $('base64-input').value.trim();

    if (!raw) {
      setStatus('Please paste a Base64 image string first.', 'is-error');
      return;
    }

    /* Accept full data URLs or raw base64 payloads */
    let dataUrl = raw;
    if (!/^data:image\//i.test(raw)) {
      /* Try to sniff a MIME type, default to png */
      const b64 = raw.replace(/^data:[^,]*,/, '');
      if (!/^[A-Za-z0-9+/=\r\n]+$/.test(b64) || b64.length < 16) {
        setStatus('Invalid Base64 image string.', 'is-error');
        $('decode-preview').hidden = true;
        return;
      }
      dataUrl = 'data:image/png;base64,' + b64;
    }

    const img = new Image();
    img.onload = () => {
      $('decode-img').src = dataUrl;
      $('decode-preview').hidden = false;
      $('decode-meta').textContent =
        img.naturalWidth + ' × ' + img.naturalHeight + ' px';
      $('download-btn').hidden = false;
      setStatus('Image rendered successfully.', 'is-success');
    };
    img.onerror = () => {
      $('decode-preview').hidden = true;
      setStatus('Invalid Base64 image string.', 'is-error');
    };
    img.src = dataUrl;
  }

  $('render-btn').addEventListener('click', renderImage);
  $('base64-input').addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') renderImage();
  });

  $('download-btn').addEventListener('click', () => {
    const src = $('decode-img').src;
    if (!src || src === window.location.href) return;
    const a = document.createElement('a');
    a.href = src;
    a.download = 'winarty-decoded-image.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });

  $('clear-decode').addEventListener('click', () => {
    $('base64-input').value = '';
    $('decode-img').src = '';
    $('decode-preview').hidden = true;
    $('decode-meta').textContent = '';
    $('download-btn').hidden = true;
    setStatus('', '');
  });
})();
