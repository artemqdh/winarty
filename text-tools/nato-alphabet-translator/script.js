/* ===== NATO Alphabet Translator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const NATO = {
    A: 'Alpha', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot',
    G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima',
    M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo',
    S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey',
    X: 'X-ray', Y: 'Yankee', Z: 'Zulu'
  };

  /* Reverse lookup: lowercase NATO word -> letter */
  const NATO_TO_LETTER = {};
  for (const letter of Object.keys(NATO)) {
    NATO_TO_LETTER[NATO[letter].toLowerCase()] = letter;
  }

  let mode = 'to-nato';

  function toNato(text) {
    /* Letters become code words separated by spaces; spaces and
       punctuation pass through untouched. */
    let out = '';
    for (const ch of text.toUpperCase()) {
      if (NATO[ch]) {
        if (out && !out.endsWith(' ')) out += ' ';
        out += NATO[ch];
      } else {
        out += ch;
      }
    }
    return out.replace(/[ \t]+/g, ' ').trim();
  }

  function toText(text) {
    return text
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => NATO_TO_LETTER[word.toLowerCase()] || '?')
      .join(' ');
  }

  function translate() {
    const input = $('input-text').value;
    $('output-text').value = mode === 'to-nato' ? toNato(input) : toText(input);
    $('copy-btn').disabled = $('output-text').value.length === 0;
  }

  /* Mode tabs */
  document.querySelectorAll('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.mode-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      mode = tab.dataset.mode;
      $('input-label').textContent = mode === 'to-nato' ? 'Input Text' : 'Input NATO Words';
      $('input-text').placeholder = mode === 'to-nato'
        ? 'Type or paste your text here…'
        : 'e.g. Hotel Echo Lima Lima Oscar';
      translate();
    });
  });

  $('translate-btn').addEventListener('click', translate);
  $('input-text').addEventListener('input', translate);

  $('clear-btn').addEventListener('click', () => {
    $('input-text').value = '';
    $('output-text').value = '';
    $('copy-btn').disabled = true;
    $('input-text').focus();
  });

  $('copy-btn').addEventListener('click', async () => {
    const text = $('output-text').value;
    if (!text) return;
    const btn = $('copy-btn');
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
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

  /* Build the reference chart */
  const grid = $('nato-grid');
  for (const letter of Object.keys(NATO)) {
    const cell = document.createElement('div');
    cell.className = 'nato-cell';
    cell.innerHTML =
      '<span class="nato-letter">' + letter + '</span>' +
      '<span class="nato-word">' + NATO[letter] + '</span>';
    grid.appendChild(cell);
  }

  translate();
})();
