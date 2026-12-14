/* ===== Video Compressor & Trimmer — FFmpeg.wasm, 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const dropZone = $('drop-zone');
  const fileInput = $('file-input');
  const errorBanner = $('error-banner');
  const previewSection = $('preview-section');
  const videoPreview = $('video-preview');
  const videoName = $('video-name');
  const videoInfo = $('video-info');
  const settingsSection = $('settings-section');
  const trimStart = $('trim-start');
  const trimEnd = $('trim-end');
  const trimStartNum = $('trim-start-num');
  const trimEndNum = $('trim-end-num');
  const trimReadout = $('trim-readout');
  const trimRangeFill = $('trim-range-fill');
  const presetSelect = $('preset-select');
  const resSelect = $('res-select');
  const progressWrap = $('progress-wrap');
  const progressFill = $('progress-fill');
  const progressText = $('progress-text');
  const processBtn = $('process-btn');
  const downloadBtn = $('download-btn');
  const clearBtn = $('clear-btn');
  const fileWarning = $('file-warning');

  /* file:// cannot spawn Web Workers — warn early instead of failing obscurely */
  if (window.location.protocol === 'file:' && fileWarning) {
    fileWarning.classList.add('is-visible');
    fileWarning.hidden = false;
  }

  const FF_BASE = 'https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/umd';
  const CORE_ESM_URL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.js';
  const CORE_ESM_WASM = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.wasm';

  const RES_WIDTHS = { '1080': 1920, '720': 1280, '480': 854 };
  const CRF = { balanced: '28', small: '32' };

  let videoFile = null;
  let videoUrl = null;
  let duration = 0;
  let ffmpeg = null;
  let ffmpegLoading = null;
  let outputBlobUrl = null;
  let outputExt = 'mp4';
  let processing = false;

  /* ---------- Helpers ---------- */

  function showError(message) {
    errorBanner.innerHTML = '';
    const title = document.createElement('span');
    title.className = 'error-title';
    title.textContent = 'Error';
    const detail = document.createElement('span');
    detail.textContent = message;
    errorBanner.appendChild(title);
    errorBanner.appendChild(detail);
    errorBanner.classList.add('is-visible');
  }

  function hideError() {
    errorBanner.classList.remove('is-visible');
    errorBanner.innerHTML = '';
  }

  function fmtBytes(bytes) {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec * 10) / 10);
    const m = Math.floor(sec / 60);
    const s = sec - m * 60;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
  }

  function clampTrim() {
    let s = parseFloat(trimStartNum.value);
    let e = parseFloat(trimEndNum.value);
    if (isNaN(s) || s < 0) s = 0;
    if (isNaN(e) || e <= 0 || e > duration) e = duration;
    if (s >= e) s = Math.max(0, e - 0.1);
    return { start: s, end: e };
  }

  function syncTrimUI() {
    const t = clampTrim();
    trimStart.value = t.start;
    trimEnd.value = t.end;
    trimStartNum.value = t.start;
    trimEndNum.value = t.end;
    if (duration > 0) {
      trimRangeFill.style.left = (t.start / duration * 100) + '%';
      trimRangeFill.style.width = ((t.end - t.start) / duration * 100) + '%';
    }
    const isFull = t.start <= 0.05 && t.end >= duration - 0.05;
    trimReadout.textContent = isFull ? '0s — full length (' + fmtTime(duration) + ')' :
      fmtTime(t.start) + ' — ' + fmtTime(t.end) + ' (' + fmtTime(t.end - t.start) + ' selected)';
  }

  /* ---------- FFmpeg (lazy) ---------- */

  function getFFmpeg() {
    if (ffmpeg) return Promise.resolve(ffmpeg);
    if (ffmpegLoading) return ffmpegLoading;
    ffmpegLoading = (async function () {
      if (typeof FFmpegWASM === 'undefined' || !FFmpegWASM.FFmpeg) {
        throw new Error('Video engine library failed to load. Check your connection and reload.');
      }
      const inst = new FFmpegWASM.FFmpeg();
      inst.on('progress', function (ev) {
        const r = ev && (ev.progress !== undefined ? ev.progress : ev.ratio);
        if (typeof r === 'number') {
          const pct = r <= 1 ? r * 100 : r;
          progressFill.style.width = Math.min(100, Math.max(5, pct)) + '%';
          progressText.textContent = 'Encoding… ' + Math.round(pct) + '%';
        }
      });
      // The wrapper spawns its worker cross-origin from the CDN, which browsers
      // block. Fetch the worker chunk and core wasm, then hand FFmpeg blob:
      // URLs so everything resolves same-origin. coreURL stays an https ESM URL
      // because module workers cannot importScripts() — the worker falls back
      // to a dynamic import() of the ESM core build.
      const [workerText, wasmBuf] = await Promise.all([
        fetch(FF_BASE + '/814.ffmpeg.js').then(function (r) { return r.text(); }),
        fetch(CORE_ESM_WASM).then(function (r) { return r.arrayBuffer(); })
      ]);
      await inst.load({
        classWorkerURL: URL.createObjectURL(new Blob([workerText], { type: 'text/javascript' })),
        coreURL: CORE_ESM_URL,
        wasmURL: URL.createObjectURL(new Blob([wasmBuf], { type: 'application/wasm' }))
      });
      ffmpeg = inst;
      return inst;
    })();
    return ffmpegLoading;
  }

  /* ---------- File handling ---------- */

  function isVideoFile(f) {
    return /^video\//i.test(f.type) || /\.(mp4|webm|mov|m4v)$/i.test(f.name);
  }

  function handleVideoFile(file) {
    if (!file) return;
    if (!isVideoFile(file)) {
      showError('Please choose an MP4, WebM, or MOV video file.');
      return;
    }
    if (file.size > 500 * 1024 * 1024) {
      showError('This video is very large (' + fmtBytes(file.size) + '). Try a shorter clip or the Trim Only preset — very large files may not fit in browser memory.');
      return;
    }
    hideError();
    videoFile = file;

    if (videoUrl) URL.revokeObjectURL(videoUrl);
    videoUrl = URL.createObjectURL(file);
    videoPreview.src = videoUrl;
    videoName.textContent = file.name;
    videoInfo.textContent = fmtBytes(file.size) + ' · reading…';
    previewSection.hidden = false;
    settingsSection.hidden = false;
    downloadBtn.disabled = true;
    if (outputBlobUrl) { URL.revokeObjectURL(outputBlobUrl); outputBlobUrl = null; }
  }

  videoPreview.addEventListener('loadedmetadata', function () {
    duration = videoPreview.duration || 0;
    videoInfo.textContent = fmtBytes(videoFile.size) + ' · ' + fmtTime(duration);
    // init trim sliders
    [trimStart, trimEnd].forEach((s) => {
      s.min = '0';
      s.max = String(duration);
      s.step = '0.1';
    });
    trimEnd.value = String(duration);
    trimEndNum.value = String(Math.round(duration * 10) / 10);
    trimStartNum.value = '0';
    trimStart.value = '0';
    syncTrimUI();
  });

  /* ---------- Trim controls ---------- */

  function onTrimInput() {
    // keep sliders and number inputs in sync
    const s = parseFloat(trimStart.value);
    const e = parseFloat(trimEnd.value);
    trimStartNum.value = s;
    trimEndNum.value = e;
    // enforce start < end
    if (s >= e) {
      if (document.activeElement === trimStart) trimEnd.value = Math.min(duration, s + 0.1);
      else trimStart.value = Math.max(0, e - 0.1);
    }
    syncTrimUI();
  }

  function onTrimNumInput() {
    const t = clampTrim();
    trimStart.value = t.start;
    trimEnd.value = t.end;
    syncTrimUI();
  }

  trimStart.addEventListener('input', onTrimInput);
  trimEnd.addEventListener('input', onTrimInput);
  trimStartNum.addEventListener('input', onTrimNumInput);
  trimEndNum.addEventListener('input', onTrimNumInput);

  /* ---------- Processing ---------- */

  function inputExt() {
    const m = videoFile.name.match(/\.([a-z0-9]+)$/i);
    const ext = m ? m[1].toLowerCase() : '';
    return ['mp4', 'webm', 'mov', 'm4v'].indexOf(ext) !== -1 ? ext : 'mp4';
  }

  async function processVideo() {
    if (!videoFile || !duration) { showError('Upload a video first.'); return; }
    if (processing) return;
    const preset = presetSelect.value;
    const res = resSelect.value;
    const t = clampTrim();
    if (t.end - t.start < 0.2) { showError('Trim range is too short — select at least 0.2 seconds.'); return; }
    const trimming = t.start > 0.05 || t.end < duration - 0.05;

    const inExt = inputExt();
    const inName = 'input.' + inExt;
    const outExt = preset === 'trim' ? inExt : 'mp4';
    const outName = 'output.' + outExt;

    processing = true;
    processBtn.disabled = true;
    downloadBtn.disabled = true;
    progressWrap.hidden = false;
    progressFill.style.width = '2%';
    progressText.textContent = 'Loading video engine (approx. 25MB, first time only)...';
    hideError();

    let inst = null;
    try {
      inst = await getFFmpeg();
      progressText.textContent = 'Reading file into engine…';
      const bytes = new Uint8Array(await videoFile.arrayBuffer());
      await inst.writeFile(inName, bytes);

      // Build args
      const args = [];
      if (trimming) {
        args.push('-ss', t.start.toFixed(3), '-to', t.end.toFixed(3));
      }
      args.push('-i', inName);

      if (preset !== 'trim') {
        if (res !== 'original' && RES_WIDTHS[res]) {
          args.push('-vf', "scale='min(" + RES_WIDTHS[res] + ",iw)':-2");
        }
        args.push('-vcodec', 'libx264', '-crf', CRF[preset] || '28', '-preset', 'fast', '-acodec', 'aac', '-b:a', '128k');
      } else {
        args.push('-c', 'copy');
      }
      args.push(outName);

      await inst.exec(args);

      progressText.textContent = 'Finalizing…';
      const data = await inst.readFile(outName);
      const buf = data.buffer ? data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) : data;
      outputExt = outExt;
      const blob = new Blob([buf], { type: outExt === 'webm' ? 'video/webm' : 'video/mp4' });
      if (outputBlobUrl) URL.revokeObjectURL(outputBlobUrl);
      outputBlobUrl = URL.createObjectURL(blob);
      videoInfo.textContent = fmtBytes(videoFile.size) + ' → ' + fmtBytes(blob.size) + ' · ' + fmtTime(duration);
      downloadBtn.disabled = false;
      progressFill.style.width = '100%';
      progressText.textContent = 'Done — ' + fmtBytes(blob.size) + ' ready to download.';
    } catch (err) {
      console.error('FFmpeg error:', err);
      showError('Could not process this video. Try a shorter clip or the Trim Only preset.');
      progressText.textContent = '';
    } finally {
      if (inst) {
        try { await inst.deleteFile(inName); } catch (e) {}
        try { await inst.deleteFile(outName); } catch (e) {}
      }
      processing = false;
      processBtn.disabled = false;
    }
  }

  /* ---------- Events ---------- */

  fileInput.addEventListener('change', function () {
    if (fileInput.files && fileInput.files[0]) handleVideoFile(fileInput.files[0]);
    fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    dropZone.addEventListener(evt, function (e) {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    dropZone.addEventListener(evt, function (e) {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
    });
  });
  dropZone.addEventListener('drop', function (e) {
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleVideoFile(f);
  });

  processBtn.addEventListener('click', processVideo);

  downloadBtn.addEventListener('click', function () {
    if (!outputBlobUrl) return;
    const a = document.createElement('a');
    a.href = outputBlobUrl;
    a.download = videoFile.name.replace(/\.[^.]+$/, '') + '-processed.' + (outputExt || 'mp4');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });

  clearBtn.addEventListener('click', function () {
    videoFile = null;
    duration = 0;
    if (videoUrl) { URL.revokeObjectURL(videoUrl); videoUrl = null; }
    if (outputBlobUrl) { URL.revokeObjectURL(outputBlobUrl); outputBlobUrl = null; }
    videoPreview.removeAttribute('src');
    videoPreview.load();
    previewSection.hidden = true;
    settingsSection.hidden = true;
    progressWrap.hidden = true;
    progressFill.style.width = '0%';
    progressText.textContent = '';
    downloadBtn.disabled = true;
    hideError();
  });
})();
