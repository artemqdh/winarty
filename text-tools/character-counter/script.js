/* ===== Character Counter — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const LIMITS = [
    { key: 'twitter',   limit: 280,  label: '0 / 280' },
    { key: 'meta',      limit: 160,  label: '0 / 160' },
    { key: 'sms',       limit: 160,  label: '0 / 160' },
    { key: 'instagram', limit: 2200, label: '0 / 2,200' }
  ];

  function countMatches(text, regex) {
    const m = text.match(regex);
    return m ? m.length : 0;
  }

  function update() {
    const text = $('text-input').value;

    const total = text.length;
    const noSpaces = text.replace(/\s/g, '').length;
    const letters = countMatches(text, /[a-zA-Z]/g);
    const numbers = countMatches(text, /[0-9]/g);
    const punct = countMatches(text, /[^\w\s]/g);

    $('stat-total').textContent = total.toLocaleString('en-US');
    $('stat-no-spaces').textContent = noSpaces.toLocaleString('en-US');
    $('stat-letters').textContent = letters.toLocaleString('en-US');
    $('stat-numbers').textContent = numbers.toLocaleString('en-US');
    $('stat-punct').textContent = punct.toLocaleString('en-US');

    /* Social media / SEO limits — uses total characters (with spaces) */
    for (const { key, limit } of LIMITS) {
      const countEl = $('count-' + key);
      const barEl = $('bar-' + key);
      const over = total > limit;
      const pct = Math.min(100, (total / limit) * 100);

      countEl.textContent = total.toLocaleString('en-US') + ' / ' + limit.toLocaleString('en-US') +
        (over ? ' (+' + (total - limit).toLocaleString('en-US') + ' over)' : '');
      countEl.classList.toggle('is-over', over);
      barEl.style.width = pct + '%';
      barEl.classList.toggle('is-over', over);
    }

    $('copy-btn').disabled = text.length === 0;
  }

  $('text-input').addEventListener('input', update);

  $('clear-btn').addEventListener('click', () => {
    $('text-input').value = '';
    update();
    $('text-input').focus();
  });

  $('copy-btn').addEventListener('click', async () => {
    const text = $('text-input').value;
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
