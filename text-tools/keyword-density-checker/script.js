/* ===== Keyword Density Checker — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const input = $('kd-input');
  const ngramSelect = $('kd-ngram');
  const status = $('status');
  const resultsWrap = $('results-wrap');
  const resultsBody = $('results-body');

  const STOP_WORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'at',
    'by', 'for', 'with', 'about', 'against', 'between', 'into', 'through',
    'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down',
    'in', 'out', 'on', 'off', 'over', 'under', 'again', 'further', 'once',
    'here', 'there', 'all', 'any', 'both', 'each', 'few', 'more', 'most',
    'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
    'so', 'than', 'too', 'very', 'can', 'will', 'just', 'should', 'now',
    'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he', 'him', 'his', 'she',
    'her', 'it', 'its', 'they', 'them', 'their', 'this', 'that', 'these',
    'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have',
    'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'would', 'could',
    'ought', 'of', 'as',
  ]);

  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function cleanWords(text) {
    return text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]+/gu, ' ') // strip punctuation
      .split(/\s+/)
      .filter((w) => w.length > 0 && !STOP_WORDS.has(w));
  }

  function analyze() {
    const raw = input.value;
    if (!raw.trim()) {
      resultsWrap.hidden = true;
      resultsBody.innerHTML = '';
      setStatus('Please paste some text to analyze first.', 'is-error');
      return;
    }

    const n = parseInt(ngramSelect.value, 10);
    const words = cleanWords(raw);

    if (!words.length) {
      resultsWrap.hidden = true;
      resultsBody.innerHTML = '';
      setStatus('No analyzable words found — the text may be all stop words.', 'is-error');
      return;
    }

    const total = words.length;
    const counts = new Map();

    for (let i = 0; i <= total - n; i++) {
      const phrase = words.slice(i, i + n).join(' ');
      counts.set(phrase, (counts.get(phrase) || 0) + 1);
    }

    const rows = [...counts.entries()]
      .map(([phrase, count]) => ({
        phrase,
        count,
        density: (count / total) * 100,
      }))
      .sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase))
      .slice(0, 20);

    resultsBody.innerHTML = '';
    if (!rows.length) {
      resultsWrap.hidden = true;
      setStatus('No phrases found to analyze.', 'is-error');
      return;
    }

    rows.forEach((r) => {
      const tr = document.createElement('tr');
      const tdPhrase = document.createElement('td');
      tdPhrase.className = 'phrase';
      tdPhrase.textContent = r.phrase;
      const tdCount = document.createElement('td');
      tdCount.className = 'num';
      tdCount.textContent = r.count;
      const tdDensity = document.createElement('td');
      tdDensity.className = 'num';
      tdDensity.textContent = r.density.toFixed(2) + '%';
      tr.appendChild(tdPhrase);
      tr.appendChild(tdCount);
      tr.appendChild(tdDensity);
      resultsBody.appendChild(tr);
    });

    resultsWrap.hidden = false;
    setStatus(
      `Analyzed ${total.toLocaleString()} words — showing top ${rows.length} ${n}-word phrase${n > 1 ? 's' : ''}.`,
      'is-success'
    );
  }

  $('btn-analyze').addEventListener('click', analyze);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) analyze();
  });

  /* ---------- Clear ---------- */
  $('btn-clear').addEventListener('click', () => {
    input.value = '';
    ngramSelect.value = '1';
    resultsWrap.hidden = true;
    resultsBody.innerHTML = '';
    setStatus('', '');
    input.focus();
  });
})();
