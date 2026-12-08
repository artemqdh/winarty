/* ===== Text Cleaner — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  /* Cleanup rules applied in this exact order */
  function clean(text) {
    let out = text;

    if ($('opt-html').checked) {
      out = out.replace(/<[^>]*>?/gm, '');
    }
    if ($('opt-trim').checked) {
      out = out.split('\n').map((line) => line.trim()).join('\n');
    }
    if ($('opt-spaces').checked) {
      out = out.replace(/ +/g, ' ');
    }
    if ($('opt-breaks').checked) {
      out = out.replace(/[\r\n]+/g, ' ');
    }
    if ($('opt-special').checked) {
      out = out.replace(/[^a-zA-Z0-9\s.,!?]/g, '');
    }

    return out;
  }

  function run() {
    const input = $('input-text').value;
    $('output-text').value = input ? clean(input) : '';
    $('copy-btn').disabled = $('output-text').value.length === 0;
  }

  $('clean-btn').addEventListener('click', run);
  $('input-text').addEventListener('input', run);
  ['opt-html', 'opt-trim', 'opt-spaces', 'opt-breaks', 'opt-special'].forEach((id) => {
    $(id).addEventListener('change', run);
  });

  $('sample-btn').addEventListener('click', () => {
    $('input-text').value =
      '<p>Hello   World!</p>\n\n' +
      'This   is   a   sample\n' +
      'with   random    spaces\t\tand\n' +
      '<div>HTML   tags</div>\n\n\n' +
      'line1\n\n\nline2   \n  line3\n' +
      'Special!!! chars @#$%^&*()\n' +
      '   \n\tTrailing   spaces   everywhere   ';
    $('input-text').dispatchEvent(new Event('input'));
  });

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

  run();
})();
