/* ===== Winarty MP4 to GIF — 100% client-side (gifshot) ===== */
'use strict';

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const previewWrap = document.getElementById('preview-wrap');
const videoPreview = document.getElementById('video-preview');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileMeta = document.getElementById('file-meta');
const settings = document.getElementById('settings');
const startInput = document.getElementById('start-time');
const durationInput = document.getElementById('duration');
const fpsInput = document.getElementById('fps');
const widthInput = document.getElementById('width');
const convertBtn = document.getElementById('convert-btn');
const clearBtn = document.getElementById('clear-btn');
const downloadBtn = document.getElementById('download-btn');
const resultWrap = document.getElementById('result-wrap');
const gifPreview = document.getElementById('gif-preview');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const progressLabel = document.getElementById('progress-label');
const toolStatus = document.getElementById('convert-status');

let videoUrl = null;
let gifUrl = null;
let videoFile = null;
let converting = false;
let lastBlob = null;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isVideo(file) {
  return file && (file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(file.name));
}

function formatTime(sec) {
  sec = Math.max(0, sec || 0);
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const t = Math.floor((sec % 1) * 10);
  return `${m}:${String(s).padStart(2, '0')}.${t}`;
}

function setStatus(msg, isError) {
  toolStatus.textContent = msg || '';
  toolStatus.classList.add('visible');
  toolStatus.classList.toggle('error', !!isError);
}

function hideStatus() {
  toolStatus.classList.remove('visible', 'error');
  toolStatus.textContent = '';
}

function setProgress(pct, label) {
  progressBar.classList.add('visible');
  progressFill.style.width = `${Math.round(pct * 100)}%`;
  if (label) progressLabel.textContent = label;
}

function hideProgress() {
  progressBar.classList.remove('visible');
  progressFill.style.width = '0%';
  progressLabel.textContent = 'Rendering...';
}

/* Convert a base64/data-URI GIF to a Blob */
async function dataUriToBlob(dataUri) {
  const res = await fetch(dataUri);
  return res.blob();
}

async function handleFile(file) {
  if (!file) return;
  if (!isVideo(file)) {
    setStatus('Please choose a video file (MP4, WebM, MOV).', true);
    return;
  }

  clearResult();
  videoFile = file;
  fileName.textContent = file.name;

  if (videoUrl) URL.revokeObjectURL(videoUrl);
  videoUrl = URL.createObjectURL(file);
  videoPreview.src = videoUrl;
  videoPreview.load();

  try {
    await new Promise((resolve, reject) => {
      const onMeta = () => { cleanup(); resolve(); };
      const onErr = () => { cleanup(); reject(new Error('decode')); };
      const cleanup = () => {
        videoPreview.removeEventListener('loadedmetadata', onMeta);
        videoPreview.removeEventListener('error', onErr);
      };
      videoPreview.addEventListener('loadedmetadata', onMeta);
      videoPreview.addEventListener('error', onErr);
      setTimeout(() => { cleanup(); reject(new Error('timeout')); }, 15000);
    });
  } catch {
    setStatus('Could not decode this video — it may use an unsupported codec (H.265/HEVC) or be corrupted. Try a standard H.264 MP4.', true);
    return;
  }

  const dur = videoPreview.duration;
  const w = videoPreview.videoWidth;
  const h = videoPreview.videoHeight;
  fileMeta.textContent = `${formatBytes(file.size)} · ${w}×${h} · ${formatTime(dur)}`;
  previewWrap.hidden = false;
  settings.hidden = false;
  convertBtn.disabled = false;
  hideStatus();
}

function clearResult() {
  if (gifUrl) URL.revokeObjectURL(gifUrl);
  gifUrl = null;
  lastBlob = null;
  resultWrap.hidden = true;
  gifPreview.src = '';
  downloadBtn.disabled = true;
}

/* gifshot accepts URL strings / Blobs and builds its own video elements internally */
function showStatus(msg, isError) {
  setStatus(msg, isError);
}

