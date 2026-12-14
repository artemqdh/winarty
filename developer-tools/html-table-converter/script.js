/* ===== HTML Table to Markdown & CSV Converter — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const htmlInput = $('html-input');
  const output = $('output');
  const convertBtn = $('convert-btn');
  const clearBtn = $('clear-btn');
  const copyBtn = $('copy-btn');
  const downloadBtn = $('download-btn');
  const errorBanner = $('error-banner');
  const btnMd = $('btn-markdown');
  const btnCsv = $('btn-csv');

  let selectedFormat = 'markdown';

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
    output.value = '';
  }

  function hideError() {
    errorBanner.classList.remove('is-visible');
    errorBanner.innerHTML = '';
  }

  function setFormat(format) {
    selectedFormat = format;
    if (format === 'csv') {
      btnCsv.classList.add('active');
      btnMd.classList.remove('active');
    } else {
      btnMd.classList.add('active');
      btnCsv.classList.remove('active');
    }
    // Reconvert if there is already output and input
    if (htmlInput.value.trim() && output.value.trim()) {
      runConversion();
    }
  }

  function runConversion() {
    const html = htmlInput.value.trim();
    if (!html) {
      showError('Please enter HTML input.');
      return;
    }

    // Parse HTML using DOMParser (secure, no innerHTML)
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const table = doc.querySelector('table');

    if (!table) {
      showError('No valid HTML table found in the input.');
      return;
    }

    hideError();

    // Extract data
    const rows = table.querySelectorAll('tr');
    const data = [];

    rows.forEach(row => {
      const cells = row.querySelectorAll('th, td');
      const rowData = [];
      cells.forEach(cell => {
        rowData.push(cell.textContent.trim());
      });
      if (rowData.length > 0) {
        data.push(rowData);
      }
    });

    if (data.length === 0) {
      showError('Table is empty or has no data.');
      return;
    }

    // Generate output based on format
    let result = '';
    if (selectedFormat === 'markdown') {
      result = convertToMarkdown(data);
    } else {
      result = convertToCSV(data);
    }

    output.value = result;
  }

  convertBtn.addEventListener('click', runConversion);

  clearBtn.addEventListener('click', function() {
    htmlInput.value = '';
    output.value = '';
    hideError();
  });

  copyBtn.addEventListener('click', function() {
    const text = output.value;
    if (!text) return;

    const done = () => {
      const original = this.textContent;
      this.textContent = 'Copied!';
      setTimeout(() => { this.textContent = original; }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  });

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* give up */ }
    document.body.removeChild(ta);
    done();
  }

  downloadBtn.addEventListener('click', function() {
    const text = output.value;
    if (!text) return;

    const extension = selectedFormat === 'markdown' ? 'md' : 'csv';
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'table-output.' + extension;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  function convertToMarkdown(data) {
    if (data.length === 0) return '';

    let markdown = '';

    // Header row
    const header = data[0];
    markdown += '| ' + header.join(' | ') + ' |\n';

    // Separator row
    markdown += '| ' + header.map(() => '---').join(' | ') + ' |\n';

    // Data rows
    for (let i = 1; i < data.length; i++) {
      markdown += '| ' + data[i].join(' | ') + ' |\n';
    }

    return markdown;
  }

  function convertToCSV(data) {
    if (data.length === 0) return '';

    const csvRows = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i].map(cell => escapeCSVCell(cell));
      csvRows.push(row.join(','));
    }

    return csvRows.join('\n');
  }

  function escapeCSVCell(cell) {
    if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
      return '"' + cell.replace(/"/g, '""') + '"';
    }
    return cell;
  }

  // Wire format toggle buttons
  btnMd.addEventListener('click', function() { setFormat('markdown'); });
  btnCsv.addEventListener('click', function() { setFormat('csv'); });

  // Default state on load
  setFormat('markdown');
})();
