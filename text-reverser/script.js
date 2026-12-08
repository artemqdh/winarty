/* ===== Text Reverser & Palindrome Checker — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  let mode = 'chars';

  const REVERSE_FNS = {
    chars: (t) => t.split('').reverse().join(''),
    words: (t) => t.split(' ').reverse().join(' '),
    lines: (t) => t.split('\n').reverse().join('\n')
  };

  function update() {
    const text = $('input-text').value;
    $('output-text').value = REVERSE_FNS[mode](text);
    $('copy-btn').disabled = $('output-text').value.length === 0;
    updatePalindrome();
  }

  function updatePalindrome() {
    const box = $('pal-result');
    if (!$('pal-check').checked) {
      box.hidden = true;
      box.textContent = '';
      box.className = 'pal-result';
      return;
    }

    const text = $('input-text').value;
    const clean = text.toLowerCase().replace(/[^a-z0-9]/g, '');

    if (clean.length < 2) {
      box.hidden = false;
      box.textContent = 'Enter at least 2 letters or numbers to check.';
      box.className = 'pal-result is-no';
      return;
    }

    const reversed = clean.split('').reverse().join('');
    if (clean === reversed) {
      box.hidden = false;
      box.textContent = 'Yes, this is a palindrome!';
      box.className = 'pal-result is-yes';
    } else {
      box.hidden = false;
      box.textContent = 'No — this is not a palindrome.';
      box.className = 'pal-result is-no';
    }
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
      update();
    });
  });

  $('input-text').addEventListener('input', update);
  $('pal-check').addEventListener('change', updatePalindrome);

  $('clear-btn').addEventListener('click', () => {
    $('input-text').value = '';
    update();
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

  update();
})();
