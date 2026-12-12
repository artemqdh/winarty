/* ===== Days Between Dates Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const DAY_MS = 1000 * 60 * 60 * 24;

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function parseDate(val) {
    if (!val) return null;
    const d = new Date(val + 'T00:00:00');
    return isNaN(d.getTime()) ? null : d;
  }

  // Exact Y/M/D breakdown via calendar arithmetic (handles leap years & month lengths)
  function breakdown(start, end) {
    let y = end.getFullYear() - start.getFullYear();
    let m = end.getMonth() - start.getMonth();
    let d = end.getDate() - start.getDate();

    if (d < 0) {
      m -= 1;
      const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0); // last day of prev month
      d += prevMonth.getDate();
    }
    if (m < 0) {
      y -= 1;
      m += 12;
    }
    return { y, m, d };
  }

  function plural(n, word) {
    return n + ' ' + word + (n === 1 ? '' : 's');
  }

  $('btn-calculate').addEventListener('click', () => {
    const start = parseDate($('start-date').value);
    const end = parseDate($('end-date').value);

    if (!start || !end) {
      setStatus('Please select both a start and end date.', 'is-error');
      $('results').style.display = 'none';
      return;
    }
    if (end <= start) {
      setStatus('End date must be after start date.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    // Normalize to midnight local time to avoid DST/timezone drift
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const totalDays = Math.round((end - start) / DAY_MS);
    const weeks = totalDays / 7;

    // Business days: iterate each elapsed day, skip Sat(6)/Sun(0)
    let businessDays = 0;
    const cursor = new Date(start);
    while (cursor < end) {
      const dow = cursor.getDay();
      if (dow !== 0 && dow !== 6) businessDays += 1;
      cursor.setDate(cursor.getDate() + 1);
    }

    const bd = breakdown(start, end);
    const parts = [];
    if (bd.y) parts.push(plural(bd.y, 'year'));
    if (bd.m) parts.push(plural(bd.m, 'month'));
    if (bd.d || parts.length === 0) parts.push(plural(bd.d, 'day'));

    $('res-days').textContent = totalDays.toLocaleString('en-US');
    $('res-business').textContent = businessDays.toLocaleString('en-US');
    $('res-weeks').textContent = (Math.round(weeks * 100) / 100).toLocaleString('en-US');
    $('res-breakdown').textContent = parts.join(', ');

    $('results').style.display = 'grid';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    $('start-date').value = '';
    $('end-date').value = '';
    $('results').style.display = 'none';
    setStatus('');
  });
})();