async function convert() {
  if (!videoFile || converting) return;
  if (typeof gifshot === 'undefined' || typeof gifshot.createGIF !== 'function') {
    setStatus('GIF encoder failed to load — check your connection and refresh.', true);
    return;
  }

  // Read & validate settings
  const videoDur = videoPreview.duration || 0;
  const start = Math.max(0, parseFloat(startInput.value) || 0);
  let duration = Math.min(Math.max(0.5, parseFloat(durationInput.value) || 3), 30);
  const fps = Math.min(Math.max(1, Math.round(parseFloat(fpsInput.value) || 10)), 30);
  const width = Math.min(Math.max(120, Math.round(parseFloat(widthInput.value) || 480)), 1280);

  if (start >= videoDur) {
    setStatus(`Start time is beyond the video length (${formatTime(videoDur)}).`, true);
    return;
  }
  duration = Math.min(duration, videoDur - start);
  const numFrames = Math.max(1, Math.round(duration * fps));
  if (numFrames > 600) {
    setStatus('Too many frames — reduce duration, FPS, or width for a smaller GIF.', true);
    return;
  }

  const srcW = videoPreview.videoWidth;
  const srcH = videoPreview.videoHeight;
  const outW = width;
  const outH = Math.max(2, Math.round((srcH / srcW) * outW));

  converting = true;
  convertBtn.disabled = true;
  downloadBtn.disabled = true;
  resultWrap.hidden = true;
  hideStatus();

  try {
    setProgress(5, `Rendering ${numFrames} frames at ${fps}fps…`);

    const gifBlob = await new Promise((resolve, reject) => {
      gifshot.createGIF({
        // Pass the File (a Blob) — gifshot reads its MIME type directly.
        // A blob: URL string would break its codec sniffing (no file extension).
        video: [videoFile],
        numFrames: numFrames,
        interval: 1 / fps,
        gifWidth: outW,
        gifHeight: outH,
        offset: start,          // gifshot's name for start-time seek
        crossOrigin: 'anonymous',
        progressCallback: (p) => {
          const prog = typeof p === 'number' ? p : (p && p.progress) || 0;
          const pct = 5 + prog * 95;
          // capture phase occupies 0..0.75 of progress, encode 0.75..1
          const frame = prog <= 0.75
            ? Math.min(numFrames, Math.round((prog / 0.75) * numFrames))
            : numFrames;
          setProgress(pct, prog <= 0.75
            ? `Rendering frame ${frame} of ${numFrames}…`
            : `Encoding GIF… ${Math.round((prog - 0.75) / 0.25 * 100)}%`);
        },
      },
      // finish callback: obj.image is a base64 data URI
      async (obj) => {
        try {
          if (obj.error) {
            reject(new Error(typeof obj.error === 'string' ? obj.error : 'gif-error'));
            return;
          }
          if (!obj.image) {
            reject(new Error('no-image'));
            return;
          }
          const blob = await dataUriToBlob(obj.image);
          resolve(blob);
        } catch (e) {
          reject(e);
        }
      });
    });

    if (gifUrl) URL.revokeObjectURL(gifUrl);
    gifUrl = URL.createObjectURL(gifBlob);
    lastBlob = gifBlob;
    gifPreview.src = gifUrl;
    resultWrap.hidden = false;
    downloadBtn.disabled = false;

    setProgress(100, 'Done!');
    showStatus(`GIF ready — ${numFrames} frames at ${fps}fps, ${outW}×${outH}px (${formatBytes(gifBlob.size)}).`);
    toolStatus.classList.remove('error');
    toolStatus.classList.add('visible');
  } catch (err) {
    console.error(err);
    showStatus('Failed to process video. Please try a shorter, smaller video file.', true);
  } finally {
    hideProgress();
    converting = false;
    convertBtn.disabled = false;
  }
}

function downloadGif() {
  if (!gifUrl || !lastBlob) return;
  const a = document.createElement('a');
  a.href = gifUrl;
  a.download = 'winarty-animation.gif';
  document.body.appendChild(a);
  a.click();
  a.remove();
  showStatus(`Downloading winarty-animation.gif (${formatBytes(lastBlob.size)}).`);
  toolStatus.classList.remove('error');
  toolStatus.classList.add('visible');
}

function clearAll() {
  if (videoUrl) URL.revokeObjectURL(videoUrl);
  if (gifUrl) URL.revokeObjectURL(gifUrl);
  videoUrl = null;
  gifUrl = null;
  lastBlob = null;
  videoFile = null;
  videoPreview.removeAttribute('src');
  videoPreview.load();
  previewWrap.hidden = true;
  settings.hidden = true;
  fileName.textContent = '';
  fileMeta.textContent = '';
  resultWrap.hidden = true;
  gifPreview.src = '';
  convertBtn.disabled = true;
  downloadBtn.disabled = true;
  fileInput.value = '';
  converting = false;
  hideProgress();
  hideStatus();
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

// video decode errors after load
videoPreview.addEventListener('error', () => {
  if (videoFile) setStatus('Video playback error — the codec may not be supported by this browser.', true);
});

convertBtn.addEventListener('click', convert);
clearBtn.addEventListener('click', clearAll);
downloadBtn.addEventListener('click', downloadGif);
