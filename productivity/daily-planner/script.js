/* ===== Daily Planner — localStorage hourly schedule ===== */
(function () {
  'use strict';

  const STORAGE_KEY = 'winarty_daily_planner';
  const START_HOUR = 6;   // 6:00 AM
  const END_HOUR = 23;    // 11:00 PM (last slot)

  const $ = (id) => document.getElementById(id);

  /* ---------- Dates ---------- */
  function todayStr() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function formatSlot(hour) {
    const period = hour < 12 ? 'AM' : 'PM';
    const h = hour % 12 === 0 ? 12 : hour % 12;
    return h + ':00 ' + period;
  }

  function currentSlotLabel() {
    const h = new Date().getHours();
    return formatSlot(h);
  }

  /* ---------- Storage ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { date: todayStr(), tasks: {} };
      const data = JSON.parse(raw);
      if (data && typeof data === 'object' && data.tasks && typeof data.tasks === 'object') {
        /* Auto-reset on a new day */
        if (data.date !== todayStr()) {
          return { date: todayStr(), tasks: {} };
        }
        return { date: data.date, tasks: data.tasks };
      }
    } catch (e) { /* corrupted — start fresh */ }
    return { date: todayStr(), tasks: {} };
  }

  let state = load();

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  /* ---------- Build timeline ---------- */
  function buildTimeline() {
    const timeline = $('timeline');
    timeline.innerHTML = '';

    const nowLabel = currentSlotLabel();
    const filled = Object.values(state.tasks).filter((v) => v && v.trim()).length;

    for (let h = START_HOUR; h <= END_HOUR; h++) {
      const label = formatSlot(h);
      const isNow = label === nowLabel;

      const slot = document.createElement('div');
      slot.className = 'slot' + (isNow ? ' is-now' : '');

      const time = document.createElement('span');
      time.className = 'slot-time';
      time.textContent = label;

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'slot-input' + (state.tasks[label] ? ' has-task' : '');
      input.placeholder = isNow ? 'Now — what are you doing?' : 'Add a task…';
      input.value = state.tasks[label] || '';
      input.maxLength = 120;
      input.setAttribute('aria-label', 'Task at ' + label);

      input.addEventListener('input', () => {
        const val = input.value;
        if (val.trim()) {
          state.tasks[label] = val;
          input.classList.add('has-task');
        } else {
          delete state.tasks[label];
          input.classList.remove('has-task');
        }
        save();
      });

      slot.appendChild(time);
      slot.appendChild(input);
      timeline.appendChild(slot);
    }

    $('status').textContent = filled > 0 ? filled + ' task' + (filled === 1 ? '' : 's') + ' planned' : '';
  }

  /* ---------- Clear day ---------- */
  $('clear-day').addEventListener('click', () => {
    if (!confirm('Clear all tasks for today?')) return;
    state = { date: todayStr(), tasks: {} };
    save();
    buildTimeline();
    $('status').textContent = 'Day cleared.';
    $('status').className = 'tool-status is-success';
    setTimeout(() => { $('status').className = 'tool-status'; $('status').textContent = ''; }, 2000);
  });

  /* ---------- Header date ---------- */
  $('today-label').textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  buildTimeline();
})();
