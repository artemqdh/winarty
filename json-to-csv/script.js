/* ===== JSON to CSV Converter — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  /* Escape a CSV field: wrap in quotes if it contains comma, quote,
     newline or carriage return; double internal quotes. */
  function csvEscape(value) {
    const str = String(value);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  /* Normalize a cell value: objects/arrays become compact JSON,
     null/undefined become empty strings. */
  function cellValue(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') return JSON.stringify(v);
    return v;
  }

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function setDownloadEnabled(on) {
    $('download-btn').disabled = !on;
    $('copy-btn').disabled = !on;
  }

  function convert() {
    const input = $('json-input').value;
    const output = $('csv-output');

    if (!input.trim()) {
      output.value = '';
      setDownloadEnabled(false);
      setStatus('Paste a JSON array of objects first.', 'is-error');
      return;
    }

    let data;
    try {
      data = JSON.parse(input);
    } catch (e) {
      output.value = '';
      setDownloadEnabled(false);
      setStatus('Invalid JSON: ' + e.message, 'is-error');
      return;
    }

    if (!Array.isArray(data) || data.length === 0) {
      output.value = '';
      setDownloadEnabled(false);
      setStatus('Input must be a non-empty JSON array of objects.', 'is-error');
      return;
    }

    if (!data.every((item) => item !== null && typeof item === 'object' && !Array.isArray(item))) {
      output.value = '';
      setDownloadEnabled(false);
      setStatus('Input must be an array of objects (e.g. [{"name":"John"}]).', 'is-error');
      return;
    }

    /* Collect unique headers across all objects, in first-seen order */
    const headers = [];
    const seen = new Set();
    for (const obj of data) {
      for (const key of Object.keys(obj)) {
        if (!seen.has(key)) {
          seen.add(key);
          headers.push(key);
        }
      }
    }

    if (headers.length === 0) {
      output.value = '';
      setDownloadEnabled(false);
      setStatus('The array contains no object keys to convert.', 'is-error');
      return;
    }

    const rows = [headers.map(csvEscape).join(',')];
    for (const obj of data) {
      rows.push(headers.map((h) => csvEscape(cellValue(obj[h]))).join(','));
    }

    const csv = rows.join('\n');
    output.value = csv;
    setDownloadEnabled(true);
    setStatus(`Converted ${data.length} row${data.length === 1 ? '' : 's'} × ${headers.length} column${headers.length === 1 ? '' : 's'}.`, 'is-success');
  }

  $('convert-btn').addEventListener('click', convert);

  $('clear-btn').addEventListener('click', () => {
    $('json-input').value = '';
    $('csv-output').value = '';
    setDownloadEnabled(false);
    setStatus('', '');
  });

  $('download-btn').addEventListener('click', () => {
    const csv = $('csv-output').value;
    if (!csv) return;
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }); // ﻿ = UTF-8 BOM so Excel detects encoding
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'winarty-data.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  $('copy-btn').addEventListener('click', async () => {
    const csv = $('csv-output').value;
    if (!csv) return;
    const btn = $('copy-btn');
    try {
      await navigator.clipboard.writeText(csv);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = csv;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (err) { /* give up */ }
      document.body.removeChild(ta);
    }
    const original = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = original; }, 1500);
  });
})();
