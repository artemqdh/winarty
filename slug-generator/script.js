/* ===== Slug Generator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const input = $('slug-input');
  const output = $('slug-output');
  const separator = $('slug-separator');
  const lowercaseCb = $('slug-lowercase');
  const stopwordsCb = $('slug-stopwords');
  const status = $('status');

  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  // Exact slug logic provided by user — element IDs mapped to this page's IDs
  function generateSlug() {
    let text = input.value;
    if (!text) return;

    // 1. Lowercase
    if (lowercaseCb.checked) {
      text = text.toLowerCase();
    }

    // 2. Normalize accents (é -> e)
    text = text.normalize('NFD').replace(/[̀-ͯ]/g, '');

    // 3. Replace ALL punctuation and special characters with a space
    // This turns "Pasta! (2026" into "Pasta  2026"
    text = text.replace(/[^a-z0-9\s]/gi, ' ');

    // 4. Split into an array of words, filtering out extra spaces
    let words = text.split(/\s+/).filter(word => word.length > 0);

    // 5. Remove stop words if the checkbox is checked
    if (stopwordsCb.checked) {
      const stopWords = ['a', 'an', 'the', 'for', 'and', 'or', 'in', 'on', 'at', 'to', 'of', 'is', 'are', 'with', 'by'];
      words = words.filter(word => !stopWords.includes(word));
    }

    // 6. Get the chosen separator (Hyphen, Underscore, or None)
    let sep = separator.value;
    // (value is '-', '_', or '')

    // 7. Join the words and clean up any double separators
    let slug = words.join(sep);
    if (sep !== '') {
      let regex = new RegExp(sep + sep + '+', 'g');
      slug = slug.replace(regex, sep);
    }

    // 8. Output to the screen
    output.value = slug;
    setStatus(slug ? 'Slug generated!' : 'Result is empty — try different options.', slug ? 'is-success' : 'is-error');
  }

  function generate() {
    const raw = input.value;
    if (!raw.trim()) {
      output.value = '';
      setStatus('Please enter some text first.', 'is-error');
      return;
    }
    generateSlug();
  }

  $('btn-generate').addEventListener('click', generate);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); generate(); }
  });

  /* ---------- Copy Slug ---------- */
  $('btn-copy').addEventListener('click', function () {
    const text = output.value;
    if (!text) {
      setStatus('Nothing to copy — generate a slug first.', 'is-error');
      return;
    }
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

  /* ---------- Clear ---------- */
  $('btn-clear').addEventListener('click', () => {
    input.value = '';
    output.value = '';
    lowercaseCb.checked = true;
    stopwordsCb.checked = true;
    separator.value = '-';
    setStatus('', '');
    input.focus();
  });
})();
