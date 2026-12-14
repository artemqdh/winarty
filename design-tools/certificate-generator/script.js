/* Winarty Bulk Certificate Generator — 100% client-side */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var canvas = $('cert-canvas');
  var ctx = canvas.getContext('2d');
  var CW = canvas.width, CH = canvas.height; // 1200x850

  var templateDrop = $('template-drop');
  var templateInput = $('template-input');
  var defaultTemplateBtn = $('default-template-btn');
  var templateName = $('template-name');

  var csvDrop = $('csv-drop');
  var csvInput = $('csv-input');
  var sampleCsvBtn = $('sample-csv-btn');
  var csvStatus = $('csv-status');
  var csvPreview = $('csv-preview');

  var formatSelect = $('format-select');
  var qualityWrap = $('quality-wrap');
  var qualitySlider = $('quality-slider');
  var downloadSingleBtn = $('download-single-btn');
  var downloadZipBtn = $('download-zip-btn');
  var clearBtn = $('clear-btn');
  var errorBanner = $('error-banner');
  var statusEl = $('cert-status');

  var fTitle = $('f-title'), fName = $('f-name'), fCourse = $('f-course'),
      fIssuer = $('f-issuer'), fDate = $('f-date'), fSignature = $('f-signature');

  /* ---------- State ---------- */
  var bgImage = null;       // HTMLImageElement or HTMLCanvasElement
  var bgIsDefault = false;
  var bulkRows = null;      // parsed CSV rows
  var bulkCols = null;

  /* ---------- Helpers ---------- */

  function showError(msg) {
    errorBanner.innerHTML = '';
    var t = document.createElement('span');
    t.className = 'error-title'; t.textContent = 'Error';
    var d = document.createElement('span'); d.textContent = msg;
    errorBanner.appendChild(t); errorBanner.appendChild(d);
    errorBanner.classList.add('is-visible');
  }
  function hideError() { errorBanner.classList.remove('is-visible'); errorBanner.innerHTML = ''; }
  function setStatus(msg) { statusEl.textContent = msg || ''; }

  function sanitizeFilename(name) {
    return String(name || 'certificate')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'certificate';
  }

  function fieldVals(row) {
    return {
      title: fTitle.value.trim() || 'Certificate of Completion',
      name: (row && row.name) || fName.value.trim(),
      course: (row && row.course) || fCourse.value.trim() || 'Web Design Fundamentals',
      issuer: fIssuer.value.trim() || 'Winarty Academy',
      date: (row && row.date) || fDate.value.trim(),
      signature: fSignature.value.trim()
    };
  }

  /* ---------- Default template (offscreen canvas) ---------- */

  function makeDefaultTemplate() {
    var c = document.createElement('canvas');
    c.width = CW; c.height = CH;
    var g = c.getContext('2d');

    // Background gradient
    var grad = g.createLinearGradient(0, 0, CW, CH);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.55, '#1e293b');
    grad.addColorStop(1, '#0b1120');
    g.fillStyle = grad;
    g.fillRect(0, 0, CW, CH);

    // Subtle radial glow
    var glow = g.createRadialGradient(CW / 2, CH * 0.32, 60, CW / 2, CH * 0.32, 620);
    glow.addColorStop(0, 'rgba(212,175,55,0.10)');
    glow.addColorStop(1, 'rgba(212,175,55,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, CW, CH);

    // Outer border
    g.strokeStyle = '#d4af37';
    g.lineWidth = 6;
    g.strokeRect(38, 38, CW - 76, CH - 76);
    // Inner border
    g.strokeStyle = 'rgba(103,232,249,0.5)';
    g.lineWidth = 2;
    g.strokeRect(58, 58, CW - 116, CH - 116);

    // Corner ornaments
    g.fillStyle = '#d4af37';
    [[70, 70], [CW - 70, 70], [70, CH - 70], [CW - 70, CH - 70]].forEach(function (p) {
      g.beginPath();
      g.arc(p[0], p[1], 7, 0, Math.PI * 2);
      g.fill();
    });

    // Side flourishes
    g.strokeStyle = 'rgba(212,175,55,0.35)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(90, CH * 0.5); g.lineTo(140, CH * 0.5);
    g.moveTo(CW - 140, CH * 0.5); g.lineTo(CW - 90, CH * 0.5);
    g.stroke();

    return c;
  }

  /* ---------- Certificate drawing ---------- */

  function drawCert(data, targetCtx, w, h) {
    var c = targetCtx || ctx;
    var pw = w || CW, ph = h || CH;

    // Background (cover-fit)
    if (bgImage) {
      var s = Math.max(pw / bgImage.width, ph / bgImage.height);
      var dw = bgImage.width * s, dh = bgImage.height * s;
      c.drawImage(bgImage, (pw - dw) / 2, (ph - dh) / 2, dw, dh);
    } else {
      c.fillStyle = '#1e293b';
      c.fillRect(0, 0, pw, ph);
    }

    var serif = 'Georgia, "Times New Roman", serif';
    var sans = 'Inter, system-ui, sans-serif';
    var sx = pw / CW, sy = ph / CH; // scale factor (always 1 for now, kept for safety)

    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';

    // Title — ~14% from top
    c.fillStyle = '#d4af37';
    drawCenteredOn(c, data.title, ph * 0.14, '48px ' + serif, '#d4af37', pw * 0.8, false);

    // Recipient — ~35%
    drawCenteredOn(c, data.name, ph * 0.35, '64px ' + serif, '#ffffff', pw * 0.8, true);

    // Course — ~52%
    drawCenteredOn(c, data.course, ph * 0.52, '28px ' + serif, '#cbd5e1', pw * 0.85, false, true);

    // Divider flourish
    c.strokeStyle = 'rgba(212,175,55,0.5)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(pw * 0.38, ph * 0.60);
    c.lineTo(pw * 0.62, ph * 0.60);
    c.stroke();

    // Date — ~82%
    drawCenteredOn(c, data.date, ph * 0.82, '22px ' + sans, '#94a3b8', pw * 0.8, false);

    // Issuer — ~88%
    drawCenteredOn(c, data.issuer, ph * 0.88, '24px ' + sans, '#e2e8f0', pw * 0.8, true);

    // Signature line — ~95%
    if (data.signature) {
      c.strokeStyle = 'rgba(226,232,240,0.6)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(pw * 0.40, ph * 0.95);
      c.lineTo(pw * 0.60, ph * 0.95);
      c.stroke();
      drawCenteredOn(c, data.signature, ph * 0.975, '18px ' + sans, '#94a3b8', pw * 0.7, false);
    }

    c.restore();
    void sx;
  }

  // Variant that respects font shorthand + italic flag
  function drawCenteredOn(c, text, y, fontSizeFamily, color, maxW, bold, italic) {
    if (!text) return;
    var parts = fontSizeFamily.split('px ');
    var size = parseInt(parts[0], 10);
    var family = parts[1] || 'sans-serif';
    c.fillStyle = color;
    c.font = (italic ? 'italic ' : '') + (bold ? 'bold ' : '') + size + 'px ' + family;
    var m = c.measureText(text);
    while (size > 14 && m.width > maxW) {
      size -= 2;
      c.font = (italic ? 'italic ' : '') + (bold ? 'bold ' : '') + size + 'px ' + family;
      m = c.measureText(text);
    }
    c.fillText(text, CW / 2, y);
  }

  function renderPreview() {
    if (!bgImage) {
      // Draw default template look directly if nothing chosen? Show hint state.
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(0, 0, CW, CH);
      ctx.fillStyle = '#475569';
      ctx.font = '28px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Choose a template or click “Use Default Template”', CW / 2, CH / 2);
      return;
    }
    drawCert(fieldVals(null), ctx, CW, CH);
  }

  /* ---------- Template loading ---------- */

  function loadTemplateFile(file) {
    if (!file || !/^image\//.test(file.type)) {
      showError('Please choose a PNG or JPG image.');
      return;
    }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      bgImage = img;
      bgIsDefault = false;
      templateName.textContent = 'Template: ' + file.name + ' (' + img.width + '×' + img.height + ')';
      hideError();
      renderPreview();
      URL.revokeObjectURL(url);
    };
    img.onerror = function () {
      showError('Could not load that image. Try a PNG or JPG.');
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  function useDefaultTemplate() {
    bgImage = makeDefaultTemplate();
    bgIsDefault = true;
    templateName.textContent = 'Template: Built-in default certificate';
    hideError();
    renderPreview();
  }

  /* ---------- CSV / bulk ---------- */

  function findCol(headers, patterns) {
    for (var i = 0; i < patterns.length; i++) {
      for (var j = 0; j < headers.length; j++) {
        if (headers[j].toLowerCase().indexOf(patterns[i]) !== -1) return headers[j];
      }
    }
    return null;
  }

  function parseCsvFile(file) {
    if (!file) return;
    if (typeof Papa === 'undefined') { showError('CSV parser failed to load. Check your connection.'); return; }
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: function (results) {
        var rows = (results.data || []).filter(function (r) {
          return Object.keys(r).some(function (k) { return String(r[k]).trim(); });
        });
        if (!rows.length) { showError('The CSV appears to be empty.'); return; }
        var headers = Object.keys(rows[0]);
        var nameCol = findCol(headers, ['name', 'recipient', 'student', 'participant', 'full']);
        if (!nameCol) {
          showError('CSV is missing a name column. Expected columns like: name, course, date');
          return;
        }
        var courseCol = findCol(headers, ['course', 'event', 'class', 'workshop', 'program', 'title']);
        var dateCol = findCol(headers, ['date', 'completion', 'day', 'when']);
        bulkCols = { name: nameCol, course: courseCol, date: dateCol };
        bulkRows = rows.map(function (r) {
          return {
            name: String(r[nameCol] || '').trim(),
            course: courseCol ? String(r[courseCol] || '').trim() : '',
            date: dateCol ? String(r[dateCol] || '').trim() : ''
          };
        }).filter(function (r) { return r.name; });
        if (!bulkRows.length) { showError('No rows with a recipient name were found.'); bulkRows = null; return; }
        csvStatus.textContent = bulkRows.length + ' recipient' + (bulkRows.length === 1 ? '' : 's') + ' loaded from ' + file.name;
        renderCsvPreview();
        downloadZipBtn.disabled = false;
        hideError();
      },
      error: function () { showError('Could not parse that CSV file.'); }
    });
  }

  function renderCsvPreview() {
    csvPreview.innerHTML = '';
    csvPreview.hidden = false;
    var shown = bulkRows.slice(0, 5);
    shown.forEach(function (r) {
      var div = document.createElement('div');
      div.className = 'cert-csv-row';
      div.textContent = r.name + (r.course ? ' — ' + r.course : '') + (r.date ? ' (' + r.date + ')' : '');
      csvPreview.appendChild(div);
    });
    if (bulkRows.length > 5) {
      var more = document.createElement('div');
      more.className = 'cert-csv-row cert-csv-more';
      more.textContent = '…and ' + (bulkRows.length - 5) + ' more';
      csvPreview.appendChild(more);
    }
  }

  /* ---------- Export ---------- */

  function exportSettings() {
    var fmt = formatSelect.value;
    return {
      mime: fmt === 'png' ? 'image/png' : 'image/jpeg',
      ext: fmt === 'png' ? 'png' : 'jpg',
      quality: fmt === 'jpeg' ? parseInt(qualitySlider.value, 10) / 100 : undefined
    };
  }

  function canvasToBlob(settings, cb) {
    canvas.toBlob(cb, settings.mime, settings.quality);
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  function requireTemplate() {
    if (!bgImage) { showError('Please upload a template image or click “Use Default Template” first.'); return false; }
    return true;
  }

  function downloadSingle() {
    hideError();
    if (!requireTemplate()) return;
    var data = fieldVals(null);
    if (!data.name) { showError('Please enter a recipient name.'); fName.focus(); return; }
    drawCert(data, ctx, CW, CH);
    var s = exportSettings();
    canvasToBlob(s, function (blob) {
      if (!blob) { showError('Could not generate the image.'); return; }
      downloadBlob(blob, 'certificate-' + sanitizeFilename(data.name) + '.' + s.ext);
      setStatus('Certificate downloaded.');
    });
  }

  function generateZip() {
    hideError();
    if (!requireTemplate()) return;
    if (!bulkRows || !bulkRows.length) { showError('Please upload a CSV file with recipient names first.'); return; }
    if (typeof JSZip === 'undefined') { showError('ZIP library failed to load. Check your connection.'); return; }

    var s = exportSettings();
    var zip = new JSZip();
    var i = 0;
    var total = bulkRows.length;
    downloadZipBtn.disabled = true;
    setStatus('Generating certificate 0 of ' + total + '…');

    function next() {
      if (i >= total) {
        setStatus('Packaging ZIP…');
        zip.generateAsync({ type: 'blob' }).then(function (blob) {
          downloadBlob(blob, 'winarty-certificates.zip');
          setStatus(total + ' certificates downloaded as ZIP.');
          downloadZipBtn.disabled = false;
        }).catch(function () {
          showError('ZIP generation failed. Try fewer certificates.');
          downloadZipBtn.disabled = false;
        });
        return;
      }
      var row = bulkRows[i];
      var data = fieldVals(row);
      drawCert(data, ctx, CW, CH);
      canvasToBlob(s, function (blob) {
        if (blob) zip.file('certificate-' + sanitizeFilename(row.name) + '.' + s.ext, blob);
        i++;
        setStatus('Generating certificate ' + i + ' of ' + total + '…');
        // yield to UI between certs
        setTimeout(next, 0);
      });
    }
    next();
  }

  /* ---------- Sample CSV ---------- */

  sampleCsvBtn.addEventListener('click', function () {
    var csv = 'name,course,date\nJane Doe,Web Design Fundamentals,March 1, 2026\nJohn Smith,Data Analysis Basics,March 1, 2026\nMaria Garcia,UI/UX Workshop,March 1, 2026\n';
    var blob = new Blob([csv], { type: 'text/csv' });
    downloadBlob(blob, 'certificate-recipients-sample.csv');
  });

  /* ---------- Events ---------- */

  templateInput.addEventListener('change', function () {
    if (templateInput.files && templateInput.files[0]) loadTemplateFile(templateInput.files[0]);
    templateInput.value = '';
  });
  defaultTemplateBtn.addEventListener('click', useDefaultTemplate);

  ['dragenter', 'dragover'].forEach(function (evt) {
    templateDrop.addEventListener(evt, function (e) { e.preventDefault(); templateDrop.classList.add('drag-over'); });
  });
  ['dragleave', 'drop'].forEach(function (evt) {
    templateDrop.addEventListener(evt, function (e) { e.preventDefault(); templateDrop.classList.remove('drag-over'); });
  });
  templateDrop.addEventListener('drop', function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) loadTemplateFile(f);
  });

  csvInput.addEventListener('change', function () {
    if (csvInput.files && csvInput.files[0]) parseCsvFile(csvInput.files[0]);
    csvInput.value = '';
  });
  ['dragenter', 'dragover'].forEach(function (evt) {
    csvDrop.addEventListener(evt, function (e) { e.preventDefault(); csvDrop.classList.add('drag-over'); });
  });
  ['dragleave', 'drop'].forEach(function (evt) {
    csvDrop.addEventListener(evt, function (e) { e.preventDefault(); csvDrop.classList.remove('drag-over'); });
  });
  csvDrop.addEventListener('drop', function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) parseCsvFile(f);
  });

  formatSelect.addEventListener('change', function () {
    qualityWrap.hidden = formatSelect.value !== 'jpeg';
  });

  [fTitle, fName, fCourse, fIssuer, fDate, fSignature].forEach(function (el) {
    el.addEventListener('input', renderPreview);
  });

  downloadSingleBtn.addEventListener('click', downloadSingle);
  downloadZipBtn.addEventListener('click', generateZip);

  clearBtn.addEventListener('click', function () {
    bgImage = null; bgIsDefault = false;
    bulkRows = null; bulkCols = null;
    templateName.textContent = 'No template loaded — click “Use Default Template” to start.';
    csvStatus.textContent = 'No CSV loaded.';
    csvPreview.hidden = true; csvPreview.innerHTML = '';
    downloadZipBtn.disabled = true;
    fName.value = ''; fDate.value = ''; fSignature.value = '';
    setStatus('');
    hideError();
    renderPreview();
  });

  /* ---------- Init ---------- */
  renderPreview();
})();
