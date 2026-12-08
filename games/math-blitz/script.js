/* ===== Math Blitz — 60s mental math — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const GAME_SECONDS = 60;
  const POINTS = 10;
  const HS_KEY = 'math_blitz_highscore';

  const startScreen = $('start-screen');
  const gameUI = $('game-ui');
  const modeRow = $('mode-row');
  const equationEl = $('equation');
  const answerInput = $('answer-input');
  const statTime = $('stat-time');
  const statScore = $('stat-score');
  const statStreak = $('stat-streak');
  const statusEl = $('status');
  const modal = $('game-over-modal');

  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let timeLeft = GAME_SECONDS;
  let current = null; /* { a, op, b, answer, text } */
  let timer = null;
  let playing = false;
  let selectedMode = 'mixed';

  function setStatus(msg, cls) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /* ---------- Equation generator with difficulty scaling ---------- */
  /* tier: 0 = easy (score <100), 1 = medium (<300), 2 = hard ---------- */
  function tier() {
    if (score < 100) return 0;
    if (score < 300) return 1;
    return 2;
  }

  function genAdd(t) {
    const max = t === 0 ? 20 : t === 1 ? 100 : 200;
    const a = rand(1, max), b = rand(1, max);
    return { text: a + ' + ' + b + ' = ?', answer: a + b };
  }

  function genSub(t) {
    const max = t === 0 ? 20 : t === 1 ? 100 : 200;
    let a = rand(1, max), b = rand(1, max);
    if (b > a) { const tmp = a; a = b; b = tmp; }
    return { text: a + ' − ' + b + ' = ?', answer: a - b };
  }

  function genMul(t) {
    const max = t === 0 ? 9 : t === 1 ? 12 : 15;
    const a = rand(2, max), b = rand(2, max);
    return { text: a + ' × ' + b + ' = ?', answer: a * b };
  }

  function genDiv(t) {
    /* dividend = divisor * answer — always a clean integer */
    const max = t === 0 ? 9 : t === 1 ? 12 : 15;
    const divisor = rand(2, max);
    const answer = rand(2, max);
    const dividend = divisor * answer;
    return { text: dividend + ' ÷ ' + divisor + ' = ?', answer };
  }

  const GENERATORS = { add: genAdd, sub: genSub, mul: genMul, div: genDiv };
  const OPS = ['add', 'sub', 'mul', 'div'];

  function generateEquation() {
    const t = tier();
    const op = selectedMode === 'mixed' ? OPS[rand(0, OPS.length - 1)] : selectedMode;
    current = GENERATORS[op](t);
    equationEl.textContent = current.text;
  }

  /* ---------- Game flow ---------- */
  function startGame() {
    score = 0;
    streak = 0;
    bestStreak = 0;
    timeLeft = GAME_SECONDS;
    playing = true;
    modal.classList.remove('show');

    startScreen.style.display = 'none';
    gameUI.style.display = 'block';

    statScore.textContent = '0';
    statStreak.textContent = '0';
    statTime.textContent = GAME_SECONDS;
    answerInput.value = '';
    setStatus('Solve fast — Enter to submit!');
    generateEquation();
    answerInput.focus();

    timer = setInterval(() => {
      timeLeft--;
      statTime.textContent = timeLeft;
      if (timeLeft <= 0) endGame();
    }, 1000);
  }

  function quitToMenu() {
    playing = false;
    if (timer) { clearInterval(timer); timer = null; }
    modal.classList.remove('show');
    gameUI.style.display = 'none';
    startScreen.style.display = 'block';
    answerInput.blur();
    setStatus('');
  }

  function endGame() {
    playing = false;
    clearInterval(timer);
    timer = null;

    const prev = parseInt(localStorage.getItem(HS_KEY) || '0', 10);
    const isRecord = score > prev;
    if (isRecord) localStorage.setItem(HS_KEY, String(score));

    $('modal-score').textContent = score;
    $('modal-streak').textContent = bestStreak;
    $('modal-high').textContent = Math.max(score, prev);
    modal.classList.add('show');
    setStatus(isRecord ? 'New high score!' : 'Game over!', isRecord ? 'is-success' : '');
    answerInput.blur();
  }

  function flashEquation(kind) {
    equationEl.classList.remove('flash-good', 'flash-bad');
    void equationEl.offsetWidth; /* restart animation */
    equationEl.classList.add(kind === 'good' ? 'flash-good' : 'flash-bad');
    setTimeout(() => equationEl.classList.remove('flash-good', 'flash-bad'), 250);
  }

  function floatPoints() {
    const el = document.createElement('span');
    el.className = 'float-score';
    el.textContent = '+' + POINTS;
    el.style.left = (35 + Math.random() * 30) + '%';
    el.style.top = '20%';
    equationEl.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  function submitAnswer() {
    if (!playing || !current) return;
    const raw = answerInput.value.trim();
    if (raw === '') return;
    const val = parseInt(raw, 10);
    if (isNaN(val)) { answerInput.value = ''; return; }

    if (val === current.answer) {
      score += POINTS;
      streak++;
      bestStreak = Math.max(bestStreak, streak);
      statScore.textContent = score;
      statStreak.textContent = streak;
      flashEquation('good');
      floatPoints();
      setStatus('');
      generateEquation();
      answerInput.value = '';
    } else {
      streak = 0;
      bestStreak = Math.max(bestStreak, streak);
      statStreak.textContent = '0';
      flashEquation('bad');
      setStatus('Not quite — try again!', 'is-error');
      answerInput.value = '';
      answerInput.focus();
    }
  }

  /* ---------- Mode picker ---------- */
  modeRow.addEventListener('click', (e) => {
    const btn = e.target.closest('.mode-pick');
    if (!btn) return;
    selectedMode = btn.dataset.mode;
    modeRow.querySelectorAll('.mode-pick').forEach((b) => b.classList.toggle('active', b === btn));
  });

  /* ---------- Events ---------- */
  $('btn-start').addEventListener('click', startGame);
  $('btn-main-menu').addEventListener('click', quitToMenu);
  $('btn-menu').addEventListener('click', quitToMenu);
  $('btn-again').addEventListener('click', () => {
    modal.classList.remove('show');
    startGame();
  });

  answerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submitAnswer(); }
  });

  /* Numpad */
  $('numpad').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn || !playing) return;
    const key = btn.dataset.key;
    if (key === 'del') {
      answerInput.value = answerInput.value.slice(0, -1);
    } else if (key === 'enter') {
      submitAnswer();
    } else if (/^[0-9]$/.test(key)) {
      if (answerInput.value.length < 6) answerInput.value += key;
    }
    answerInput.focus();
  });

  /* ---------- Init ---------- */
  const hs = parseInt(localStorage.getItem(HS_KEY) || '0', 10);
  if (hs > 0) $('high-score-note').textContent = 'Personal best: ' + hs + ' points';
})();
