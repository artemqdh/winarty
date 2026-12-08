/* ===== Guess the City — pure vanilla JS ===== */
(function () {
  'use strict';

  const ROUND_TIME = 15; // seconds per round
  const CORRECT_POINTS = 100;
  const STREAK_BONUS = 20;

  const cities = [
    {
      name: "London",
      image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&h=450&fit=crop",
      options: ["London", "Dublin", "Edinburgh", "Manchester"],
      hints: ["This city is in Europe.", "It is famous for red double-decker buses.", "The River Thames flows through it."]
    },
    {
      name: "New York",
      image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&h=450&fit=crop",
      options: ["Chicago", "New York", "Toronto", "Boston"],
      hints: ["This city is in North America.", "It is known as 'The Big Apple'.", "Times Square is located here."]
    },
    {
      name: "Tokyo",
      image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&h=450&fit=crop",
      options: ["Seoul", "Beijing", "Tokyo", "Bangkok"],
      hints: ["This city is in Asia.", "It hosted the 2020 Summer Olympics.", "The Shibuya Crossing is famous here."]
    },
    {
      name: "Paris",
      image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&h=450&fit=crop",
      options: ["Rome", "Madrid", "Paris", "Berlin"],
      hints: ["This city is in Europe.", "The Eiffel Tower is here.", "The Louvre museum is located here."]
    },
    {
      name: "Rome",
      image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&h=450&fit=crop",
      options: ["Athens", "Rome", "Milan", "Barcelona"],
      hints: ["This city is in Europe.", "The Colosseum is located here.", "It is the capital of Italy."]
    },
    {
      name: "Sydney",
      image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&h=450&fit=crop",
      options: ["Melbourne", "Auckland", "Sydney", "Perth"],
      hints: ["This city is in Oceania.", "The Opera House is here.", "It is famous for its harbour bridge."]
    },
    {
      name: "Dubai",
      image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&h=450&fit=crop",
      options: ["Doha", "Abu Dhabi", "Dubai", "Riyadh"],
      hints: ["This city is in the Middle East.", "It is famous for ultra-modern architecture.", "The Burj Khalifa is located here."]
    },
    {
      name: "Rio de Janeiro",
      image: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=800&h=450&fit=crop",
      options: ["Sao Paulo", "Buenos Aires", "Rio de Janeiro", "Bogota"],
      hints: ["This city is in South America.", "It is famous for its Carnival festival.", "The Christ the Redeemer statue overlooks it."]
    },
    {
      name: "Cape Town",
      image: "https://images.unsplash.com/photo-1580619305218-8423a7ef79b4?w=800&h=450&fit=crop",
      options: ["Cape Town", "Johannesburg", "Nairobi", "Lagos"],
      hints: ["This city is in Africa.", "It is located near the Table Mountain.", "It is a coastal city in South Africa."]
    },
    {
      name: "Istanbul",
      image: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&h=450&fit=crop",
      options: ["Istanbul", "Cairo", "Moscow", "Lisbon"],
      hints: ["This city spans two continents.", "The Hagia Sophia is located here.", "It is famous for its grand bazaars."]
    }
  ];

  const $ = (id) => document.getElementById(id);

  const scoreEl = $('score');
  const streakEl = $('streak');
  const timerEl = $('timer');
  const imgEl = $('city-img');
  const spinnerEl = $('spinner');
  const optionsGrid = $('options-grid');
  const hintBox = $('hint-box');
  const gameoverModal = $('gameover-modal');
  const finalScoreEl = $('final-score');
  const finalMsgEl = $('final-msg');

  let deck = [];
  let cityIndex = 0;
  let score = 0;
  let streak = 0;
  let timeLeft = ROUND_TIME;
  let timerInterval = null;
  let roundLocked = false;
  let currentCity = null;
  let hintShown = false;

  /* ---------- Helpers ---------- */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function updateStats() {
    scoreEl.textContent = score;
    streakEl.textContent = streak;
    timerEl.textContent = timeLeft + 's';
    timerEl.classList.toggle('timer-low', timeLeft <= 5);
  }

  function startTimer() {
    stopTimer();
    timeLeft = ROUND_TIME;
    updateStats();
    timerInterval = setInterval(() => {
      timeLeft--;
      updateStats();
      if (timeLeft <= 0) {
        handleTimeout();
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  /* ---------- Round flow ---------- */
  function loadCity() {
    if (cityIndex >= deck.length) {
      endGame();
      return;
    }

    roundLocked = false;
    hintShown = false;
    currentCity = deck[cityIndex];

    /* Reset UI */
    imgEl.classList.add('hidden');
    imgEl.removeAttribute('src');
    imgEl.alt = '';
    imgEl.style.cssText = '';
    spinnerEl.style.display = 'block';
    hintBox.classList.remove('is-visible');
    hintBox.textContent = '';
    optionsGrid.innerHTML = '';

    /* Load image */
    imgEl.onload = () => {
      spinnerEl.style.display = 'none';
      imgEl.classList.remove('hidden');
    };
    imgEl.onerror = () => {
      spinnerEl.style.display = 'none';
      imgEl.classList.remove('hidden');
      imgEl.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#64748b;font-size:0.9rem;';
      imgEl.textContent = '⚠️ Image failed to load';
    };
    imgEl.src = currentCity.image;

    /* Build shuffled option buttons */
    const opts = shuffle(currentCity.options);
    opts.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.type = 'button';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleGuess(btn, opt));
      optionsGrid.appendChild(btn);
    });

    startTimer();
  }

  function handleGuess(btn, choice) {
    if (roundLocked) return;
    roundLocked = true;
    stopTimer();

    const buttons = optionsGrid.querySelectorAll('.option-btn');

    if (choice === currentCity.name) {
      /* Correct */
      streak++;
      const gained = CORRECT_POINTS + (streak - 1) * STREAK_BONUS;
      score += gained;
      btn.classList.add('correct');
      buttons.forEach((b) => { b.disabled = true; });
      updateStats();
      cityIndex++;
      setTimeout(loadCity, 2000);
    } else {
      /* Wrong */
      streak = 0;
      btn.classList.add('wrong');
      revealCorrect(buttons);
      showHint();
      updateStats();
      cityIndex++;
      setTimeout(loadCity, 4000);
    }
  }

  function handleTimeout() {
    if (roundLocked) return;
    roundLocked = true;
    stopTimer();

    streak = 0;
    const buttons = optionsGrid.querySelectorAll('.option-btn');
    revealCorrect(buttons);
    showHint();
    updateStats();
    cityIndex++;
    setTimeout(loadCity, 4000);
  }

  function revealCorrect(buttons) {
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.textContent === currentCity.name) b.classList.add('correct');
    });
  }

  function showHint() {
    if (hintShown || !currentCity.hints.length) return;
    hintShown = true;
    hintBox.textContent = '💡 ' + currentCity.hints[0];
    hintBox.classList.add('is-visible');
  }

  function endGame() {
    stopTimer();
    finalScoreEl.textContent = score;
    finalMsgEl.textContent = 'You played all ' + deck.length + ' cities. Final streak bonus included!';
    gameoverModal.classList.add('is-visible');
  }

  function startGame() {
    deck = shuffle(cities);
    cityIndex = 0;
    score = 0;
    streak = 0;
    timeLeft = ROUND_TIME;
    roundLocked = false;
    gameoverModal.classList.remove('is-visible');
    updateStats();
    loadCity();
  }

  /* ---------- Events ---------- */
  $('play-again').addEventListener('click', startGame);

  /* ---------- Init ---------- */
  startGame();
})();
