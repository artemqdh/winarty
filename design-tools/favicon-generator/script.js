/* ===== Favicon Generator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const SIZES = [
    { name: 'favicon-16x16.png', size: 16 },
    { name: 'favicon-32x32.png', size: 32 },
    { name: 'favicon-48x48.png', size: 48 },
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'android-chrome-192x192.png', size: 192 },
    { name: 'android-chrome-512x512.png', size: 512 }
  ];

  let generated = []; /* { name, blob, dataUrl } */

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Image loading ---------- */
  function loadImage(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error('Please choose an image file (PNG, JPG, or SVG).'));
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image.')); };
      img.src = url;
    });
  }

  /* ---------- Resize via canvas ---------- */
  function resizeTo(img, size) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, size, size);
    return canvas;
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  }

  /* ---------- Generate ---------- */
  async function generate(file) {
    setStatus('Processing image…');
    $('preview-section').style.display = 'none';
    generated = [];

    const img = await loadImage(file);

    for (const { name, size } of SIZES) {
      const canvas = resizeTo(img, size);
      const blob = await canvasToBlob(canvas);
      const dataUrl = canvas.toDataURL('image/png');
      generated.push({ name, blob, dataUrl, size });
    }

    /* Render previews */
    const grid = $('preview-grid');
    grid.innerHTML = '';
    for (const item of generated) {
      const div = document.createElement('div');
      div.className = 'preview-item';
      const im = document.createElement('img');
      im.src = item.dataUrl;
      im.alt = item.name;
      im.width = item.size <= 48 ? item.size : 64;
      im.height = item.size <= 48 ? item.size : 64;
      const label = document.createElement('div');
      label.className = 'fname';
      label.textContent = item.name;
      div.appendChild(im);
      div.appendChild(label);
      grid.appendChild(div);
    }

    $('preview-section').style.display = 'block';
    setStatus('Done — ' + generated.length + ' icons generated.', 'is-success');
  }

  /* ---------- ZIP ---------- */
  const MANIFEST = JSON.stringify({
    name: 'Your App',
    short_name: 'App',
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }
    ],
    theme_color: '#ffffff',
    background_color: '#ffffff',
    display: 'standalone'
  }, null, 2);

  const HTML_SNIPPET = [
    '<!-- Favicon & App Icons — paste inside <head> -->',
    '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
    '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
    '<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/site.webmanifest">',
    '<meta name="theme-color" content="#ffffff">',
    '<meta name="apple-mobile-web-app-title" content="Your App">',
    '<meta name="application-name" content="Your App">'
  ].join('\n');

  $('btn-download').addEventListener('click', async () => {
    if (!generated.length) return;
    if (typeof JSZip === 'undefined') {
      setStatus('ZIP library failed to load. Check your connection and try again.', 'is-error');
      return;
    }
    setStatus('Building ZIP…');
    const zip = new JSZip();
    for (const item of generated) {
      zip.file(item.name, item.blob);
    }
    zip.file('site.webmanifest', MANIFEST);
    zip.file('HTML-snippet.txt', HTML_SNIPPET);

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'winarty-favicons.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatus('ZIP downloaded!', 'is-success');
  });

  /* ---------- Upload handling ---------- */
  const dropZone = $('drop-zone');
  const fileInput = $('file-input');

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', (e) => {
    if (e.target.files[0]) generate(e.target.files[0]).catch((err) => setStatus(err.message, 'is-error'));
    e.target.value = '';
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); });
  });
  dropZone.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) generate(file).catch((err) => setStatus(err.message, 'is-error'));
  });
})();
