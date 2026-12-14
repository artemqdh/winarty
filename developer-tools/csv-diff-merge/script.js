/* ===== CSV Diff & Merge Tool — 100% client-side (PapaParse) ===== */
(function () {
  'use strict';

  if (typeof Papa === 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      var b = document.getElementById('error-banner');
      if (b) {
        b.innerHTML = '';
        var t = document.createElement('span');
        t.className = 'error-title';
        t.textContent = 'Error';
        var d = document.createElement('span');
        d.textContent = 'PapaParse library failed to load. Check your connection and reload.';
        b.appendChild(t); b.appendChild(d);
        b.classList.add('is-visible');
      }
    });
    return;
  }

  const $ = (id) => document.getElementById(id);

  const fileAInput = $('file-a');
  const fileBInput = $('file-b');
  const zoneA = $('zone-a');
  const zoneB = $('zone-b');
  const metaA = $('meta-a');
  const metaB = $('meta-b');
  const keySelect = $('key-select');
  const keepRemoved = $('keep-removed');
  const compareBtn = $('compare-btn');
  const clearBtn = $('clear-btn');
  const errorBanner = $('error-banner');
  const summary = $('summary');
  const diffSection = $('diff-section');
  const diffThead = $('diff-thead');
  const diffTbody = $('diff-tbody');
  const showUnchanged = $('show-unchanged');
  const mergeSection = $('merge-section');
  const mergePreview = $('merge-preview');
  const downloadMergedBtn = $('download-merged-btn');
  const downloadReportBtn = $('download-report-btn');

  /* ---------- State ---------- */
  let csvA = null; // { name, fields:[], rows:[{...}] }
  let csvB = null;
  let diffResults = []; // { type, key, rowA, rowB, changes:[{col,a,b}] }
  let unionCols = [];
  let mergedCsvText = '';
  let reportCsvText = '';

  /* ---------- Error helpers ---------- */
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

  /* ---------- File loading ---------- */

  function parseCSVFile(file) {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: function (results) {
          if (!results.data || results.data.length === 0) {
            reject(new Error('File "' + file.name + '" appears to be empty or could not be parsed.'));
            return;
          }
          const fields = results.meta.fields || [];
          if (!fields.length) {
            reject(new Error('File "' + file.name + '" has no header row.'));
            return;
          }
          resolve({ name: file.name, fields: fields, rows: results.data });
        },
        error: function (err) {
          reject(new Error('Failed to parse "' + file.name + '": ' + err.message));
        }
      });
    });
  }

  function renderMeta(el, parsed, otherParsed) {
    el.innerHTML = '';
    const name = document.createElement('div');
    name.innerHTML = '<span class="meta-name"></span> · ' + parsed.rows.length + ' rows · ' + parsed.fields.length + ' columns';
    name.querySelector('.meta-name').textContent = parsed.name;
    el.appendChild(name);
    const cols = document.createElement('div');
    cols.className = 'meta-cols';
    const shown = parsed.fields.slice(0, 8).join(', ');
    cols.textContent = 'Columns: ' + shown + (parsed.fields.length > 8 ? ' …' : '');
    el.appendChild(cols);
    updateKeyOptions();
  }

  function updateKeyOptions() {
    keySelect.innerHTML = '';
    if (!csvA || !csvB) {
      keySelect.innerHTML = '<option value="">Load both files to pick a key column</option>';
      return;
    }
    const bFields = new Set(csvB.fields.map((f) => f.toLowerCase()));
    const common = csvA.fields.filter((f) => bFields.has(f.toLowerCase()));
    if (!common.length) {
      keySelect.innerHTML = '<option value="">No columns in common between files</option>';
      return;
    }
    const KEY_HINTS = ['id', 'key', 'uuid', 'sku', 'email', 'code', 'uid', 'pid'];
    let best = common.find((f) => KEY_HINTS.indexOf(f.toLowerCase()) !== -1) || common[0];
    common.forEach((f) => {
      const opt = document.createElement('option');
      opt.value = f;
      opt.textContent = f;
      if (f === best) opt.selected = true;
      keySelect.appendChild(opt);
    });
  }

  function handleFile(file, which) {
    if (!file) return;
    if (!/\.(csv|txt)$/i.test(file.name) && file.type !== 'text/csv') {
      showError('Please choose a .csv or .txt file.');
      return;
    }
    parseCSVFile(file).then((parsed) => {
      hideError();
      if (which === 'a') { csvA = parsed; renderMeta(metaA, csvA); }
      else { csvB = parsed; renderMeta(metaB, csvB); }
    }).catch((err) => {
      showError(err.message);
    });
  }

  /* ---------- Drag & drop ---------- */

  function wireDropZone(zone, input, which) {
    ['dragenter', 'dragover'].forEach((evt) => {
      zone.addEventListener(evt, function (e) {
        e.preventDefault();
        zone.classList.add('drag-over');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      zone.addEventListener(evt, function (e) {
        e.preventDefault();
        zone.classList.remove('drag-over');
      });
    });
    zone.addEventListener('drop', function (e) {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleFile(f, which);
    });
    input.addEventListener('change', function () {
      if (input.files && input.files[0]) handleFile(input.files[0], which);
      input.value = '';
    });
  }

  /* ---------- Diff engine ---------- */

  function cellStr(v) {
    return v === undefined || v === null ? '' : String(v);
  }

  function indexByKey(rows, key) {
    const map = new Map();
    rows.forEach((row) => {
      const k = cellStr(row[key]).trim();
      if (k === '') return;
      if (!map.has(k)) map.set(k, row); // first occurrence wins
    });
    return map;
  }

  function compareCSVs() {
    const key = keySelect.value;
    if (!csvA || !csvB) { showError('Load both CSV files first.'); return; }
    if (!key) { showError('Pick a key column that exists in both files.'); return; }
    if (csvA.fields.indexOf(key) === -1 || csvB.fields.indexOf(key) === -1) {
      showError('Key column "' + key + '" is missing in one of the files.');
      return;
    }
    hideError();

    const mapA = indexByKey(csvA.rows, key);
    const mapB = indexByKey(csvB.rows, key);
    const colSet = new Set(csvA.fields.concat(csvB.fields));
    unionCols = Array.from(colSet);

    diffResults = [];
    const seen = new Set();

    // Rows from A: removed or changed/unchanged
    csvA.rows.forEach((rowA) => {
      const k = cellStr(rowA[key]).trim();
      if (k === '') return;
      if (seen.has(k)) return; // skip duplicate keys already processed
      seen.add(k);
      const rowB = mapB.get(k);
      if (!rowB) {
        diffResults.push({ type: 'removed', key: k, rowA: rowA, rowB: null, changes: [] });
        return;
      }
      const changes = [];
      unionCols.forEach((col) => {
        if (col === key) return;
        const a = cellStr(rowA[col]);
        const b = cellStr(rowB[col]);
        if (a !== b) changes.push({ col: col, a: a, b: b });
      });
      if (changes.length) {
        diffResults.push({ type: 'changed', key: k, rowA: rowA, rowB: rowB, changes: changes });
      } else {
        diffResults.push({ type: 'unchanged', key: k, rowA: rowA, rowB: rowB, changes: [] });
      }
    });

    // Rows only in B: added
    csvB.rows.forEach((rowB) => {
      const k = cellStr(rowB[key]).trim();
      if (k === '' || seen.has(k)) return;
      seen.add(k);
      diffResults.push({ type: 'added', key: k, rowA: null, rowB: rowB, changes: [] });
    });

    renderSummary();
    renderDiffTable(key);
    renderMerge(key);

    summary.hidden = false;
    diffSection.hidden = false;
    mergeSection.hidden = false;
  }

  function counts() {
    const c = { added: 0, removed: 0, changed: 0, unchanged: 0 };
    diffResults.forEach((r) => { c[r.type]++; });
    return c;
  }

  function renderSummary() {
    const c = counts();
    $('stat-rows-a').textContent = csvA.rows.length;
    $('stat-rows-b').textContent = csvB.rows.length;
    $('stat-added').textContent = c.added;
    $('stat-removed').textContent = c.removed;
    $('stat-changed').textContent = c.changed;
    $('stat-unchanged').textContent = c.unchanged;
  }

  /* ---------- Diff table ---------- */

  function renderDiffTable(key) {
    // Header: Type | Key | ...columns | Changes
    diffThead.innerHTML = '';
    const hr = document.createElement('tr');
    ['Type', 'Key'].concat(unionCols, ['Changes']).forEach((h) => {
      const th = document.createElement('th');
      th.textContent = h;
      hr.appendChild(th);
    });
    diffThead.appendChild(hr);

    diffTbody.innerHTML = '';

    diffResults.forEach((r) => {
      const tr = document.createElement('tr');
      tr.className = 'row-' + r.type + (r.type === 'unchanged' ? ' hide-row' : '');

      // Type badge
      const tdType = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = 'diff-badge badge-' + r.type;
      badge.textContent = r.type;
      tdType.appendChild(badge);
      tr.appendChild(tdType);

      // Key
      const tdKey = document.createElement('td');
      tdKey.textContent = r.key;
      tr.appendChild(tdKey);

      // Data cells (show B/new values; for removed show A values)
      const src = r.type === 'removed' ? r.rowA : r.rowB;
      const changedCols = new Set(r.changes.map((c) => c.col));
      unionCols.forEach((col) => {
        const td = document.createElement('td');
        const val = cellStr(src ? src[col] : '');
        td.textContent = val === '' ? '∅' : val;
        if (r.type === 'changed' && changedCols.has(col)) {
          td.classList.add('cell-changed');
          const oldVal = r.rowA ? cellStr(r.rowA[col]) : '';
          td.title = 'was: ' + (oldVal === '' ? '∅' : oldVal);
          const oldLine = document.createElement('span');
          oldLine.className = 'cell-old';
          oldLine.textContent = 'was: ' + (oldVal === '' ? '∅' : oldVal);
          td.appendChild(oldLine);
        }
        tr.appendChild(td);
      });

      // Changes summary column
      const tdCh = document.createElement('td');
      tdCh.className = 'diff-changes';
      if (r.changes.length) {
        tdCh.textContent = r.changes.map((c) => c.col + ': "' + (c.a === '' ? '∅' : c.a) + '" → "' + (c.b === '' ? '∅' : c.b) + '"').join('; ');
      } else {
        tdCh.textContent = '—';
      }
      tr.appendChild(tdCh);

      diffTbody.appendChild(tr);
    });
  }

  /* ---------- Merge ---------- */

  function renderMerge(key) {
    const c = counts();
    const keep = keepRemoved.checked;

    // Base = all of B (already includes adds + updates)
    const mergedRows = csvB.rows.map((row) => {
      const obj = {};
      csvB.fields.forEach((f) => { obj[f] = row[f]; });
      return obj;
    });

    // Optionally append removed rows from A, mapped onto B's columns
    if (keep) {
      diffResults.forEach((r) => {
        if (r.type !== 'removed') return;
        const obj = {};
        csvB.fields.forEach((f) => { obj[f] = cellStr(r.rowA[f]); });
        mergedRows.push(obj);
      });
    }

    mergedCsvText = Papa.unparse({ fields: csvB.fields, data: mergedRows });
    mergePreview.value = mergedCsvText;

    // Diff report
    const reportRows = diffResults
      .filter((r) => r.type !== 'unchanged')
      .map((r) => ({
        key: r.key,
        change_type: r.type,
        changed_fields: r.changes.map((ch) => ch.col + ': "' + ch.a + '" → "' + ch.b + '"').join('; ')
      }));
    reportCsvText = Papa.unparse({
      fields: ['key', 'change_type', 'changed_fields'],
      data: reportRows
    });
  }

  /* ---------- Downloads ---------- */

  function download(filename, text) {
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* ---------- Events ---------- */

  wireDropZone(zoneA, fileAInput, 'a');
  wireDropZone(zoneB, fileBInput, 'b');

  compareBtn.addEventListener('click', compareCSVs);

  clearBtn.addEventListener('click', function () {
    csvA = null; csvB = null;
    diffResults = []; unionCols = [];
    mergedCsvText = ''; reportCsvText = '';
    fileAInput.value = ''; fileBInput.value = '';
    metaA.innerHTML = ''; metaB.innerHTML = '';
    keySelect.innerHTML = '<option value="">Load files to detect columns</option>';
    summary.hidden = true;
    diffSection.hidden = true;
    mergeSection.hidden = true;
    mergePreview.value = '';
    diffTbody.innerHTML = '';
    diffThead.innerHTML = '';
    hideError();
  });

  showUnchanged.addEventListener('change', function () {
    const show = this.checked;
    diffTbody.querySelectorAll('tr.row-unchanged').forEach((tr) => {
      tr.classList.toggle('hide-row', !show);
    });
  });

  keepRemoved.addEventListener('change', function () {
    if (csvA && csvB && diffResults.length) {
      const key = keySelect.value;
      renderMerge(key);
    }
  });

  downloadMergedBtn.addEventListener('click', function () {
    if (mergedCsvText) download('winarty-merged.csv', mergedCsvText);
  });

  downloadReportBtn.addEventListener('click', function () {
    if (reportCsvText) download('winarty-diff-report.csv', reportCsvText);
  });
})();
