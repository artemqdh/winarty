/* ===== 2048 — pure vanilla JS ===== */
(function () {
  'use strict';

  const SIZE = 4;
  const BEST_KEY = 'winarty_2048_best';

  const $ = (id) => document.getElementById(id);

  let board;          // 4x4 array of {v, id, isNew, merged} or null
  let score = 0;
  let best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
  let won = false;
  let over = false;
  let tileId = 0;
  let touchStart = null;
  const tileEls = {}; // tile id -> DOM element (enables slide transitions)

  /* ---------- Setup ---------- */
  function emptyBoard() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  }

  function spawnTile() {
    const empty = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (!board[r][c]) empty.push([r, c]);
      }
    }
    if (!empty.length) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    board[r][c] = {
      v: Math.random() < 0.9 ? 2 : 4,
      id: ++tileId,
      isNew: true,
      merged: false,
    };
  }

  function newGame() {
    board = emptyBoard();
    Object.keys(tileEls).forEach((id) => { tileEls[id].remove(); delete tileEls[id]; });
    score = 0;
    won = false;
    over = false;
    $('win-modal').classList.remove('is-visible');
    $('gameover-modal').classList.remove('is-visible');
    spawnTile();
    spawnTile();
    updateScore();
    render();
  }

  function updateScore() {
    $('score').textContent = score.toLocaleString();
    $('best').textContent = best.toLocaleString();
  }

  /* ---------- Move logic ---------- */
  /* Slide+merge one line (array of 4 cells) toward index 0.
     Returns {line, gained, moved} */
  function slideLine(line) {
    const tiles = line.filter(Boolean);
    const result = [];
    let gained = 0;
    let moved = false;

    for (let i = 0; i < tiles.length; i++) {
      if (i + 1 < tiles.length && tiles[i].v === tiles[i + 1].v) {
        const merged = { v: tiles[i].v * 2, id: ++tileId, isNew: false, merged: true };
        result.push(merged);
        gained += merged.v;
        i++; // skip the consumed tile — can't merge twice
      } else {
        result.push(tiles[i]);
      }
    }

    while (result.length < SIZE) result.push(null);

    /* Detect movement: compare positions/values */
    for (let i = 0; i < SIZE; i++) {
      const a = line[i], b = result[i];
      if (a !== b) moved = true;
      if (a && b && (a.v !== b.v || a.id !== b.id)) moved = true;
    }

    return { line: result, gained, moved };
  }

  function move(dir) {
    if (over) return;

    /* Build lines to process. dir: 'up'|'down'|'left'|'right' */
    let gained = 0;
    let moved = false;
    const newBoard = emptyBoard();

    for (let i = 0; i < SIZE; i++) {
      let line;
      if (dir === 'left') {
        line = board[i].slice();
      } else if (dir === 'right') {
        line = board[i].slice().reverse();
      } else if (dir === 'up') {
        line = [0, 1, 2, 3].map((r) => board[r][i]);
      } else { /* down */
        line = [3, 2, 1, 0].map((r) => board[r][i]);
      }

      const res = slideLine(line);
      gained += res.gained;
      moved = moved || res.moved;

      /* Write back, reversing where needed */
      const out = dir === 'right' || dir === 'down' ? res.line.slice().reverse() : res.line;
      for (let j = 0; j < SIZE; j++) {
        if (dir === 'left' || dir === 'right') {
          newBoard[i][j] = out[j];
        } else {
          newBoard[j][i] = out[j];
        }
      }
    }

    if (!moved) return;

    board = newBoard;
    score += gained;
    if (score > best) {
      best = score;
      localStorage.setItem(BEST_KEY, String(best));
    }

    /* Win check: any 2048 tile */
    if (!won) {
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (board[r][c] && board[r][c].v === 2048) {
            won = true;
            setTimeout(() => $('win-modal').classList.add('is-visible'), 350);
          }
        }
      }
    }

    /* Clear flags, spawn, check game over */
    board.forEach((row) => row.forEach((t) => { if (t) { t.isNew = false; t.merged = false; } }));
    spawnTile();

    if (isGameOver()) {
      over = true;
      $('final-score').textContent = 'Score: ' + score.toLocaleString();
      setTimeout(() => $('gameover-modal').classList.add('is-visible'), 350);
    }

    updateScore();
    render();
  }

  function isGameOver() {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (!board[r][c]) return false;
        const v = board[r][c].v;
        if (c + 1 < SIZE && board[r][c + 1] && board[r][c + 1].v === v) return false;
        if (r + 1 < SIZE && board[r + 1][c] && board[r + 1][c].v === v) return false;
      }
    }
    return true;
  }

  /* ---------- Rendering ---------- */
  function tileClass(v) {
    if (v <= 2048) return 'v' + v;
    return 'v-super';
  }

  function render() {
    const wrap = $('board-wrap');
    const boardEl = $('board');
    const rect = boardEl.getBoundingClientRect();
    const pad = 10;
    const gap = 10;
    const cellSize = (rect.width - pad * 2 - gap * 3) / 4;

    /* Reuse tile elements by id so they slide to their new positions */
    const live = new Set();
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const t = board[r][c];
        if (!t) continue;
        live.add(t.id);

        let el = tileEls[t.id];
        if (!el) {
          el = document.createElement('div');
          el.className = 'tile';
          wrap.appendChild(el);
          tileEls[t.id] = el;
        }
        el.className = 'tile ' + tileClass(t.v) + (t.isNew ? ' tile-new' : '') + (t.merged ? ' tile-merged' : '');
        el.textContent = t.v;

        const fontSize = t.v >= 1024 ? cellSize * 0.28 : t.v >= 128 ? cellSize * 0.34 : cellSize * 0.42;
        el.style.width = cellSize + 'px';
        el.style.height = cellSize + 'px';
        el.style.left = (pad + c * (cellSize + gap)) + 'px';
        el.style.top = (pad + r * (cellSize + gap)) + 'px';
        el.style.fontSize = fontSize + 'px';
      }
    }

    /* Remove tiles that no longer exist (merged away) */
    Object.keys(tileEls).forEach((id) => {
      if (!live.has(+id)) {
        tileEls[id].remove();
        delete tileEls[id];
      }
    });
  }

  /* ---------- Input ---------- */
  document.addEventListener('keydown', (e) => {
    const map = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    };
    if (map[e.key]) {
      e.preventDefault();
      move(map[e.key]);
    }
  });

  const wrap = $('board-wrap');
  wrap.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });

  wrap.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    touchStart = null;

    const absX = Math.abs(dx), absY = Math.abs(dy);
    if (Math.max(absX, absY) < 24) return; // too small — not a swipe

    if (absX > absY) {
      move(dx > 0 ? 'right' : 'left');
    } else {
      move(dy > 0 ? 'down' : 'up');
    }
  }, { passive: true });

  /* ---------- Buttons ---------- */
  $('new-game').addEventListener('click', newGame);
  $('retry-btn').addEventListener('click', newGame);
  $('keep-playing').addEventListener('click', () => {
    $('win-modal').classList.remove('is-visible');
  });

  /* ---------- Init ---------- */
  $('best').textContent = best.toLocaleString();
  newGame();
})();
