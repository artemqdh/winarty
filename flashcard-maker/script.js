/* ===== Flashcard Maker — localStorage deck + 3D study mode ===== */
(function () {
  'use strict';

  const STORAGE_KEY = 'winarty_flashcards';

  const $ = (id) => document.getElementById(id);

  let cards = load();
  let currentIndex = 0;
  let flipped = false;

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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  }

  /* ---------- Mode tabs ---------- */
  const tabCreate = $('tab-create');
  const tabStudy = $('tab-study');
  const panelCreate = $('panel-create');
  const panelStudy = $('panel-study');

  function setMode(study) {
    tabCreate.classList.toggle('is-active', !study);
    tabStudy.classList.toggle('is-active', study);
    tabCreate.setAttribute('aria-selected', String(!study));
    tabStudy.setAttribute('aria-selected', String(study));
    panelCreate.hidden = study;
    panelStudy.hidden = !study;
    if (study) renderStudy();
  }

  tabCreate.addEventListener('click', () => setMode(false));
  tabStudy.addEventListener('click', () => setMode(true));

  /* ---------- Create mode ---------- */
  function addCard() {
    const front = $('front-input').value.trim();
    const back = $('back-input').value.trim();
    if (!front || !back) return;

    cards.push({
      id: Date.now() + Math.floor(Math.random() * 1000),
      front: front,
      back: back,
    });

    save();
    $('front-input').value = '';
    $('back-input').value = '';
    $('front-input').focus();
    renderCreateList();
  }

  function deleteCard(id) {
    cards = cards.filter((c) => c.id !== id);
    if (currentIndex >= cards.length) currentIndex = Math.max(0, cards.length - 1);
    save();
    renderCreateList();
    renderStudy();
  }

  function renderCreateList() {
    const list = $('fc-list');
    list.innerHTML = '';

    $('card-count').textContent = cards.length + (cards.length === 1 ? ' card' : ' cards');
    $('clear-deck').disabled = cards.length === 0;

    if (cards.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'fc-empty';
      empty.textContent = 'No cards yet — add your first flashcard above.';
      list.appendChild(empty);
      return;
    }

    cards.forEach((card, i) => {
      const item = document.createElement('div');
      item.className = 'fc-item';

      const text = document.createElement('div');
      text.className = 'fc-text';
      const strong = document.createElement('strong');
      strong.textContent = card.front;
      const small = document.createElement('small');
      small.textContent = card.back;
      text.appendChild(strong);
      text.appendChild(small);

      const del = document.createElement('button');
      del.className = 'fc-delete';
      del.type = 'button';
      del.textContent = '🗑';
      del.title = 'Delete card';
      del.setAttribute('aria-label', 'Delete card ' + (i + 1));
      del.addEventListener('click', () => deleteCard(card.id));

      item.appendChild(text);
      item.appendChild(del);
      list.appendChild(item);
    });
  }

  $('add-btn').addEventListener('click', addCard);
  $('front-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('back-input').focus(); } });
  $('back-input').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) addCard(); });

  $('clear-deck').addEventListener('click', () => {
    if (cards.length === 0) return;
    if (!confirm('Clear the entire deck? This cannot be undone.')) return;
    cards = [];
    currentIndex = 0;
    flipped = false;
    save();
    renderCreateList();
    renderStudy();
  });

  /* ---------- Study mode ---------- */
  function renderStudy() {
    const hasCards = cards.length > 0;
    $('study-stage').style.display = hasCards ? 'flex' : 'none';
    $('study-empty').hidden = hasCards;
    if (!hasCards) return;

    if (currentIndex >= cards.length) currentIndex = 0;
    const card = cards[currentIndex];

    $('front-text').textContent = card.front;
    $('back-text').textContent = card.back;
    $('counter').textContent = 'Card ' + (currentIndex + 1) + ' of ' + cards.length;

    /* Reset to front on card change */
    setFlipped(flipped);
  }

  function setFlipped(value) {
    flipped = value;
    $('flip-card').classList.toggle('flipped', flipped);
  }

  function go(delta) {
    if (cards.length === 0) return;
    currentIndex = (currentIndex + delta + cards.length) % cards.length;
    setFlipped(false);
    renderStudy();
  }

  function shuffle() {
    if (cards.length < 2) return;
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    currentIndex = 0;
    save();
    renderCreateList();
    setFlipped(false);
    renderStudy();
  }

  $('flip-card').addEventListener('click', () => setFlipped(!flipped));
  $('flip-card').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlipped(!flipped); }
  });
  $('prev-btn').addEventListener('click', () => go(-1));
  $('next-btn').addEventListener('click', () => go(1));
  $('shuffle-btn').addEventListener('click', shuffle);

  /* Keyboard nav in study mode */
  document.addEventListener('keydown', (e) => {
    if (panelStudy.hidden || cards.length === 0) return;
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === ' ') { e.preventDefault(); setFlipped(!flipped); }
  });

  /* ---------- Init ---------- */
  renderCreateList();
})();
