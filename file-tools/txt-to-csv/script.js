/* ===== Winarty TXT to CSV — 100% client-side ===== */
'use strict';

const toolCard = document.getElementById('tool-card');
const txtInput = document.getElementById('txt-input');
const delimiterSelect = document.getElementById('delimiter-select');
const loadFileBtn = document.getElementById('load-file-btn');
const fileInput = document.getElementById('file-input');
const convertBtn = document.getElementById('convert-btn');
const clearBtn = document.getElementById('clear-btn');
const convertStatus = document.getElementById('convert-status');
const outputWrap = document.getElementById('output-wrap');
const csvOutput = document.getElementById('csv-output');
const copyBtn = document.getElementById('copy-btn');
const downloadBtn = document.getElementById('download-btn');

let csvText = '';
let sourceFileName = '';

function showStatus(msg, isError) {
  convertStatus.textContent = msg || '';
  convertStatus.classList.add('visible');
  convertStatus.classList.toggle('error', !!isError);
}

function hideStatus() {
  convertStatus.classList.remove('visible', 'error');
  convertStatus.textContent = '';
}

/* RFC-4180 CSV field escaping */
function csvEscape(field) {
  const s = String(field ?? '');
  if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

function txtToCsv(text, delimiter) {
  const rows = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (!rows.length) return '';

  // Space delimiter: collapse runs of whitespace so columns split cleanly
  const splitRe = delimiter === ' ' ? /\s+/ : null;

  return rows
    .map((line) => {
      const cells = splitRe ? line.trim().split(splitRe) : line.split(delimiter);
      return cells.map(csvEscape).join(',');
    })
    .join('\n');
}

function updateConvertState() {
  const hasText = txtInput.value.trim().length > 0;
  convertBtn.disabled = !hasText;
}

function convert() {
  const text = txtInput.value;
  if (!text.trim()) return;
  const delimiter = delimiterSelect.value;
  csvText = txtToCsv(text, delimiter);

  if (!csvText.trim()) {
    showStatus('No rows found — check that your text has at least one non-empty line.', true);
    return;
  }

  csvOutput.value = csvText;
  outputWrap.hidden = false;
  const rows = csvText.split('\n').length;
  showStatus(`Converted ${rows} row${rows === 1 ? '' : 's'} to CSV.`);
  convertStatus.classList.remove('error');
  convertStatus.classList.add('visible');
}

function loadTextFile(file) {
  if (!file) return;
  const isTxt = /\.txt$/i.test(file.name) || file.type === 'text/plain' || file.type === '';
  if (!isTxt) {
    showStatus('Please choose a .txt file.', true);
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    txtInput.value = String(reader.result || '');
    sourceFileName = file.name.replace(/\.txt$/i, '');
    updateConvertState();
    hideStatus();
    showStatus(`Loaded ${file.name} — click Convert to CSV.`);
    convertStatus.classList.remove('error');
    convertStatus.classList.add('visible');
  };
  reader.onerror = () => showStatus('Could not read that file.', true);
  reader.readAsText(file);
}

async function copyCsv() {
  if (!csvText) return;
  try {
    await navigator.clipboard.writeText(csvText);
    copyBtn.textContent = 'Copied!';
  } catch {
    csvOutput.select();
    document.execCommand('copy');
    copyBtn.textContent = 'Copied!';
  }
  setTimeout(() => { copyBtn.textContent = 'Copy CSV'; }, 1500);
}

function downloadCsv() {
  if (!csvText) return;
  const base = sourceFileName || 'converted';
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${base}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function clearAll() {
  txtInput.value = '';
  csvText = '';
  sourceFileName = '';
  outputWrap.hidden = true;
  csvOutput.value = '';
  fileInput.value = '';
  updateConvertState();
  hideStatus();
  txtInput.focus();
}

/* ===== Events ===== */
txtInput.addEventListener('input', () => { updateConvertState(); outputWrap.hidden = true; });
delimiterSelect.addEventListener('change', () => { outputWrap.hidden = true; });
loadFileBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => { if (fileInput.files[0]) loadTextFile(fileInput.files[0]); fileInput.value = ''; });
convertBtn.addEventListener('click', convert);
clearBtn.addEventListener('click', clearAll);
copyBtn.addEventListener('click', copyCsv);
downloadBtn.addEventListener('click', downloadCsv);

/* Drag & drop .txt files anywhere on the tool card */
['dragenter', 'dragover'].forEach((evt) =>
  toolCard.addEventListener(evt, (e) => {
    if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) {
      e.preventDefault();
      toolCard.classList.add('drag-over');
    }
  })
);
['dragleave', 'drop'].forEach((evt) =>
  toolCard.addEventListener(evt, (e) => {
    e.preventDefault();
    toolCard.classList.remove('drag-over');
  })
);
toolCard.addEventListener('drop', (e) => {
  const file = e.dataTransfer.files && e.dataTransfer.files[0];
  if (file) loadTextFile(file);
});
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', (e) => e.preventDefault());

updateConvertState();
