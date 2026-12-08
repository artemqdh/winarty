/* ===== Guess in 5 — pure vanilla JS ===== */
(function () {
  'use strict';

  const MAX_GUESSES = 5;

  const riddles = [
    {
      answer: "Fire",
      hints: [
        "I have no lungs, but I need air.",
        "I am hot to the touch.",
        "I can be put out by water.",
        "I dance and flicker.",
        "I provide light and warmth."
      ]
    },
    {
      answer: "Shadow",
      hints: [
        "I follow you everywhere in the sun.",
        "I am always with you, but I disappear in the dark.",
        "I can be long or short.",
        "I copy your every move.",
        "I am cast by your body."
      ]
    },
    {
      answer: "Echo",
      hints: [
        "I have no voice, but I repeat everything you say.",
        "I live in empty spaces.",
        "I fade away quickly.",
        "You often hear me in the mountains.",
        "I answer you, but you can't see me."
      ]
    },
    {
      answer: "Keyboard",
      hints: [
        "I have many keys, but I can't open a single door.",
        "I have space, but no room.",
        "I have a shift, but I don't work a job.",
        "I connect to a screen.",
        "You use me to type."
      ]
    },
    {
      answer: "Book",
      hints: [
        "I have leaves, but I am not a tree.",
        "I have a spine, but I am not an animal.",
        "I have words, but I can't speak.",
        "I can hold a whole world in my pages.",
        "You read me."
      ]
    },
    {
      answer: "Egg",
      hints: [
        "I have a shell, but I am not a turtle.",
        "I can be scrambled, boiled, or fried.",
        "I come from a chicken.",
        "I am white and yellow inside.",
        "You crack me open to eat me."
      ]
    },
    {
      answer: "Clock",
      hints: [
        "I have hands, but I cannot clap.",
        "I have a face, but no eyes or nose.",
        "I run all day, but never move an inch.",
        "I have numbers, but I am not a math book.",
        "You look at me to know what time it is."
      ]
    },
    {
      answer: "Towel",
      hints: [
        "The more I dry, the wetter I get.",
        "You find me in a bathroom.",
        "I come in different sizes and colors.",
        "You use me after a shower.",
        "I am made of soft fabric."
      ]
    },
    {
      answer: "Needle",
      hints: [
        "I have an eye, but I cannot see.",
        "I am very thin and sharp.",
        "I am used with thread.",
        "I can fix a hole in your shirt.",
        "You use me to sew."
      ]
    },
    {
      answer: "River",
      hints: [
        "I have a mouth, but I cannot speak.",
        "I have a bed, but I never sleep.",
        "I am full of water, but I am not a pool.",
        "I flow towards the ocean.",
        "You might go fishing or swimming in me."
      ]
    },
    {
      answer: "Mirror",
      hints: [
        "I show you your reflection.",
        "I am made of glass, but I am not a window.",
        "I break if you drop me.",
        "I am usually found above a sink.",
        "I copy your every move."
      ]
    },
    {
      answer: "Sponge",
      hints: [
        "I am full of holes, but I still hold water.",
        "I am soft and squishy.",
        "You use me to clean dishes.",
        "I am often yellow or green.",
        "I live in the kitchen sink."
      ]
    },
    {
      answer: "Coin",
      hints: [
        "I have heads and tails, but I am not an animal.",
        "I am round and made of metal.",
        "I am used to buy things.",
        "I can be flipped to make a decision.",
        "I am money."
      ]
    },
    {
      answer: "Candle",
      hints: [
        "I get shorter the longer I live.",
        "I provide light in the dark.",
        "I have a wick.",
        "I melt as I burn.",
        "You might blow me out on a birthday."
      ]
    },
    {
      answer: "Map",
      hints: [
        "I have cities, but no houses.",
        "I have forests, but no trees.",
        "I have rivers, but no water.",
        "I help you find your way.",
        "You unfold me to see where you are going."
      ]
    },
    {
      answer: "Keyboard",
      hints: [
        "I have many keys, but no locks.",
        "I have space, but no room.",
        "I have a shift, but no gears.",
        "I am connected to a computer.",
        "You use me to type."
      ]
    },
    {
      answer: "Camera",
      hints: [
        "I have one eye, but I can't see.",
        "I capture moments in time.",
        "I have a flash.",
        "I make a clicking sound.",
        "You say 'cheese' when you see me."
      ]
    },
    {
      answer: "Stamp",
      hints: [
        "I travel the world, but I stay in a corner.",
        "I am sticky on one side.",
        "I come in different designs.",
        "I am placed on an envelope.",
        "You need me to send a letter."
      ]
    },
    {
      answer: "Piano",
      hints: [
        "I have keys, but no locks.",
        "I have strings, but I am not a guitar.",
        "I am black and white.",
        "I make beautiful music.",
        "You press my keys to play a song."
      ]
    },
    {
      answer: "Glove",
      hints: [
        "I have fingers, but no hand.",
        "I keep you warm in the winter.",
        "I come in pairs.",
        "You wear me outside.",
        "I cover your hands."
      ]
    },
    {
      answer: "Sun",
      hints: [
        "I am a star, but I am not in the sky at night.",
        "I am very hot.",
        "I give you light and warmth.",
        "I can give you a sunburn.",
        "I rise in the morning and set at night."
      ]
    },
    {
      answer: "Cloud",
      hints: [
        "I am white and fluffy.",
        "I float in the sky.",
        "I can bring rain.",
        "I sometimes block the sun.",
        "I am made of water vapor."
      ]
    },
    {
      answer: "Moon",
      hints: [
        "I shine at night.",
        "I can be full or crescent.",
        "I orbit the Earth.",
        "I control the tides.",
        "I am Earth's only natural satellite."
      ]
    },
    {
      answer: "Book",
      hints: [
        "I have a spine, but no bones.",
        "I have pages, but I am not a website.",
        "I can be fiction or non-fiction.",
        "I can take you on an adventure.",
        "You read me."
      ]
    },
    {
      answer: "Computer",
      hints: [
        "I have a screen, but I am not a movie theater.",
        "I can process information very fast.",
        "I have a brain, but it's called a CPU.",
        "I connect to the internet.",
        "You are likely using me right now."
      ]
    },
    {
      answer: "Toothbrush",
      hints: [
        "I have bristles, but I am not a broom.",
        "I live in the bathroom.",
        "You use me twice a day.",
        "I keep your smile bright.",
        "I clean your teeth."
      ]
    },
    {
      answer: "Comb",
      hints: [
        "I have teeth, but I don't bite.",
        "I am usually made of plastic.",
        "You use me in the morning.",
        "I help you look neat.",
        "I untangle your hair."
      ]
    },
    {
      answer: "Umbrella",
      hints: [
        "I have a handle and a canopy.",
        "I am useful on a rainy day.",
        "I can be folded up.",
        "I keep you dry.",
        "You hold me over your head."
      ]
    },
    {
      answer: "Shoes",
      hints: [
        "We come in pairs.",
        "We have tongues, but cannot speak.",
        "We have laces, but are not a corset.",
        "We protect your feet.",
        "You wear us outside."
      ]
    },
    {
      answer: "Eye",
      hints: [
        "I have a pupil, but I am not a student.",
        "I have a lens, but I am not a camera.",
        "I can be blue, green, or brown.",
        "I blink.",
        "I let you see the world."
      ]
    }
  ];

  const $ = (id) => document.getElementById(id);

  let currentRiddle = null;
  let guessesLeft = MAX_GUESSES;
  let hintIndex = 0;
  let roundOver = false;
  let lastRiddleIndex = -1;

  /* ---------- DOM refs ---------- */
  const livesEl = $('lives');
  const hintLabelEl = $('hint-label');
  const hintTextEl = $('hint-text');
  const guessInput = $('guess-input');
  const submitBtn = $('submit-guess');
  const statusMsg = $('status-msg');
  const nextBtn = $('next-riddle');

  /* ---------- Helpers ---------- */
  function pickRiddle() {
    let idx;
    do {
      idx = Math.floor(Math.random() * riddles.length);
    } while (idx === lastRiddleIndex && riddles.length > 1);
    lastRiddleIndex = idx;
    return riddles[idx];
  }

  function renderLives() {
    livesEl.innerHTML = '';
    for (let i = 0; i < MAX_GUESSES; i++) {
      const dot = document.createElement('span');
      dot.className = 'life' + (i < guessesLeft ? '' : ' spent');
      dot.textContent = i < guessesLeft ? '❤️' : '🖤';
      livesEl.appendChild(dot);
    }
  }

  function showHint() {
    hintLabelEl.textContent = 'Hint ' + (hintIndex + 1) + ' of ' + currentRiddle.hints.length;
    hintTextEl.textContent = currentRiddle.hints[hintIndex];
    hintTextEl.classList.remove('fade-in');
    void hintTextEl.offsetWidth; // restart animation
    hintTextEl.classList.add('fade-in');
  }

  function setStatus(text, type) {
    statusMsg.textContent = text;
    statusMsg.className = 'status-msg' + (type ? ' ' + type : '');
  }

  function endRound(won) {
    roundOver = true;
    guessInput.disabled = true;
    submitBtn.disabled = true;
    nextBtn.classList.add('is-visible');

    if (won) {
      setStatus('You got it! 🎉', 'success');
    } else {
      setStatus('Out of guesses! The answer was: ' + currentRiddle.answer, 'fail');
    }
  }

  /* ---------- Game flow ---------- */
  function startRound() {
    currentRiddle = pickRiddle();
    guessesLeft = MAX_GUESSES;
    hintIndex = 0;
    roundOver = false;

    guessInput.disabled = false;
    submitBtn.disabled = false;
    guessInput.value = '';
    guessInput.focus();
    nextBtn.classList.remove('is-visible');
    setStatus('');

    renderLives();
    showHint();
  }

  function submitGuess() {
    if (roundOver) return;

    const guess = guessInput.value.trim().toLowerCase();
    if (!guess) return;

    if (guess === currentRiddle.answer.toLowerCase()) {
      endRound(true);
      return;
    }

    guessesLeft--;
    renderLives();

    if (guessesLeft > 0) {
      hintIndex = Math.min(hintIndex + 1, currentRiddle.hints.length - 1);
      showHint();
      guessInput.value = '';
      guessInput.focus();
    } else {
      endRound(false);
    }
  }

  /* ---------- Events ---------- */
  submitBtn.addEventListener('click', submitGuess);
  guessInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitGuess();
  });
  nextBtn.addEventListener('click', startRound);

  /* ---------- Init ---------- */
  renderLives();
  startRound();
})();
