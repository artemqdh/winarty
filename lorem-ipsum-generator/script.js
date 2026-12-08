/* ===== Lorem Ipsum Generator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const countInput = $('lorem-count');
  const typeSelect = $('lorem-type');
  const classicCb = $('lorem-classic');
  const output = $('lorem-output');
  const status = $('status');
  const errorBanner = $('error-banner');

  /* ---------- Word bank ---------- */
  const LOREM_WORDS = [
    'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
    'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
    'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
    'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
    'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
    'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur',
    'sint', 'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui',
    'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'perspiciatis',
    'unde', 'omnis', 'iste', 'natus', 'error', 'voluptatem', 'accusantium',
    'doloremque', 'laudantium', 'totam', 'rem', 'aperiam', 'eaque', 'ipsa',
    'quae', 'ab', 'illo', 'inventore', 'veritatis', 'quasi', 'architecto',
    'beatae', 'vitae', 'dicta', 'explicabo', 'nemo', 'enim', 'ipsam', 'voluptatem',
    'quia', 'voluptas', 'aspernatur', 'aut', 'odit', 'fugit', 'consequuntur',
    'magni', 'dolores', 'eos', 'ratione', 'sequi', 'nesciunt', 'neque', 'porro',
    'quisquam', 'dolorem', 'adipisci', 'numquam', 'eius', 'modi', 'tempora',
    'incidunt', 'magnam', 'quaerat', 'minima', 'nostrum', 'maxime', 'fugiat',
  ];

  const CLASSIC_START =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor ' +
    'incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis ' +
    'nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';

  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function randomWord() { return rand(LOREM_WORDS); }

  function randomSentence() {
    const len = 8 + Math.floor(Math.random() * 10); // 8-17 words
    const words = [];
    for (let i = 0; i < len; i++) words.push(randomWord());
    return words.join(' ').replace(/^./, (c) => c.toUpperCase()) + '.';
  }

  function randomParagraph() {
    const sentences = 4 + Math.floor(Math.random() * 3); // 4-6 sentences
    const parts = [];
    for (let i = 0; i < sentences; i++) parts.push(randomSentence());
    return parts.join(' ');
  }

  /* ---------- UI helpers ---------- */
  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function showError(message) {
    errorBanner.innerHTML = '';
    const detail = document.createElement('span');
    detail.textContent = message;
    errorBanner.appendChild(detail);
    errorBanner.classList.add('is-visible');
  }

  function hideError() {
    errorBanner.classList.remove('is-visible');
    errorBanner.innerHTML = '';
  }

  /* ---------- Generate ---------- */
  function generate() {
    const n = parseInt(countInput.value, 10);
    if (isNaN(n) || n < 1 || n > 500) {
      output.value = '';
      hideError();
      showError('Please enter a number between 1 and 500.');
      setStatus('', '');
      return;
    }

    hideError();
    const type = typeSelect.value;
    const useClassic = classicCb.checked;
    const parts = [];

    if (type === 'words') {
      const words = [];
      for (let i = 0; i < n; i++) words.push(randomWord());
      let text = words.join(' ');
      if (useClassic) text = CLASSIC_START + ' ' + text;
      output.value = text;
    } else if (type === 'sentences') {
      const sents = [];
      for (let i = 0; i < n; i++) sents.push(randomSentence());
      let text = sents.join(' ');
      if (useClassic) text = CLASSIC_START + ' ' + text;
      output.value = text;
    } else { // paragraphs
      const paras = [];
      for (let i = 0; i < n; i++) paras.push(randomParagraph());
      let text = paras.join('\n\n');
      if (useClassic) text = CLASSIC_START + '\n\n' + text;
      output.value = text;
    }

    const wc = output.value.trim().split(/\s+/).length;
    setStatus(`Generated ${type} — ${wc.toLocaleString()} words.`, 'is-success');
  }

  $('btn-generate').addEventListener('click', generate);
  countInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') generate();
  });

  /* ---------- Copy ---------- */
  $('btn-copy').addEventListener('click', function () {
    const text = output.value;
    if (!text) {
      setStatus('Nothing to copy — generate some text first.', 'is-error');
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
    countInput.value = '3';
    typeSelect.value = 'paragraphs';
    classicCb.checked = true;
    output.value = '';
    hideError();
    setStatus('', '');
  });
})();
