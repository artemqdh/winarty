/* ===== Spreadsheet to Invoice Generator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const dropZone = $('drop-zone');
  const fileInput = $('file-input');
  const fileMeta = $('file-meta');
  const errorBanner = $('error-banner');
  const mappingSection = $('mapping-section');
  const detailsSection = $('details-section');
  const previewWrap = $('preview-wrap');
  const previewTable = $('preview-table');
  const mapClient = $('map-client');
  const mapItem = $('map-item');
  const mapQty = $('map-qty');
  const mapPrice = $('map-price');
  const invNumber = $('inv-number');
  const invDate = $('inv-date');
  const invCompany = $('inv-company');
  const invClient = $('inv-client');
  const generateBtn = $('generate-btn');

  let sheetData = null; // { headers: [], rows: [ {header: value, ...} ] }

  /* ---------- Errors ---------- */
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

  /* ---------- File parsing (SheetJS) ---------- */

  function parseSpreadsheet(file) {
    return file.arrayBuffer().then((buf) => {
      if (typeof XLSX === 'undefined') throw new Error('Spreadsheet library failed to load. Check your connection and reload.');
      const wb = XLSX.read(buf, { type: 'array' });
      if (!wb.SheetNames || !wb.SheetNames.length) throw new Error('The file contains no worksheets.');
      const ws = wb.Sheets[wb.SheetNames[0]];
      const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      if (!aoa.length) throw new Error('The spreadsheet is empty.');
      const headers = aoa[0].map((h) => String(h === undefined || h === null ? '' : h).trim());
      if (!headers.some((h) => h !== '')) throw new Error('The first row appears empty — the tool expects a header row.');
      const rows = [];
      for (let i = 1; i < aoa.length; i++) {
        const arr = aoa[i];
        const obj = {};
        let hasValue = false;
        headers.forEach((h, idx) => {
          const v = arr[idx];
          obj[h] = v === undefined || v === null ? '' : v;
          if (String(obj[h]).trim() !== '') hasValue = true;
        });
        if (hasValue) rows.push(obj);
      }
      if (!rows.length) throw new Error('The spreadsheet has headers but no data rows.');
      return { headers: headers, rows: rows };
    });
  }

  /* ---------- Column mapping ---------- */

  function guessMapping(headers, keywords) {
    const lower = headers.map((h) => h.toLowerCase());
    for (const kw of keywords) {
      const hit = lower.findIndex((h) => h === kw || h.indexOf(kw) !== -1);
      if (hit !== -1) return headers[hit];
    }
    return '';
  }

  function populateMappingSelects(headers) {
    [mapClient, mapItem, mapQty, mapPrice].forEach((sel) => {
      const keepNone = sel === mapClient;
      sel.innerHTML = (keepNone ? '<option value="">— none —</option>' : '<option value="">— select —</option>') +
        headers.map((h) => '<option value="' + h.replace(/"/g, '&quot;') + '">' + h + '</option>').join('');
    });
    mapClient.value = guessMapping(headers, ['client', 'customer', 'company', 'bill to', 'client name']);
    mapItem.value = guessMapping(headers, ['item', 'description', 'product', 'service', 'task', 'name']);
    mapQty.value = guessMapping(headers, ['qty', 'quantity', 'count', 'hours', 'units']);
    mapPrice.value = guessMapping(headers, ['price', 'rate', 'cost', 'amount', 'unit price', 'fee']);
  }

  /* ---------- Preview ---------- */

  function num(v) {
    const n = parseFloat(String(v).replace(/[$,\s]/g, ''));
    return isNaN(n) ? 0 : n;
  }

  function fmtMoney(n) {
    return '$' + n.toFixed(2);
  }

  function renderPreview() {
    if (!sheetData) return;
    const itemCol = mapItem.value, qtyCol = mapQty.value, priceCol = mapPrice.value, clientCol = mapClient.value;
    if (!itemCol || !qtyCol || !priceCol) { previewWrap.hidden = true; return; }

    const cols = [];
    if (clientCol) cols.push({ label: clientCol, get: (r) => r[clientCol] });
    cols.push({ label: itemCol, get: (r) => r[itemCol] });
    cols.push({ label: qtyCol + ' ×', get: (r) => r[qtyCol] });
    cols.push({ label: priceCol, get: (r) => fmtMoney(num(r[priceCol])) });
    cols.push({ label: 'Total', get: (r) => fmtMoney(num(r[qtyCol]) * num(r[priceCol])) });

    previewTable.innerHTML = '';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    cols.forEach((c) => {
      const th = document.createElement('th');
      th.textContent = c.label;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    previewTable.appendChild(thead);

    const tbody = document.createElement('tbody');
    sheetData.rows.slice(0, 5).forEach((r) => {
      const tr = document.createElement('tr');
      cols.forEach((c) => {
        const td = document.createElement('td');
        td.textContent = String(c.get(r) === undefined || c.get(r) === null ? '' : c.get(r));
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    previewTable.appendChild(tbody);
    previewWrap.hidden = false;
  }

  /* ---------- PDF generation ---------- */

  function generatePDF() {
    if (typeof XLSX === 'undefined' || !window.jspdf || typeof window.jspdf.jsPDF !== 'function') {
      showError('PDF libraries failed to load. Check your connection and reload.');
      return;
    }
    const itemCol = mapItem.value, qtyCol = mapQty.value, priceCol = mapPrice.value, clientCol = mapClient.value;
    if (!itemCol || !qtyCol || !priceCol) {
      showError('Please map the Item Description, Quantity, and Unit Price columns first.');
      return;
    }

    // Build line items
    const items = [];
    sheetData.rows.forEach((r) => {
      const desc = String(r[itemCol] === undefined ? '' : r[itemCol]).trim();
      const qty = num(r[qtyCol]);
      const price = num(r[priceCol]);
      if (!desc && qty === 0 && price === 0) return; // skip empty rows
      if (!desc) return; // item description is required per row
      items.push({
        desc: desc,
        qty: qty,
        price: price,
        total: qty * price,
        client: clientCol ? String(r[clientCol] === undefined ? '' : r[clientCol]).trim() : ''
      });
    });
    if (!items.length) {
      showError('No valid line items found — check your column mapping.');
      return;
    }

    const grandTotal = items.reduce((s, it) => s + it.total, 0);
    const invNum = (invNumber.value || 'INV-001').trim();
    const dateStr = invDate.value ? new Date(invDate.value + 'T00:00:00').toLocaleDateString() : new Date().toLocaleDateString();
    const company = invCompany.value.trim();
    const clientOverride = invClient.value.trim();
    const uniqueClients = Array.from(new Set(items.map((i) => i.client).filter(Boolean)));
    const billTo = clientOverride || (uniqueClients.length ? uniqueClients.join(', ') : '');

    hideError();

    const doc = new window.jspdf.jsPDF();
    const pageW = doc.internal.pageSize.getWidth();

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(30);
    doc.text(company || 'INVOICE', 14, 20);
    doc.setFontSize(20);
    doc.text('INVOICE', pageW - 14, 20, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(90);
    let y = 30;
    doc.text('Invoice #: ' + invNum, 14, y); y += 6;
    doc.text('Date: ' + dateStr, 14, y); y += 6;
    if (company) { doc.text('From: ' + company, 14, y); y += 6; }
    if (billTo) { doc.text('Bill To: ' + billTo, 14, y); y += 6; }

    // Line items table
    const body = items.map((it) => [
      it.desc,
      String(it.qty),
      fmtMoney(it.price),
      fmtMoney(it.total)
    ]);

    doc.autoTable({
      startY: Math.max(y + 8, 60),
      head: [['Item', 'Qty', 'Unit Price', 'Total']],
      body: body,
      foot: [['', '', 'Grand Total', fmtMoney(grandTotal)]],
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [51, 65, 85], textColor: 255, fontStyle: 'bold' },
      footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
      columnStyles: {
        1: { halign: 'right' },
        2: { halign: 'right' },
        3: { halign: 'right' }
      },
      margin: { left: 14, right: 14 }
    });

    const safeNum = invNum.replace(/[^\w\-]+/g, '_');
    doc.save('invoice-' + safeNum + '.pdf');
  }

  /* ---------- Events ---------- */

  function handleFile(file) {
    if (!file) return;
    if (!/\.(csv|xls|xlsx)$/i.test(file.name)) {
      showError('Please choose a .csv, .xls, or .xlsx file.');
      return;
    }
    fileMeta.innerHTML = '';
    parseSpreadsheet(file).then((data) => {
      sheetData = data;
      hideError();
      fileMeta.innerHTML = '<span class="meta-name"></span> — ' + data.rows.length + ' rows · ' + data.headers.length + ' columns detected';
      fileMeta.querySelector('.meta-name').textContent = file.name;
      populateMappingSelects(data.headers);
      mappingSection.hidden = false;
      detailsSection.hidden = false;
      renderPreview();
      if (!invDate.value) invDate.value = new Date().toISOString().slice(0, 10);
    }).catch((err) => {
      showError(err.message || 'Could not read the file.');
    });
  }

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
    if (f) handleFile(f);
  });
  fileInput.addEventListener('change', function () {
    if (fileInput.files && fileInput.files[0]) handleFile(fileInput.files[0]);
    fileInput.value = '';
  });

  [mapClient, mapItem, mapQty, mapPrice].forEach((sel) => {
    sel.addEventListener('change', renderPreview);
  });

  generateBtn.addEventListener('click', generatePDF);
})();
