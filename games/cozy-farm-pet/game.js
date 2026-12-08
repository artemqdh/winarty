/* ============================================================
   Cozy Pet Simulator — 2D canvas game engine (vanilla JS)
   1200x1200 world + camera follow · pet zones · eggs · joystick
   Stats per nearest pet: Happiness, Hunger, Level. Coins global.
   ============================================================ */
(function () {
  'use strict';

  const canvas   = document.getElementById('gameCanvas');
  const wrap     = document.getElementById('gameWrap');
  const ctx      = canvas.getContext('2d');
  const happinessVal = document.getElementById('happinessVal');
  const happinessBar = document.getElementById('happinessBar');
  const hungerVal    = document.getElementById('hungerVal');
  const hungerBar    = document.getElementById('hungerBar');
  const coinsVal     = document.getElementById('coinsVal');
  const levelVal     = document.getElementById('levelVal');
  const petCountEl   = document.getElementById('petsCount');
  const interactBtn  = document.getElementById('interactBtn');
  const feedBtn      = document.getElementById('feedBtn');
  const petActionBar = document.getElementById('petActionBar');
  const buyFoodBtn   = document.getElementById('buyFoodBtn');
  const feedPetBtn   = document.getElementById('feedPetBtn');
  const buyEggBtn    = document.getElementById('buyEggBtn');
  const hintMsg      = document.getElementById('hintMsg');

  const SAVE_KEY        = 'cozyPet_sim_state_v3';
  const LEGACY_KEY      = 'cozyPet_sim_state_v2';
  const WORLD_SIZE      = 1200;
  const INTERACT_DIST   = 95;
  const INTERACT_CD     = 2500;
  const HUNGER_DECAY_MS = 10000;
  const FOOD_PRICE      = 10;
  const EGG_PRICE       = 100;
  const FEEDS_PER_LEVEL = 5;
  const DAY_CYCLE_MS    = 120000;

  const PET_EMOJIS = ['🐶', '🐱', '🐰', '🦊', '🐹', '🐻'];
  // Hats are purchased in the Seed Shop; 'none' is always free
  const ACCESSORIES = [
    { id: 'none',   icon: '➖', name: 'None' },
    { id: 'tophat', icon: '🎩', name: 'Top Hat',   price: 50  },
    { id: 'crown',  icon: '👑', name: 'Crown',     price: 100 },
    { id: 'straw',  icon: '👒', name: 'Straw Hat', price: 150 },
  ];
  const ACCESSORY_MAP = {};
  ACCESSORIES.forEach(a => { ACCESSORY_MAP[a.id] = a; });
  const PET_BASE_COLORS = ['#b0763f', '#8a8a9a', '#c98b4b', '#c96a24', '#9a8a6a', '#7a6a8a'];
  const SPECIES_MAP = { chick: '🐤', cat: '🐱', pup: '🐶', fox: '🦊', sheep: '🐑' };

  /* ---------- pet zones (2x2 across the world) ---------- */
  const ZONES = [
    { x: 250, y: 250, w: 220, h: 220, name: 'Meadow'   },
    { x: 730, y: 250, w: 220, h: 220, name: 'Orchard'  },
    { x: 250, y: 730, w: 220, h: 220, name: 'Pondside' },
    { x: 730, y: 730, w: 220, h: 220, name: 'Hilltop'  },
  ];

  /* ---------- persistent state ---------- */
  function freshPet(zoneIdx, emoji, stats) {
    const z = ZONES[zoneIdx % ZONES.length];
    return {
      emoji: emoji || '🐶',
      baseColor: PET_BASE_COLORS[(zoneIdx + (emoji ? emoji.length : 0)) % PET_BASE_COLORS.length],
      zone: zoneIdx % ZONES.length,
      x: z.x + z.w / 2,
      y: z.y + z.h / 2,
      size: 40,
      state: 'idle', stateTimer: 0, tx: 0, ty: 0,
      face: 1, happy: 0, moving: false,
      happiness: stats && typeof stats.happiness === 'number' ? stats.happiness : 60,
      hunger:    stats && typeof stats.hunger    === 'number' ? stats.hunger    : 60,
      level:     stats && typeof stats.level     === 'number' ? stats.level     : 1,
      feeds:     stats && typeof stats.feeds     === 'number' ? stats.feeds     : 0,
    };
  }

  function defaultState() {
    return { coins: 0, food: 0, pets: [freshPet(0)], accessory: 'none', unlockedHats: [] };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        const d = defaultState();
        const merged = Object.assign(d, s);
        merged.pets = Array.isArray(s.pets) && s.pets.length ? s.pets : d.pets;
        return merged;
      }
    } catch (e) { /* fall through to migration */ }

    // migrate v2 save (single pet, shared stats)
    try {
      const old = JSON.parse(localStorage.getItem(LEGACY_KEY));
      if (old) {
        const pet = freshPet(0, loadPetEmoji(), {
          happiness: old.happiness, hunger: old.hunger,
          level: old.level, feeds: old.feeds,
        });
        return { coins: old.coins || 0, food: old.food || 0, pets: [pet], accessory: 'none', unlockedHats: [] };
      }
    } catch (e) { /* ignore */ }
    return defaultState();
  }
  const state = loadState();
  window.gameState = state; // single source of truth — shared with shop tooling
  function saveState() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  }

  function loadPetEmoji() {
    try {
      const c = JSON.parse(localStorage.getItem('pet_collection') || '[]');
      if (c.length) return SPECIES_MAP[c[c.length - 1]] || '🐶';
    } catch (e) { /* ignore */ }
    return '🐶';
  }
  // first pet uses the player's collected species if present
  if (!localStorage.getItem(SAVE_KEY) && !localStorage.getItem(LEGACY_KEY)) {
    state.pets[0].emoji = loadPetEmoji();
  }

  function coinsPerPet(pet) { return 5 + 2 * ((pet ? pet.level : 1) - 1); }

  /* ---------- world / camera ---------- */
  const world = { w: WORLD_SIZE, h: WORLD_SIZE };
  const view  = { w: 0, h: 0 };
  const cam   = { x: 0, y: 0 };

  const player = { x: 600, y: 600, size: 44, emoji: '🧑‍🌾', face: 1, moving: false, baseColor: '#8a5a34' };
  const keys   = { up: false, down: false, left: false, right: false };
  const joy    = { x: 0, y: 0, active: false };
  const hearts = [];
  const floatTexts = [];
  let decor = [];
  let obstacles = [];
  let lastTime = performance.now();
  let lastInteractAt = 0;
  let lastHungerDecay = performance.now();
  let lastNear = false;

  const WALK_TIME = 2;
  const IDLE_TIME = 3;

  /* ---------- day/night palette ---------- */
  const SKY_KEYS = [
    { t: 0.00, rgb: [168, 230, 207] },
    { t: 0.30, rgb: [255, 224, 178] },
    { t: 0.42, rgb: [255, 170, 165] },
    { t: 0.55, rgb: [120, 110, 160] },
    { t: 0.68, rgb: [26, 26, 46] },
    { t: 0.92, rgb: [60, 60, 90] },
    { t: 1.00, rgb: [168, 230, 207] },
  ];
  function skyColor(t) {
    let a = SKY_KEYS[0], b = SKY_KEYS[SKY_KEYS.length - 1];
    for (let i = 0; i < SKY_KEYS.length - 1; i++) {
      if (t >= SKY_KEYS[i].t && t <= SKY_KEYS[i + 1].t) { a = SKY_KEYS[i]; b = SKY_KEYS[i + 1]; break; }
    }
    const f = (t - a.t) / Math.max(0.0001, b.t - a.t);
    return [
      Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * f),
      Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * f),
      Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * f),
    ];
  }
  function nightFactor(t) {
    return Math.max(0, Math.min(1, (t - 0.5) / 0.2)) * (t < 0.95 ? 1 : (1 - t) / 0.05);
  }

  /* ---------- sizing & camera ---------- */
  function resize() {
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.w = rect.width;
    view.h = rect.height;
    canvas.width  = Math.round(rect.width  * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvas.style.width  = rect.width  + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateCamera();
  }

  function updateCamera() {
    cam.x = Math.max(0, Math.min(world.w - view.w, player.x - view.w / 2));
    cam.y = Math.max(0, Math.min(world.h - view.h, player.y - view.h / 2));
    // if view is somehow larger than world, center it
    if (view.w >= world.w) cam.x = (world.w - view.w) / 2;
    if (view.h >= world.h) cam.y = (world.h - view.h) / 2;
  }

  /* ---------- offscreen background (rendered once) ---------- */
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = WORLD_SIZE;
  bgCanvas.height = WORLD_SIZE;
  const bctx = bgCanvas.getContext('2d');

  function buildBackground() {
    const g = bctx;
    g.fillStyle = '#9ccc6a';
    g.fillRect(0, 0, world.w, world.h);

    g.fillStyle = 'rgba(255,255,255,0.05)';
    const tile = 96;
    for (let y = 0; y < world.h; y += tile) {
      for (let x = ((y / tile) % 2 === 0 ? 0 : tile); x < world.w; x += tile * 2) {
        g.fillRect(x, y, tile, tile);
      }
    }

    // dirt pathways (crossroads at world center 600,600)
    g.fillStyle = '#c8a06a';
    g.fillRect(60, 560, world.w - 120, 80);
    g.fillRect(560, 60, 80, world.w - 120);
    g.fillStyle = 'rgba(0,0,0,0.08)';
    g.fillRect(60, 620, world.w - 120, 20);
    g.fillRect(620, 60, 20, world.w - 120);

    // pet zones
    for (const z of ZONES) {
      g.fillStyle = 'rgba(190, 230, 150, 0.55)';
      g.beginPath();
      g.roundRect ? g.roundRect(z.x, z.y, z.w, z.h, 30) : g.rect(z.x, z.y, z.w, z.h);
      g.fill();
      g.strokeStyle = '#8a6240';
      g.lineWidth = 5;
      g.setLineDash([18, 12]);
      g.beginPath();
      g.roundRect ? g.roundRect(z.x + 8, z.y + 8, z.w - 16, z.h - 16, 24) : g.rect(z.x + 8, z.y + 8, z.w - 16, z.h - 16);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = 'rgba(90, 65, 35, 0.55)';
      g.font = '700 26px Nunito, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(z.name, z.x + z.w / 2, z.y + 40);
    }
  }

  /* ---------- world building: decor & obstacles ---------- */
  function inZone(x, y, pad) {
    return ZONES.some(z =>
      x > z.x - pad && x < z.x + z.w + pad && y > z.y - pad && y < z.y + z.h + pad);
  }

  function buildWorld() {
    // decor: flowers etc, strictly OUTSIDE pet zones
    decor = [];
    const items = ['🌼', '🌷', '🌻', '🍄', '🌿', '🌱', '🦋'];
    const target = Math.floor((world.w * world.h) / 26000);
    let guard = 0;
    while (decor.length < target && guard++ < target * 30) {
      const x = 30 + Math.random() * (world.w - 60);
      const y = 30 + Math.random() * (world.h - 60);
      if (inZone(x, y, 70)) continue;
      decor.push({
        emoji: items[Math.floor(Math.random() * items.length)],
        x, y,
        size: 18 + Math.random() * 14,
      });
    }

    // obstacles: trees & rocks, strictly OUTSIDE pet zones
    obstacles = [];
    const trees = 14, rocks = 10;
    guard = 0;
    while (obstacles.length < trees + rocks && guard++ < 800) {
      const isTree = obstacles.filter(o => o.emoji === '🌳').length < trees;
      const emoji = isTree ? '🌳' : '🪨';
      const r = isTree ? 34 : 22;
      const x = r + 40 + Math.random() * (world.w - 2 * r - 80);
      const y = r + 40 + Math.random() * (world.h - 2 * r - 80);
      if (inZone(x, y, 60)) continue;
      // don't block the central crossroads spawn
      if (Math.hypot(x - 600, y - 600) < 110) continue;
      obstacles.push({ emoji, x, y, r });
    }
  }

  function collideObstacles(e) {
    for (const o of obstacles) {
      const dx = e.x - o.x, dy = e.y - o.y;
      const dist = Math.hypot(dx, dy);
      const min = o.r + e.size * 0.32;
      if (dist < min && dist > 0.001) {
        e.x = o.x + (dx / dist) * min;
        e.y = o.y + (dy / dist) * min;
      }
    }
    e.x = Math.min(Math.max(e.x, e.size / 2), world.w - e.size / 2);
    e.y = Math.min(Math.max(e.y, e.size / 2), world.h - e.size / 2);
  }

  function zoneOfPet(pet) { return ZONES[pet.zone % ZONES.length]; }

  function clampPetToZone(pet) {
    const z = zoneOfPet(pet);
    pet.x = Math.min(Math.max(pet.x, z.x + pet.size / 2), z.x + z.w - pet.size / 2);
    pet.y = Math.min(Math.max(pet.y, z.y + pet.size / 2), z.y + z.h - pet.size / 2);
  }

  /* ---------- input ---------- */
  const KEYMAP = {
    KeyW: 'up', ArrowUp: 'up',
    KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
  };
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); tryInteract(); return; }
    const dir = KEYMAP[e.code];
    if (dir) { keys[dir] = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    const dir = KEYMAP[e.code];
    if (dir) keys[dir] = false;
  });

  function setupJoystick() {
    const zone = document.getElementById('joyZone');
    if (!zone || typeof nipplejs === 'undefined') return;
    if (!window.matchMedia('(pointer: coarse)').matches && !('ontouchstart' in window)) return;

    nipplejs.create({
      zone: zone,
      mode: 'dynamic',
      position: { left: '50%', top: '50%' },
      dynamicPage: true,
      color: '#7a5a34',
      restOpacity: 0.4,
    }).on('move', (evt, data) => {
      joy.x = data.vector.x;
      joy.y = data.vector.y;
      joy.active = true;
    }).on('end', () => {
      joy.x = 0; joy.y = 0; joy.active = false;
    });
  }

  interactBtn.addEventListener('click', tryInteract);
  feedBtn.addEventListener('click',    () => { const p = nearestPet(); if (p) feedPet(p); });
  feedPetBtn.addEventListener('click', () => { const p = nearestPet() || state.pets[0]; feedPet(p); });
  buyFoodBtn.addEventListener('click', buyFood);
  buyEggBtn.addEventListener('click',  buyEgg);

  /* ---------- pet queries ---------- */
  function nearestPet(maxDist) {
    let best = null, bestD = maxDist || Infinity;
    for (const p of state.pets) {
      const d = Math.hypot(p.x - player.x, p.y - player.y);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }
  function petInRange() {
    const p = nearestPet(INTERACT_DIST);
    return p;
  }

  /* ---------- interactions ---------- */
  function tryInteract() {
    const now = performance.now();
    if (now - lastInteractAt < INTERACT_CD) return;
    const pet = petInRange();
    if (!pet) { flashHint('Walk up to a pet first!'); return; }
    lastInteractAt = now;

    const gain = coinsPerPet(pet);
    pet.happiness = Math.min(100, pet.happiness + 8);
    state.coins += gain;
    pet.happy = 1.2;
    saveState();
    updateCoinUI();
    updateHUD();
    spawnHearts(pet.x, pet.y - pet.size / 2, 4);
    flashHint(`So cozy… +8 happiness, +${gain} coins!`);
  }

  function buyFood() {
    if (state.coins < FOOD_PRICE) {
      flashHint(`Need ${FOOD_PRICE} coins — pet your companions to earn more!`);
      return;
    }
    state.coins -= FOOD_PRICE;
    state.food += 1;
    saveState();
    updateCoinUI();
    updateHUD();
    flashHint('Got food! Tap 🍖 Feed Pet to make your pet happy.');
  }

  function buyEgg() {
    if (state.coins < EGG_PRICE) {
      flashHint(`Need ${EGG_PRICE} coins for an egg — keep petting!`);
      return;
    }
    const usedZones = new Set(state.pets.map(p => p.zone));
    let freeZone = -1;
    for (let i = 0; i < ZONES.length; i++) if (!usedZones.has(i)) { freeZone = i; break; }
    if (freeZone === -1) {
      flashHint('All pet zones are full — ${ZONES.length} companions max!');
      return;
    }
    state.coins -= EGG_PRICE;
    const emoji = PET_EMOJIS[Math.floor(Math.random() * PET_EMOJIS.length)];
    const pet = freshPet(freeZone, emoji);
    state.pets.push(pet);
    saveState();
    updateCoinUI();
    updateHUD();
    spawnFloatText(pet.x, pet.y - 60, '🥚 NEW FRIEND! 🐾', '#b0763f');
    spawnHearts(pet.x, pet.y - pet.size / 2, 6);
    flashHint(`${emoji} hatched in the ${ZONES[freeZone].name}! Walk over and say hi!`);
  }

  function feedPet(pet) {
    if (state.food <= 0) {
      flashHint('No food left — buy some with 🪙 coins first!');
      return;
    }
    state.food -= 1;
    pet.hunger = Math.min(100, pet.hunger + 20);
    pet.happiness = Math.min(100, pet.happiness + 10);
    pet.happy = 1.2;
    gainXP(pet);
    saveState();
    updateHUD();
    spawnHearts(pet.x, pet.y - pet.size / 2, 5);
    flashHint('Yum! +20 hunger, +10 happiness!');
  }

  function gainXP(pet) {
    pet.feeds += 1;
    if (pet.feeds % FEEDS_PER_LEVEL === 0) {
      pet.level += 1;
      spawnFloatText(pet.x, pet.y - pet.size - 10, '⭐ LEVEL UP! ⭐', '#b0763f');
      spawnHearts(pet.x, pet.y - pet.size / 2, 8);
      flashHint(`${pet.emoji} reached Level ${pet.level}! Petting now earns ${coinsPerPet(pet)} coins!`);
    }
  }

  let hintTimer = null;
  function flashHint(msg) {
    hintMsg.textContent = msg;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      hintMsg.textContent = 'Wander the zones · get close to a pet to pet or feed it!';
    }, 2800);
  }

  function spawnHearts(x, y, n) {
    for (let i = 0; i < n; i++) {
      hearts.push({
        x: x + (Math.random() - 0.5) * 30,
        y,
        vy: -(0.8 + Math.random() * 0.9),
        life: 1,
        decay: 0.012 + Math.random() * 0.008,
        emoji: Math.random() < 0.7 ? '❤️' : '💛',
        size: 16 + Math.random() * 10,
      });
    }
  }

  function spawnFloatText(x, y, text, color) {
    floatTexts.push({ x, y, text, color: color || '#7a5a34', life: 1, vy: -0.55 });
  }

  /* ---------- Coin UI: every coin display reads gameState.coins ---------- */
  function updateCoinUI() {
    const c = state.coins;
    if (coinsVal) coinsVal.textContent = c;
    if (buyFoodBtn) {
      buyFoodBtn.disabled = c < FOOD_PRICE;
      buyFoodBtn.style.opacity = c < FOOD_PRICE ? '.55' : '1';
    }
    if (buyEggBtn) {
      buyEggBtn.disabled = c < EGG_PRICE || state.pets.length >= ZONES.length;
      buyEggBtn.style.opacity = (c < EGG_PRICE || state.pets.length >= ZONES.length) ? '.55' : '1';
    }
  }
  window.updateCoinUI = updateCoinUI;

  /* ---------- HUD ---------- */
  function updateHUD() {
    const pet = nearestPet() || state.pets[0];
    happinessVal.textContent = Math.round(pet.happiness);
    happinessBar.style.width = pet.happiness + '%';
    hungerVal.textContent = Math.round(pet.hunger);
    hungerBar.style.width = pet.hunger + '%';
    updateCoinUI(); // coins + buy buttons always in sync with gameState.coins
    levelVal.textContent = pet.level;
    if (petCountEl) petCountEl.textContent = state.pets.length;

    buyFoodBtn.textContent = `🛒 Buy Food (${FOOD_PRICE} 🪙)`;
    buyEggBtn.textContent = `🥚 Buy Egg (${EGG_PRICE} 🪙)`;

    const hasFood = state.food > 0;
    feedPetBtn.classList.toggle('hidden', !hasFood);
    feedPetBtn.textContent = `🍖 Feed Pet (${state.food})`;

    const near = petInRange();
    petActionBar.style.display = near ? 'flex' : 'none';
    feedBtn.classList.toggle('hidden', !hasFood);
    feedBtn.textContent = `🍖 Feed (${state.food})`;
  }

  /* ---------- update ---------- */
  const PLAYER_SPEED = 2;
  const PET_SPEED     = 1.1;

  function update(dtSec, now) {
    // hunger decay for every pet
    if (now - lastHungerDecay >= HUNGER_DECAY_MS) {
      lastHungerDecay = now;
      state.pets.forEach(p => { p.hunger = Math.max(0, p.hunger - 1); });
      saveState();
      updateHUD();
    }

    // player movement
    let dx = 0, dy = 0;
    if (keys.left)  dx -= 1;
    if (keys.right) dx += 1;
    if (keys.up)    dy -= 1;
    if (keys.down)  dy += 1;
    if (joy.active) { dx += joy.x; dy += joy.y; }

    const len = Math.hypot(dx, dy);
    player.moving = len > 0.05;
    if (player.moving) {
      const nx = dx / len, ny = dy / len;
      const sp = PLAYER_SPEED * (keysActive() ? 1 : Math.min(len, 1)) * dtSec * 60;
      player.x += nx * sp;
      player.y += ny * sp;
      if (Math.abs(dx) > 0.01) player.face = dx > 0 ? 1 : -1;
      collideObstacles(player);
      updateCamera();
    }

    // pets
    for (const pet of state.pets) {
      pet.moving = false;
      pet.stateTimer -= dtSec;
      const z = zoneOfPet(pet);

      if (pet.state === 'idle') {
        if (pet.stateTimer <= 0) {
          pet.state = 'walk';
          pet.stateTimer = WALK_TIME;
          pet.tx = z.x + pet.size / 2 + Math.random() * (z.w - pet.size);
          pet.ty = z.y + pet.size / 2 + Math.random() * (z.h - pet.size);
        }
      } else {
        if (pet.stateTimer <= 0) {
          pet.state = 'idle';
          pet.stateTimer = IDLE_TIME;
        } else {
          const pdx = pet.tx - pet.x, pdy = pet.ty - pet.y;
          const dist = Math.hypot(pdx, pdy);
          if (dist < 8) {
            pet.state = 'idle';
            pet.stateTimer = IDLE_TIME;
          } else {
            const sp = PET_SPEED * dtSec * 60;
            pet.x += (pdx / dist) * sp;
            pet.y += (pdy / dist) * sp;
            pet.face = pdx > 0 ? 1 : -1;
            pet.moving = true;
          }
        }
      }
      clampPetToZone(pet);
      if (pet.happy > 0) pet.happy -= dtSec;
    }

    // particles
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.y += h.vy * dtSec * 60;
      h.life -= h.decay * dtSec * 60;
      if (h.life <= 0) hearts.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const t = floatTexts[i];
      t.y += t.vy * dtSec * 60;
      t.life -= 0.008 * dtSec * 60;
      if (t.life <= 0) floatTexts.splice(i, 1);
    }

    // proximity check every frame, DOM touched only on change
    const near = !!petInRange();
    if (near !== lastNear) {
      lastNear = near;
      petActionBar.style.display = near ? 'flex' : 'none';
      feedBtn.classList.toggle('hidden', state.food <= 0);
    }
  }

  function keysActive() {
    return keys.up || keys.down || keys.left || keys.right;
  }

  /* ---------- render ---------- */
  function draw(now) {
    const t = (now % DAY_CYCLE_MS) / DAY_CYCLE_MS;
    const [sr, sg, sb] = skyColor(t);
    const night = nightFactor(t);

    // screen-space sky
    ctx.clearRect(0, 0, view.w, view.h);
    ctx.fillStyle = `rgb(${sr},${sg},${sb})`;
    ctx.fillRect(0, 0, view.w, view.h);

    // pre-rendered static world: slice the bg at the camera position,
    // drawn 1:1 in screen space (no camera transform applied)
    const sx = Math.max(0, cam.x), sy = Math.max(0, cam.y);
    const sw = Math.min(view.w, world.w - sx), sh = Math.min(view.h, world.h - sy);
    if (sw > 0 && sh > 0) {
      ctx.drawImage(bgCanvas, sx, sy, sw, sh, sx - cam.x, sy - cam.y, sw, sh);
    }

    ctx.save();
    ctx.translate(-cam.x, -cam.y);

    // decor (outside zones, dims at night) — culled to viewport
    ctx.globalAlpha = 1 - night * 0.55;
    for (const d of decor) {
      if (!onScreen(d.x, d.y, d.size)) continue;
      ctx.font = d.size + 'px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.emoji, d.x, d.y);
    }
    ctx.globalAlpha = 1;

    // obstacles — culled
    for (const o of obstacles) {
      if (!onScreen(o.x, o.y, o.r * 1.4)) continue;
      ctx.font = (o.r * 2.2) + 'px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = 1 - night * 0.35;
      ctx.fillText(o.emoji, o.x, o.y + o.r * 0.4);
      ctx.globalAlpha = 1;
    }

    // pets then player — culled
    for (const pet of state.pets) {
      if (onScreen(pet.x, pet.y, pet.size)) {
        drawEntity(pet, pet.size, pet.emoji, now, pet.face, pet.happy, pet.baseColor);
      }
    }
    drawEntity(player, player.size, player.emoji, now, player.face, 0, player.baseColor);

    // equipped accessory floats above the farmer's head
    const acc = ACCESSORY_MAP[state.accessory || 'none'];
    if (acc && acc.id !== 'none' && onScreen(player.x, player.y, player.size)) {
      const bob = Math.sin(now / 300) * 2;
      ctx.globalAlpha = 1.0;
      ctx.font = Math.round(player.size * 0.55) + 'px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(acc.icon, player.x, player.y - player.size * 0.85 + bob);
    }

    // particles — culled
    for (const h of hearts) {
      if (!onScreen(h.x, h.y, 30)) continue;
      ctx.globalAlpha = Math.max(0, h.life);
      ctx.font = h.size + 'px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.emoji, h.x, h.y);
    }
    ctx.globalAlpha = 1;

    for (const ft of floatTexts) {
      if (!onScreen(ft.x, ft.y, 60)) continue;
      ctx.globalAlpha = Math.max(0, ft.life);
      ctx.font = '900 24px Sora, "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // screen-space night tint + vignette
    if (night > 0.01) {
      ctx.fillStyle = `rgba(10,10,40,${night * 0.28})`;
      ctx.fillRect(0, 0, view.w, view.h);
    }
    const grad = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.4, view.w / 2, view.h / 2, view.h);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(20,30,50,${0.18 + night * 0.25})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, view.w, view.h);
  }

  /* viewport culling: is world point inside the camera view? */
  function onScreen(x, y, pad) {
    return x > cam.x - pad && x < cam.x + view.w + pad &&
           y > cam.y - pad && y < cam.y + view.h + pad;
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawEntity(e, size, emoji, now, face, happy, baseColor) {
    const hop = e.moving ? Math.abs(Math.sin(now / 70)) * 5 : Math.sin(now / 500 + e.x) * 1.5;
    const happyScale = happy > 0 ? 1 + Math.sin((1.2 - happy) * Math.PI) * 0.25 : 1;

    ctx.save();
    ctx.translate(e.x, e.y - hop);

    ctx.fillStyle = baseColor;
    ctx.globalAlpha = 1.0;
    ctx.beginPath();
    ctx.ellipse(0, size * 0.4, size * 0.38, size * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(face * happyScale, happyScale);
    ctx.globalAlpha = 1.0;
    ctx.font = size + 'px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 0, -size * 0.05);
    ctx.restore();

    ctx.fillStyle = 'rgba(30,45,20,0.22)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + size * 0.42, size * 0.34, size * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---------- loop ---------- */
  function loop(now) {
    const dtSec = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    update(dtSec, now);
    draw(now);
    requestAnimationFrame(loop);
  }

  /* ---------- Inventory: farmer accessories ---------- */
  function setupInventory() {
    const btn = document.getElementById('inventoryBtn');
    const overlay = document.getElementById('inventoryOverlay');
    const grid = document.getElementById('accessoryGrid');
    const close = document.getElementById('inventoryClose');
    if (!btn || !overlay || !grid) return;

    function render() {
      grid.innerHTML = '';
      const unlocked = Array.isArray(state.unlockedHats) ? state.unlockedHats : [];
      ACCESSORIES.forEach((a) => {
        const isNone = a.id === 'none';
        const owned = isNone || unlocked.indexOf(a.id) !== -1;
        // locked hats shown greyed with a lock — not equippable
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'species-opt' + ((state.accessory || 'none') === a.id && owned ? ' sel' : '');
        b.style.opacity = owned ? '1' : '.55';
        b.innerHTML = '<span>' + a.icon + '</span>' + a.name + (owned ? '' : ' 🔒');
        b.addEventListener('click', () => {
          if (!owned) {
            flashHint('🔒 ' + a.name + ' — buy it in the 🛒 Seed Shop for ' + a.price + ' coins!');
            return;
          }
          state.accessory = a.id;
          saveState();
          render();
          flashHint(a.id === 'none' ? 'Accessory removed!' : a.name + ' equipped! 🎩');
        });
        grid.appendChild(b);
      });
      if (!unlocked.length) {
        const note = document.createElement('p');
        note.className = 'font-body text-xs text-[#96805f]';
        note.style.gridColumn = '1 / -1';
        note.textContent = '🔒 No hats yet — buy them in the 🛒 Seed Shop!';
        grid.appendChild(note);
      }
    }

    btn.addEventListener('click', () => { render(); overlay.classList.remove('hidden'); });
    if (close) close.addEventListener('click', () => overlay.classList.add('hidden'));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.add('hidden'); });
  }

  /* ---------- Pet Notebook (multi-pet roster) ---------- */
  function setupNotebook() {
    const btn = document.getElementById('notebookBtn');
    const panel = document.getElementById('notebookPanel');
    const close = document.getElementById('notebookClose');
    const list = document.getElementById('notebookList');
    if (!btn || !panel || !list) return;

    const ZONE_NAMES = ZONES.map(z => z.name);

    function render() {
      if (!state.pets.length) {
        list.innerHTML = '<p class="font-body text-sm text-[#96805f]">No pets hatched yet. Buy an egg!</p>';
        return;
      }
      list.innerHTML = state.pets.map((p, i) => {
        const mood = p.happiness >= 60 ? 'Happy 😊' : p.hunger <= 30 ? 'Hungry 🍗' : 'Okay 🙂';
        const zoneName = ZONE_NAMES[p.zone % ZONE_NAMES.length] || 'Farm';
        return '<div class="nb-row">' +
          '<span class="nb-icon">' + p.emoji + '</span>' +
          '<div><p class="nb-name">Pet ' + (i + 1) + ' · ' + mood + '</p>' +
          '<p class="nb-rar">' + zoneName + ' · Lv ' + p.level + '</p></div>' +
          '<span class="nb-status">🐾</span></div>';
      }).join('');
    }

    render();
    btn.addEventListener('click', () => { render(); panel.classList.toggle('open'); });
    if (close) close.addEventListener('click', () => panel.classList.remove('open'));
  }

  /* ---------- boot ---------- */
  if (state.accessory && !ACCESSORY_MAP[state.accessory]) state.accessory = 'none'; // legacy hats removed
  buildBackground();  // static world -> offscreen canvas, once
  buildWorld();       // decor + obstacles positions, once
  setupJoystick();
  setupInventory();
  setupNotebook();
  resize();
  updateHUD();
  window.addEventListener('resize', resize);
  requestAnimationFrame(loop);
})();
