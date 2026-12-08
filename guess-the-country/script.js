/* ===== Guess the Country — landmark quiz — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  /* Location data lives in data.js (150 landmarks from Detourmap Places) */
  const ALL_LOCATIONS = locations;

  const ROUND_SECONDS = 15;
  const POINTS = 100;
  const MAX_LIVES = 3;

  const startScreen = $('start-screen');
  const gameUI = $('game-ui');
  const imgEl = $('location-image');
  const spinner = $('spinner');
  const optionsGrid = $('options-grid');
  const statScore = $('stat-score');
  const statLives = $('stat-lives');
  const statTime = $('stat-time');
  const timerFill = $('timer-fill');
  const modal = $('game-over-modal');

  let current = null;
  let score = 0;
  let lives = MAX_LIVES;
  let timeLeft = ROUND_SECONDS;
  let timer = null;
  let roundActive = false;
  let usedLocations = new Set();

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function updateStats() {
    statScore.textContent = score;
    statLives.textContent = '❤️'.repeat(lives) + '🖤'.repeat(Math.max(0, MAX_LIVES - lives));
    statTime.textContent = timeLeft;
    const pct = (timeLeft / ROUND_SECONDS) * 100;
    timerFill.style.width = pct + '%';
    timerFill.classList.toggle('low', timeLeft <= 5);
  }

  function pickLocation() {
    let pool = ALL_LOCATIONS.filter((_, i) => !usedLocations.has(i));
    if (pool.length === 0) { usedLocations.clear(); pool = ALL_LOCATIONS.slice(); }
    const loc = pool[Math.floor(Math.random() * pool.length)];
    usedLocations.add(ALL_LOCATIONS.indexOf(loc));
    return loc;
  }

  function loadRound() {
    current = pickLocation();
    timeLeft = ROUND_SECONDS;
    roundActive = true;

    /* Image with loading spinner */
    spinner.style.display = 'flex';
    imgEl.style.display = 'none';
    imgEl.onload = () => {
      spinner.style.display = 'none';
      imgEl.style.display = 'block';
    };
    imgEl.onerror = () => {
      spinner.style.display = 'none';
      setStatus('Image failed to load — try the next one.', 'is-error');
    };
    imgEl.src = current.image;

    /* Options */
    optionsGrid.innerHTML = '';
    shuffle(current.options).forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.dataset.answer = opt;
      btn.addEventListener('click', () => handleAnswer(btn, opt));
      optionsGrid.appendChild(btn);
    });

    updateStats();
    setStatus('Which country is this?');

    /* Timer */
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      timeLeft--;
      updateStats();
      if (timeLeft <= 0) {
        loseLife(true);
      }
    }, 1000);
  }

  function stopTimer() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function flashButtons(wrongBtn, isTimeout) {
    optionsGrid.querySelectorAll('.option-btn').forEach((b) => {
      b.disabled = true;
      if (b.dataset.answer === current.country) b.classList.add('correct');
      else if (b === wrongBtn) b.classList.add('wrong');
    });
  }

  function handleAnswer(btn, opt) {
    if (!roundActive || !current) return;
    roundActive = false;
    stopTimer();

    if (opt === current.country) {
      score += POINTS;
      btn.classList.add('correct');
      optionsGrid.querySelectorAll('.option-btn').forEach((b) => { b.disabled = true; });
      updateStats();
      setStatus('Correct! +' + POINTS + ' — ' + current.country, 'is-success');
      setTimeout(nextRoundOrEnd, 2000);
    } else {
      loseLife(false, btn);
    }
  }

  function loseLife(isTimeout, wrongBtn) {
    roundActive = false;
    stopTimer();
    lives--;
    updateStats();
    flashButtons(wrongBtn, isTimeout);
    if (isTimeout) {
      setStatus("Time's up! It was " + current.country + '.', 'is-error');
      setTimeout(nextRoundOrEnd, 3000);
    } else {
      setStatus('Wrong! It was ' + current.country + '.', 'is-error');
      setTimeout(nextRoundOrEnd, 3000);
    }
  }

  function nextRoundOrEnd() {
    if (lives <= 0) {
      endGame();
    } else {
      loadRound();
    }
  }

  function startGame() {
    score = 0;
    lives = MAX_LIVES;
    usedLocations.clear();
    modal.classList.remove('show');
    startScreen.style.display = 'none';
    gameUI.style.display = 'block';
    loadRound();
  }

  function endGame() {
    stopTimer();
    $('modal-score').textContent = score;
    modal.classList.add('show');
    setStatus('Game over!', '');
  }

  /* ---------- Events ---------- */
  $('btn-start').addEventListener('click', startGame);
  $('btn-again').addEventListener('click', () => {
    modal.classList.remove('show');
    startGame();
  });

  /* ---------- Init ---------- */
  updateStats();
})();
