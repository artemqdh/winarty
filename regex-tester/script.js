/* ===== Regex Tester — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const MAX_MATCHES = 1000;   // safety cap for pathological patterns
  const MAX_CHIPS = 100;      // matches shown as chips

  const FLAG_IDS = ['g', 'i', 'm', 's', 'u', 'y'];

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getFlags() {
    return FLAG_IDS.filter((f) => $( 'flag-' + f ).checked).join('');
  }

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* Collect all matches with a safe exec loop (forces 'g' for full scan,
     advances lastIndex on zero-length matches to avoid infinite loops). */
  function findMatches(pattern, flags, text) {
    const iterFlags = flags.includes('g') ? flags : flags + 'g';
    const iter = new RegExp(pattern, iterFlags);
    const matches = [];
    let m;
    let guard = 0;
    while ((m = iter.exec(text)) !== null) {
      matches.push({ text: m[0], index: m.index });
      if (m[0] === '') iter.lastIndex += 1;
      if (matches.length >= MAX_MATCHES || ++guard > 200000) break;
    }
    return matches;
  }

  /* Build highlighted HTML: escape the original string segment-by-segment
     so user input can never inject markup. */
  function buildHighlight(text, matches) {
    let html = '';
    let last = 0;
    for (const m of matches) {
      if (m.text === '') continue; // zero-length matches render nothing
      if (m.index < last) continue; // skip overlaps defensively
      html += escapeHtml(text.slice(last, m.index));
      html += '<mark>' + escapeHtml(m.text) + '</mark>';
      last = m.index + m.text.length;
    }
    html += escapeHtml(text.slice(last));
    return html;
  }

  function runTest() {
    const pattern = $('pattern-input').value;
    const text = $('test-input').value;
    const flags = getFlags();
    const results = $('results-wrap');

    if (!pattern) {
      results.hidden = true;
      $('pattern-input').classList.remove('is-invalid');
      setStatus('Enter a regular expression to test.', '');
      return;
    }

    let regex;
    try {
      regex = new RegExp(pattern, flags);
      $('pattern-input').classList.remove('is-invalid');
    } catch (e) {
      results.hidden = true;
      $('pattern-input').classList.add('is-invalid');
      setStatus('Invalid Regular Expression: ' + e.message, 'is-error');
      return;
    }

    if (!text) {
      results.hidden = true;
      setStatus('Paste or type a test string to see matches.', '');
      return;
    }

    const matches = findMatches(pattern, flags, text);

    /* Match count */
    $('match-count').textContent = matches.length === 0
      ? 'No matches found.'
      : matches.length + (matches.length === 1 ? ' match found' : ' matches found') +
        (matches.length >= MAX_MATCHES ? ' (showing first ' + MAX_MATCHES + ')' : '');

    /* Match chips */
    const list = $('match-list');
    list.innerHTML = '';
    const shown = matches.slice(0, MAX_CHIPS);
    for (const m of shown) {
      const chip = document.createElement('span');
      chip.className = 'match-chip';
      chip.textContent = m.text === '' ? '(empty match)' : m.text;
      list.appendChild(chip);
    }
    if (matches.length > MAX_CHIPS) {
      const more = document.createElement('span');
      more.className = 'match-more';
      more.textContent = '+' + (matches.length - MAX_CHIPS) + ' more';
      list.appendChild(more);
    }

    /* Highlighted text */
    $('highlight-box').innerHTML = buildHighlight(text, matches);

    results.hidden = false;
    setStatus('', '');
  }

  /* Debounced live updates */
  let timer = null;
  function scheduleRun() {
    clearTimeout(timer);
    timer = setTimeout(runTest, 250);
  }

  /* Events */
  $('pattern-input').addEventListener('input', scheduleRun);
  $('test-input').addEventListener('input', scheduleRun);
  FLAG_IDS.forEach((f) => $('flag-' + f).addEventListener('change', runTest));
  $('test-btn').addEventListener('click', runTest);

  $('clear-btn').addEventListener('click', () => {
    $('pattern-input').value = '';
    $('test-input').value = '';
    $('pattern-input').classList.remove('is-invalid');
    $('results-wrap').hidden = true;
    setStatus('', '');
  });

  /* Preset patterns */
  document.querySelectorAll('.preset-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $('pattern-input').value = chip.dataset.pattern;
      if (!$('flag-g').checked) $('flag-g').checked = true;
      runTest();
      $('pattern-input').focus();
    });
  });

  /* Initial state */
  runTest();
})();
