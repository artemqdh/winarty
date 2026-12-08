/* ===== Timestamp Converter — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const INVALID_MSG = 'Invalid input. Please check your numbers/date.';

  function setStatus(el, msg, cls) {
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Live clock (updates once per second) ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }

  function updateClock() {
    const now = new Date();
    $('now-seconds').textContent = Math.floor(now.getTime() / 1000).toLocaleString('en-US');
    $('now-millis').textContent = now.getTime().toLocaleString('en-US') + ' ms';
    $('now-local').textContent = now.toLocaleString('en-US', {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
      hour: 'numeric', minute: '2-digit', second: '2-digit'
    });
    $('now-utc').textContent = now.toUTCString();
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ---------- Section A: Timestamp -> Date ---------- */
  function tsUnit() {
    const sel = document.querySelector('input[name="ts-unit"]:checked');
    return sel ? sel.value : 'seconds';
  }

  function convertTimestampToDate() {
    const raw = $('ts-input').value.trim();
    const status = $('ts-status');
    const result = $('ts-result');

    if (!raw) {
      result.hidden = true;
      setStatus(status, 'Enter a Unix timestamp first.', 'is-error');
      return;
    }

    const num = Number(raw);
    if (!isFinite(num)) {
      result.hidden = true;
      setStatus(status, INVALID_MSG, 'is-error');
      return;
    }

    const ms = tsUnit() === 'seconds' ? num * 1000 : num;
    const date = new Date(ms);
    if (isNaN(date.getTime())) {
      result.hidden = true;
      setStatus(status, INVALID_MSG, 'is-error');
      return;
    }

    $('ts-local').textContent = date.toLocaleString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: 'numeric', minute: '2-digit', second: '2-digit'
    });
    $('ts-utc').textContent = date.toUTCString();
    $('ts-iso').textContent = date.toISOString();
    result.hidden = false;
    setStatus(status, '', '');
  }

  $('ts-convert').addEventListener('click', convertTimestampToDate);
  $('ts-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') convertTimestampToDate(); });

  $('ts-now').addEventListener('click', () => {
    $('ts-input').value = Math.floor(Date.now() / 1000);
    convertTimestampToDate();
  });

  /* ---------- Section B: Date -> Timestamp ---------- */
  function convertDateToTimestamp() {
    const raw = $('date-input').value;
    const status = $('date-status');
    const result = $('date-result');

    if (!raw) {
      result.hidden = true;
      setStatus(status, 'Pick a date and time first.', 'is-error');
      return;
    }

    const ms = new Date(raw).getTime();
    if (isNaN(ms)) {
      result.hidden = true;
      setStatus(status, INVALID_MSG, 'is-error');
      return;
    }

    $('date-seconds').textContent = Math.floor(ms / 1000).toLocaleString('en-US');
    $('date-millis').textContent = ms.toLocaleString('en-US');
    result.hidden = false;
    setStatus(status, '', '');
  }

  $('date-convert').addEventListener('click', convertDateToTimestamp);
  $('date-input').addEventListener('change', convertDateToTimestamp);

  $('date-now').addEventListener('click', () => {
    const d = new Date();
    $('date-input').value =
      d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    convertDateToTimestamp();
  });

  /* ---------- Copy buttons ---------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.copy-btn');
    if (!btn) return;
    const target = document.getElementById(btn.dataset.target);
    if (!target) return;
    const text = target.textContent.replace(/,/g, '');
    const done = () => {
      const original = btn.textContent;
      btn.textContent = 'Copied!';
      btn.classList.add('copied');
      setTimeout(() => { btn.textContent = original; btn.classList.remove('copied'); }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (err) {}
      ta.remove();
      done();
    }
  });
})();
