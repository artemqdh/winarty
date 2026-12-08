/* ===== Reaction Time Test — pure vanilla JS ===== */
(function () {
  'use strict';

  const TOTAL_ROUNDS = 5;
  const MIN_DELAY = 2000; // ms
  const MAX_DELAY = 5000; // ms

  const $ = (id) => document.getElementById(id);

  const area = $('rt-area');
  const rtMain = $('rt-main');
  const rtSub = $('rt-sub');
  const rtTimes = $('rt-times');
  const roundEl = $('round');
  const lastTimeEl = $('last-time');
  const avgTimeEl = $('avg-time');
  const retryBtn = $('retry-btn');

  let state = 'idle'; // idle | waiting | ready | result | done
  let waitTimeout = null;
  let greenTime = 0;
  let times = [];
  let round = 0;

  /* ---------- Helpers ---------- */
  function setState(s) {
    state = s;
    area.className = 'rt-area state-' + (s === 'idle' ? 'start' : s);
  }

  function setText(main, sub) {
    rtMain.textContent = main;
    rtSub.textContent = sub || '';
  }

  function tierFor(ms) {
    if (ms < 150) return 'superhuman';
    if (ms < 200) return 'pro';
    if (ms < 250) return 'excellent';
    if (ms < 300) return 'average';
    if (ms <= 400) return 'slow';
    return 'veryslow';
  }

  function highlightTier(avgMs) {
    const tier = avgMs == null ? null : tierFor(avgMs);
    document.querySelectorAll('#benchmark-table tbody tr').forEach((tr) => {
      tr.classList.toggle('tier-active', tr.dataset.tier === tier);
    });
  }

  function updateStats() {
    roundEl.textContent = Math.min(round + 1, TOTAL_ROUNDS) + '/' + TOTAL_ROUNDS;
    lastTimeEl.textContent = times.length ? times[times.length - 1] + ' ms' : '—';
    if (times.length) {
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      avgTimeEl.textContent = avg + ' ms';
      highlightTier(avg);
    } else {
      avgTimeEl.textContent = '—';
      highlightTier(null);
    }
  }

  function renderChips() {
    rtTimes.innerHTML = '';
    times.forEach((t, i) => {
      const chip = document.createElement('span');
      chip.className = 'rt-time-chip';
      chip.textContent = 'Round ' + (i + 1) + ': ' + t + ' ms';
      rtTimes.appendChild(chip);
    });
  }

  /* ---------- Game flow ---------- */
  function startWaiting() {
    setState('waiting');
    setText('Wait for Green...', 'Don\'t click yet!');
    const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
    waitTimeout = setTimeout(() => {
      greenTime = performance.now();
      setState('ready');
      setText('Click!', 'Now!');
    }, delay);
  }

  function handlePress() {
    if (state === 'idle' || state === 'result' || state === 'done') {
      /* Start a new round (or restart after finishing) */
      if (state === 'done') return; // retry button handles restart
      round = times.length;
      startWaiting();
      return;
    }

    if (state === 'waiting') {
      /* Too soon — penalty, doesn't count as a round */
      clearTimeout(waitTimeout);
      waitTimeout = null;
      setState('result');
      area.classList.add('early');
      setText('Too soon!', 'Click to retry — that one doesn\'t count.');
      return;
    }

    if (state === 'ready') {
      const reaction = Math.round(performance.now() - greenTime);
      times.push(reaction);
      round++;
      renderChips();
      updateStats();

      if (round >= TOTAL_ROUNDS) {
        finishGame();
      } else {
        setState('result');
        setText(reaction + ' ms', 'Click to start the next round.');
      }
    }
  }

  function finishGame() {
    setState('done');
    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    const best = Math.min.apply(null, times);
    setText('Average: ' + avg + ' ms', 'Best: ' + best + ' ms — click Try Again to play more.');
    retryBtn.classList.add('is-visible');
    updateStats();
  }

  function resetGame() {
    clearTimeout(waitTimeout);
    waitTimeout = null;
    times = [];
    round = 0;
    greenTime = 0;
    rtTimes.innerHTML = '';
    retryBtn.classList.remove('is-visible');
    updateStats();
    setState('idle');
    setText('Click to Start', 'The box turns red, then green. Click only when it\'s green!');
  }

  /* ---------- Events ---------- */
  area.addEventListener('mousedown', (e) => { e.preventDefault(); handlePress(); });
  area.addEventListener('touchstart', (e) => { e.preventDefault(); handlePress(); }, { passive: false });
  area.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); handlePress(); }
  });
  retryBtn.addEventListener('click', resetGame);

  /* ---------- Init ---------- */
  updateStats();
})();
