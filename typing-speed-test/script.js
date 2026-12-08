/* ===== Typing Speed Test — Standard + 60s Time Attack — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const TEXTS = [
    'The quick brown fox jumps over the lazy dog while the sun sets behind the distant hills and the birds return to their nests for the night.',
    'Programming is the art of telling a computer exactly what to do, and like any craft, it rewards patience, practice, and a genuine curiosity about how things work.',
    'Every morning the baker arrives before dawn to knead the dough, light the ovens, and prepare fresh bread for the neighborhood that wakes up hungry.',
    'The ocean covers more than seventy percent of the planet and contains most of its water, yet we have explored less of its depths than we have of the moon.',
    'Learning a new skill feels impossible at first, but small daily improvements compound over time until suddenly the thing that once seemed difficult feels natural.',
    'Music has the power to change our mood, sharpen our focus, and connect people across languages and cultures in ways that words alone never could.'
  ];

  /* ~220 common English words for Time Attack */
  const WORDS = ('the of and to in is you that it he was for on are as with his they i at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part over new sound take only little work know place year live me back give most very after thing our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another well large must big even such because turn here why ask went men read need land different home us move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should world high every near add food between own below country plant last school father keep tree never start city earth eye light thought head under story saw left few while along might close something seem next hard open example begin life always those both paper together got group often run important until children side feet car mile night walk white sea began grow took river four carry state once book hear stop without second later miss idea enough eat face watch far indian real almost let above girl sometimes mountains cut young talk soon list song leave family body music color stand sun questions fish area mark dog horse birds problem complete room knew since ever piece told usually didnt friends easy heard order red door sure become top ship across today during short better best however low hours black products happened whole measure remember early waves reached listen wind rock space covered fast several hold himself toward five step morning passed vowel pattern table north slowly money map busy pulled draw voice seen cold cried plan notice south sing war ground fall king town ill unit figure certain field travel wood fire upon done english road half ten fly gave box finally wait correct oh quickly person became shown minutes strong verb stars front feel fact inches street decided contain course surface produce building ocean class note nothing rest carefully scientists inside wheels stay green known island week less machine base ago stood plane system behind ran round boat game force brought understand warm common bring explain dry though language shape deep thousands yes clear equation yet government filled heat full hot check object am rule among noun power cannot able six size dark ball material special heavy fine pair circle include built cant matter square syllables perhaps bill felt suddenly test direction center farmers ready anything divided general energy subject europe moon region return believe dance members picked simple cells paint mind love cause rain exercise eggs train blue wish drop developed window difference distance heart sit sum summer wall forest probably legs sat main winter wide written length reason kept interest arms brother race present beautiful store job edge past sign record finished discovered wild happy beside gone sky glass million weather instruments welcome changes wait ladies outside shoes').split(' ');

  const EMOJIS = ['🔥', '🚀', '⚡', '💫', '🏆', '✨'];
  const TIME_ATTACK_SECONDS = 60;

  /* ---------- DOM ---------- */
  const display = $('text-display');
  const wordDisplay = $('word-display');
  const hiddenInput = $('hidden-input');
  const statTime = $('stat-time');
  const statWpm = $('stat-wpm');
  const statAcc = $('stat-acc');
  const statStreak = $('stat-streak');
  const modal = $('result-modal');
  const btnNext = $('btn-next');
  const btnRestart = $('btn-restart');
  const modeStandard = $('mode-standard');
  const modeTA = $('mode-timeattack');

  /* ---------- State ---------- */
  let mode = 'standard';
  let targetText = '';
  let charSpans = [];
  let typedCount = 0;
  let correctCount = 0;
  let totalTyped = 0;
  let startTime = null;
  let timerInterval = null;
  let finished = false;

  /* Time attack state */
  let currentWord = '';
  let wordsCompleted = 0;
  let wordsAttempted = 0;
  let wordStreak = 0;
  let timeLeft = TIME_ATTACK_SECONDS;
  let taInterval = null;

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Shared ---------- */
  function elapsedSeconds() {
    return startTime ? (Date.now() - startTime) / 1000 : 0;
  }

  function fireConfetti() {
    if (typeof confetti === 'function') {
      const end = Date.now() + 1200;
      const colors = ['#a78bfa', '#22d3ee', '#4ade80', '#f87171', '#fbbf24'];
      (function frame() {
        confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0 }, colors });
        confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1 }, colors });
        if (Date.now() < end) requestAnimationFrame(frame);
      })();
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.6 }, colors });
    }
  }

  function floatEmoji() {
    const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    const el = document.createElement('span');
    el.className = 'float-emoji';
    el.textContent = emoji;
    el.style.left = (30 + Math.random() * 40) + '%';
    wordDisplay.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }

  function updateStreakUI() {
    statStreak.textContent = wordStreak;
  }

  function keepFocus() {
    hiddenInput.focus();
    /* Move cursor to end on mobile */
    const len = hiddenInput.value.length;
    try { hiddenInput.setSelectionRange(len, len); } catch (e) {}
  }

  /* ---------- STANDARD MODE ---------- */
  function loadStandardText() {
    targetText = TEXTS[Math.floor(Math.random() * TEXTS.length)];
    typedCount = 0;
    correctCount = 0;
    totalTyped = 0;
    startTime = null;
    finished = false;
    wordStreak = 0;
    hiddenInput.value = '';

    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }

    display.innerHTML = '';
    charSpans = [];
    for (const ch of targetText) {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = ch === ' ' ? ' ' : ch;
      display.appendChild(span);
      charSpans.push(span);
    }
    if (charSpans.length) charSpans[0].classList.add('current');

    display.style.display = 'block';
    wordDisplay.style.display = 'none';

    resetStats();
    setStatus('Click the text area and start typing!');
    keepFocus();
  }

  function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(() => {
      statTime.textContent = Math.floor(elapsedSeconds());
      updateStats();
    }, 200);
  }

  function updateStats() {
    if (mode === 'timeattack') {
      const secs = elapsedSeconds();
      const mins = Math.max(secs / 60, 0.001);
      /* WPM: correct words per minute */
      const wpm = Math.round(wordsCompleted / mins);
      /* Accuracy: correct / attempted words */
      const acc = wordsAttempted > 0 ? Math.round((wordsCompleted / wordsAttempted) * 100) : 100;
      statWpm.textContent = wpm;
      statAcc.textContent = acc + '%';
    } else {
      const mins = elapsedSeconds() / 60;
      const wpm = mins > 0 ? Math.round((totalTyped / 5) / mins) : 0;
      const acc = totalTyped > 0 ? Math.round((correctCount / totalTyped) * 100) : 100;
      statWpm.textContent = wpm;
      statAcc.textContent = acc + '%';
    }
    statTime.textContent = mode === 'timeattack' ? timeLeft : Math.floor(elapsedSeconds());
    updateStreakUI();
  }

  function resetStats() {
    statTime.textContent = mode === 'timeattack' ? TIME_ATTACK_SECONDS : '0';
    statWpm.textContent = '0';
    statAcc.textContent = '100%';
    statStreak.textContent = '0';
  }

  function updateCaret() {
    charSpans.forEach((s) => s.classList.remove('current'));
    if (typedCount < charSpans.length) charSpans[typedCount].classList.add('current');
  }

  function finishTest() {
    finished = true;
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    if (taInterval) { clearInterval(taInterval); taInterval = null; }

    let wpm, acc, secs;
    if (mode === 'timeattack') {
      secs = elapsedSeconds();
      const mins = Math.max(secs / 60, 0.001);
      wpm = Math.round(wordsCompleted / mins);
      acc = wordsAttempted > 0 ? Math.round((wordsCompleted / wordsAttempted) * 100) : 100;
    } else {
      secs = elapsedSeconds();
      const mins = secs / 60;
      wpm = Math.round((totalTyped / 5) / mins);
      acc = Math.round((correctCount / totalTyped) * 100);
    }

    $('modal-wpm').textContent = wpm;
    $('modal-acc').textContent = acc + '%';
    $('modal-time').textContent = Math.round(secs) + 's';
    $('modal-streak').textContent = wordStreak;
    modal.classList.add('show');
    fireConfetti();
    setStatus(mode === 'timeattack' ? 'Time\'s up! Great run!' : 'Test complete!', 'is-success');
  }

  /* ---------- TIME ATTACK MODE ---------- */
  function nextWord() {
    currentWord = WORDS[Math.floor(Math.random() * WORDS.length)];
    hiddenInput.value = '';
    wordDisplay.textContent = currentWord;
  }

  function loadTimeAttack() {
    finished = false;
    startTime = null;
    wordsCompleted = 0;
    wordsAttempted = 0;
    wordStreak = 0;
    timeLeft = TIME_ATTACK_SECONDS;
    hiddenInput.value = '';

    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    if (taInterval) { clearInterval(taInterval); taInterval = null; }

    display.style.display = 'none';
    wordDisplay.style.display = 'flex';

    resetStats();
    nextWord();
    setStatus('Type the word, hit SPACE. 60 seconds on the clock!');
  }

  function startTimeAttackTimer() {
    startTime = Date.now();
    taInterval = setInterval(() => {
      timeLeft = TIME_ATTACK_SECONDS - Math.floor((Date.now() - startTime) / 1000);
      if (timeLeft <= 0) {
        timeLeft = 0;
        finishTest();
        return;
      }
      updateStats();
    }, 250);
  }

  function submitWord() {
    const typed = hiddenInput.value;
    if (!typed) return;
    wordsAttempted++;
    const correct = typed === currentWord;
    if (correct) {
      wordsCompleted++;
      wordStreak++;
      wordDisplay.classList.remove('wrong-flash');
      wordDisplay.classList.add('correct-flash');
      setTimeout(() => wordDisplay.classList.remove('correct-flash'), 260);
      if (wordStreak > 0 && wordStreak % 10 === 0) floatEmoji();
    } else {
      wordStreak = 0;
      wordDisplay.classList.remove('correct-flash');
      wordDisplay.classList.add('wrong-flash');
      setTimeout(() => wordDisplay.classList.remove('wrong-flash'), 320);
      setStatus('Wrong word — streak reset!', 'is-error');
      setTimeout(() => setStatus(''), 800);
    }
    hiddenInput.value = '';
    nextWord();
    updateStats();
  }

  /* ---------- Input handling ---------- */
  hiddenInput.addEventListener('input', () => {
    if (finished) return;
    const val = hiddenInput.value;

    if (mode === 'timeattack') {
      /* Start countdown on first keystroke */
      if (!startTime && val.length > 0) startTimeAttackTimer();

      /* Space submits the word — strip it */
      if (val.includes(' ')) {
        const idx = val.indexOf(' ');
        hiddenInput.value = val.slice(0, idx);
        submitWord();
        return;
      }
      /* Mistake detection: buffer must be a prefix of the word */
      if (!currentWord.startsWith(val)) {
        wordStreak = 0;
        statStreak.textContent = '0';
      }
      updateStats();
      return;
    }

    /* ---------- Standard mode ---------- */
    if (val.length < typedCount) {
      while (typedCount > val.length) {
        typedCount--;
        totalTyped--;
        const span = charSpans[typedCount];
        span.classList.remove('correct', 'wrong');
      }
      correctCount = 0;
      for (let i = 0; i < typedCount; i++) {
        if (charSpans[i].classList.contains('correct')) correctCount++;
      }
      updateCaret();
      updateStats();
      return;
    }

    if (!startTime && val.length > 0) startTimer();

    while (typedCount < val.length && typedCount < targetText.length) {
      const ch = val[typedCount];
      const span = charSpans[typedCount];
      const expected = targetText[typedCount];
      totalTyped++;
      if (ch === expected) {
        span.classList.remove('wrong');
        span.classList.add('correct');
        correctCount++;
        wordStreak++;
      } else {
        span.classList.remove('correct');
        span.classList.add('wrong');
        wordStreak = 0;
      }
      typedCount++;
    }

    if (val.length > typedCount) hiddenInput.value = val.slice(0, typedCount);

    updateCaret();
    updateStats();

    if (typedCount >= targetText.length) finishTest();
  });

  /* ---------- Mode switching ---------- */
  function setMode(m) {
    mode = m;
    modeStandard.classList.toggle('active', m === 'standard');
    modeTA.classList.toggle('active', m === 'timeattack');
    modeStandard.setAttribute('aria-selected', m === 'standard');
    modeTA.setAttribute('aria-selected', m === 'timeattack');
    btnNext.style.display = m === 'standard' ? '' : 'none';
    modal.classList.remove('show');
    if (m === 'standard') loadStandardText();
    else loadTimeAttack();
  }

  modeStandard.addEventListener('click', () => { if (mode !== 'standard') setMode('standard'); });
  modeTA.addEventListener('click', () => { if (mode !== 'timeattack') setMode('timeattack'); });

  /* ---------- Buttons ---------- */
  btnRestart.addEventListener('click', () => {
    modal.classList.remove('show');
    if (mode === 'standard') loadStandardText();
    else loadTimeAttack();
  });
  btnNext.addEventListener('click', () => {
    modal.classList.remove('show');
    loadStandardText();
  });
  $('btn-modal-next').addEventListener('click', () => {
    modal.classList.remove('show');
    if (mode === 'standard') loadStandardText();
    else loadTimeAttack();
  });

  /* ---------- Focus management (desktop + mobile) ---------- */
  [display, wordDisplay].forEach((el) => {
    el.addEventListener('click', keepFocus);
    el.addEventListener('touchstart', (e) => { e.preventDefault(); keepFocus(); }, { passive: false });
  });
  document.addEventListener('click', (e) => {
    if (modal.classList.contains('show')) return;
    if (!display.contains(e.target) && !wordDisplay.contains(e.target) && e.target !== hiddenInput) {
      keepFocus();
    }
  });
  document.addEventListener('touchstart', (e) => {
    if (modal.classList.contains('show')) return;
    if (!display.contains(e.target) && !wordDisplay.contains(e.target) && e.target !== hiddenInput) {
      keepFocus();
    }
  }, { passive: true });

  /* ---------- Init ---------- */
  loadStandardText();
})();
