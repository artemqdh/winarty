/* ===== EXIF Viewer & Remover — 100% client-side (piexifjs) ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const dropZone = $('drop-zone');
  const fileInput = $('file-input');
  const toolBody = $('tool-body');
  const previewImg = $('preview-img');
  const fileMeta = $('file-meta');
  const exifEmpty = $('exif-empty');
  const gpsWarning = $('gps-warning');
  const exifTableWrap = $('exif-table-wrap');
  const exifTbody = $('exif-tbody');
  const statusEl = $('status');

  let originalDataURL = null;
  let originalName = '';

  function setStatus(msg, cls) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Value formatting ---------- */
  function isRational(v) {
    return Array.isArray(v) && v.length === 2 && typeof v[0] === 'number';
  }

  function formatValue(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string') {
      // piexif returns ASCII strings sometimes with trailing nulls
      return v.replace(/\0+$/g, '').trim();
    }
    if (typeof v === 'number') return String(v);
    if (isRational(v)) return (v[0] / v[1]).toFixed(v[1] === 1 ? 0 : 4).replace(/\.?0+$/, '');
    if (Array.isArray(v)) {
      if (v.every(isRational)) {
        return v.map((r) => (r[0] / r[1]).toFixed(4).replace(/\.?0+$/, '')).join(', ');
      }
      if (v.every((x) => typeof x === 'number')) {
        return v.join(', ');
      }
      return v.map(formatValue).join(', ');
    }
    // Uint8Array / binary — skip
    if (v instanceof Uint8Array || v instanceof ArrayBuffer) return null;
    return String(v);
  }

  /* ---------- Friendly label lookup ---------- */
  function tagName(ifd, tagId) {
    try {
      const t = piexif.TAGS[ifd] && piexif.TAGS[ifd][String(tagId)];
      return t ? t.name : 'Tag ' + tagId;
    } catch (e) {
      return 'Tag ' + tagId;
    }
  }

  // Tags that are binary blobs or internal — never show
  const SKIP_NAMES = new Set([
    'MakerNote', 'Thumbnail', 'ThumbnailLength', 'ThumbnailOffset',
    'Padding', 'InteropIndex', 'RelatedSoundFile',
  ]);

  /* ---------- GPS conversion ---------- */
  function dmsToDecimal(dms, ref) {
    if (!Array.isArray(dms) || dms.length < 3) return null;
    const toNum = (r) => (isRational(r) ? r[0] / r[1] : Number(r));
    let dec = toNum(dms[0]) + toNum(dms[1]) / 60 + toNum(dms[2]) / 3600;
    if (ref === 'S' || ref === 'W') dec = -dec;
    return dec;
  }

  function gpsToString(gps) {
    if (!gps) return null;
    const lat = dmsToDecimal(gps[2], gps[1]);   // GPSLatitude=2, GPSLatitudeRef=1
    const lon = dmsToDecimal(gps[4], gps[3]);   // GPSLongitude=4, GPSLongitudeRef=3
    if (lat === null || lon === null) return null;
    const alt = gps[6] ? (isRational(gps[6]) ? gps[6][0] / gps[6][1] : Number(gps[6])) : null;
    let s = lat.toFixed(6) + ', ' + lon.toFixed(6);
    if (alt !== null) s += ' (alt ' + alt.toFixed(0) + 'm)';
    return s;
  }

  /* ---------- Render EXIF table ---------- */
  function renderExif(exifObj) {
    exifTbody.innerHTML = '';
    let rows = 0;
    let hasGPS = false;

    const sections = [
      ['Camera', '0th'],
      ['Photo', 'Exif'],
      ['GPS', 'GPS'],
    ];

    sections.forEach(([label, ifd]) => {
      const data = exifObj[ifd];
      if (!data) return;

      Object.keys(data)
        .map(Number)
        .sort((a, b) => a - b)
        .forEach((tagId) => {
          const name = tagName(ifd, tagId);
          if (SKIP_NAMES.has(name)) return;
          const raw = data[String(tagId)];

          // GPS gets special handling — decode coordinates
          if (ifd === 'GPS') {
            if (tagId === 1 || tagId === 3) return; // refs shown via decoded coord
            if (tagId === 2 || tagId === 4 || tagId === 6) return; // raw dms shown decoded
          }

          const val = formatValue(raw);
          if (val === null || val === '') return;

          const tr = document.createElement('tr');
          const tdK = document.createElement('td');
          tdK.className = 'exif-key';
          tdK.textContent = name;
          const tdV = document.createElement('td');
          tdV.className = 'exif-val';
          tdV.textContent = val;
          tr.appendChild(tdK);
          tr.appendChild(tdV);
          exifTbody.appendChild(tr);
          rows++;
        });
    });

    // Decoded GPS row
    const gpsStr = gpsToString(exifObj.GPS);
    if (gpsStr) {
      hasGPS = true;
      const tr = document.createElement('tr');
      tr.className = 'exif-gps-row';
      const tdK = document.createElement('td');
      tdK.className = 'exif-key';
      tdK.textContent = 'GPS Coordinates';
      const tdV = document.createElement('td');
      tdV.className = 'exif-val';
      tdV.textContent = gpsStr;
      tr.appendChild(tdK);
      tr.appendChild(tdV);
      exifTbody.appendChild(tr);
      rows++;
    }

    if (ifdHasAny(exifObj, 'GPS')) hasGPS = true;

    if (rows === 0) {
      exifEmpty.hidden = false;
      exifTableWrap.hidden = true;
    } else {
      exifEmpty.hidden = true;
      exifTableWrap.hidden = false;
    }
    gpsWarning.hidden = !hasGPS;
  }

  function ifdHasAny(obj, ifd) {
    const d = obj && obj[ifd];
    return !!(d && Object.keys(d).length > 0);
  }

  /* ---------- File handling ---------- */
  function handleFile(file) {
    if (!file) return;
    if (!file.type.match(/^image\/jpe?g$/) && !/\.jpe?g$/i.test(file.name)) {
      setStatus('Please upload a JPG or JPEG image — PNG and WebP do not support EXIF.', 'is-error');
      return;
    }
    originalName = file.name.replace(/\.[^.]+$/, '');

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataURL = e.target.result;
      originalDataURL = dataURL;

      previewImg.src = dataURL;
      fileMeta.innerHTML =
        '<strong>' + file.name + '</strong><br>' +
        '<small>' + (file.size / 1024).toFixed(1) + ' KB</small>';

      dropZone.style.display = 'none';
      toolBody.hidden = false;

      try {
        const exifObj = piexif.load(dataURL);
        renderExif(exifObj);
      } catch (err) {
        exifEmpty.hidden = false;
        exifTableWrap.hidden = true;
        gpsWarning.hidden = true;
      }
      setStatus('Loaded — review the metadata below.', 'is-success');
    };
    reader.onerror = () => setStatus('Could not read that file.', 'is-error');
    reader.readAsDataURL(file);
  }

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));

  ['dragover', 'dragenter'].forEach((ev) =>
    dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.add('dragover'); })
  );
  ['dragleave', 'drop'].forEach((ev) =>
    dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.remove('dragover'); })
  );
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    handleFile(f);
  });

  /* ---------- Strip EXIF & download ---------- */
  $('btn-strip').addEventListener('click', () => {
    if (!originalDataURL) {
      setStatus('Upload a JPEG first.', 'is-error');
      return;
    }
    try {
      const cleanDataURL = piexif.remove(originalDataURL);
      const a = document.createElement('a');
      a.href = cleanDataURL;
      a.download = originalName + '-no-exif.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setStatus('Downloaded clean image — all EXIF metadata removed.', 'is-success');
    } catch (err) {
      setStatus('Could not process this image — it may be corrupted or unsupported.', 'is-error');
    }
  });
})();
