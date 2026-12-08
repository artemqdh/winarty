/* ===== Habit Tracker — localStorage-backed streaks ===== */
(function () {
  'use strict';

  const STORAGE_KEY = 'winarty_habits';

  const $ = (id) => document.getElementById(id);

  let habits = load();

  /* ---------- Storage ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }

  /* ---------- Dates ---------- */
  function todayStr() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function shiftDate(dateStr, daysBack) {
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() - daysBack);
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function isDoneToday(habit) {
    return habit.completedDates.includes(todayStr());
  }

  /* ---------- Streak ---------- */
  /* Count consecutive days backwards from today (or yesterday if today isn't done yet) */
  function calcStreak(habit) {
    const dates = new Set(habit.completedDates);
    let cursor = todayStr();

    /* If today isn't checked, streak can still be alive if yesterday was */
    if (!dates.has(cursor)) {
      cursor = shiftDate(cursor, 1);
      if (!dates.has(cursor)) return 0;
    }

    let streak = 0;
    while (dates.has(cursor)) {
      streak++;
      cursor = shiftDate(cursor, 1);
    }
    return streak;
  }

  /* ---------- Render ---------- */
  function render() {
    const list = $('habit-list');
    list.innerHTML = '';

    if (habits.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'habit-empty';
      empty.textContent = 'No habits yet — add your first one above.';
      list.appendChild(empty);
    }

    habits.forEach((habit) => {
      const done = isDoneToday(habit);
      const streak = calcStreak(habit);

      const item = document.createElement('div');
      item.className = 'habit-item' + (done ? ' is-done' : '');

      const name = document.createElement('span');
      name.className = 'habit-name';
      name.textContent = habit.name;

      const streakEl = document.createElement('span');
      streakEl.className = 'streak';
      streakEl.textContent = '🔥 ' + streak;

      const actions = document.createElement('div');
      actions.className = 'habit-actions';

      const checkBtn = document.createElement('button');
      checkBtn.className = 'habit-btn habit-btn--check';
      checkBtn.type = 'button';
      checkBtn.textContent = done ? 'Done ✓' : 'Check Today';
      checkBtn.addEventListener('click', () => toggleToday(habit.id));

      const delBtn = document.createElement('button');
      delBtn.className = 'habit-btn habit-btn--delete';
      delBtn.type = 'button';
      delBtn.textContent = '🗑';
      delBtn.title = 'Delete habit';
      delBtn.setAttribute('aria-label', 'Delete ' + habit.name);
      delBtn.addEventListener('click', () => deleteHabit(habit.id));

      actions.appendChild(checkBtn);
      actions.appendChild(delBtn);

      item.appendChild(name);
      item.appendChild(streakEl);
      item.appendChild(actions);
      list.appendChild(item);
    });

    $('clear-all-btn').disabled = habits.length === 0;
  }

  /* ---------- Actions ---------- */
  function addHabit() {
    const input = $('habit-input');
    const name = input.value.trim();
    if (!name) return;

    habits.push({
      id: Date.now() + Math.floor(Math.random() * 1000),
      name: name,
      completedDates: [],
    });

    save();
    input.value = '';
    input.focus();
    render();
  }

  function toggleToday(id) {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;

    const today = todayStr();
    const idx = habit.completedDates.indexOf(today);

    if (idx === -1) {
      habit.completedDates.push(today);
      habit.completedDates.sort();
    } else {
      /* Uncheck — remove today */
      habit.completedDates.splice(idx, 1);
    }

    save();
    render();
  }

  function deleteHabit(id) {
    habits = habits.filter((h) => h.id !== id);
    save();
    render();
  }

  $('add-btn').addEventListener('click', addHabit);
  $('habit-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addHabit();
  });

  $('clear-all-btn').addEventListener('click', () => {
    if (habits.length === 0) return;
    if (!confirm('Delete all habits and streak data? This cannot be undone.')) return;
    habits = [];
    save();
    render();
  });

  render();
})();
