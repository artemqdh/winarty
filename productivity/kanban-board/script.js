/* Winarty Kanban Board — local-first, 100% client-side */
(function () {
  'use strict';

  var STORAGE_KEY = 'winarty_kanban_board';

  var boardTitle = document.getElementById('board-title');
  var columnsEl = document.getElementById('kanban-columns');
  var addColumnBtn = document.getElementById('add-column-btn');
  var exportBtn = document.getElementById('export-btn');
  var exportPngBtn = document.getElementById('export-png-btn');
  var importBtn = document.getElementById('import-btn');
  var importInput = document.getElementById('import-input');
  var clearBtn = document.getElementById('clear-btn');
  var saveStatus = document.getElementById('save-status');
  var pngModal = document.getElementById('png-modal');
  var pngPreviewImg = document.getElementById('png-preview-img');
  var pngDownloadBtn = document.getElementById('png-download-btn');

  /* ---------- State ---------- */

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }

  function defaultState() {
    return {
      title: 'My Board',
      columns: [
        { id: uid(), name: 'To Do', cards: [] },
        { id: uid(), name: 'In Progress', cards: [] },
        { id: uid(), name: 'Done', cards: [] }
      ]
    };
  }

  var state = null;

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) { state = defaultState(); return; }
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.columns) && parsed.columns.length) {
        state = parsed;
        if (!state.title) state.title = 'My Board';
        state.columns.forEach(function (c) {
          if (!c.id) c.id = uid();
          if (!Array.isArray(c.cards)) c.cards = [];
          c.cards.forEach(function (card) { if (!card.id) card.id = uid(); });
        });
        return;
      }
    } catch (e) { /* fall through to default */ }
    state = defaultState();
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- Rendering ---------- */

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function render() {
    boardTitle.value = state.title || 'My Board';
    columnsEl.innerHTML = '';

    state.columns.forEach(function (col) {
      var colEl = document.createElement('div');
      colEl.className = 'kanban-col';
      colEl.dataset.colId = col.id;

      var head = document.createElement('div');
      head.className = 'kanban-col-head';
      head.innerHTML =
        '<input type="text" class="kanban-col-title" maxlength="40" value="' + escapeHtml(col.name) + '" aria-label="Column name">' +
        '<span class="kanban-count" title="' + col.cards.length + ' card' + (col.cards.length === 1 ? '' : 's') + '">' + col.cards.length + '</span>' +
        '<button type="button" class="kanban-col-del" title="Delete column" aria-label="Delete column">&times;</button>';
      colEl.appendChild(head);

      var cardsWrap = document.createElement('div');
      cardsWrap.className = 'kanban-cards';
      cardsWrap.dataset.colId = col.id;

      if (!col.cards.length) {
        var empty = document.createElement('div');
        empty.className = 'kanban-empty';
        empty.textContent = 'Drop cards here';
        cardsWrap.appendChild(empty);
      }

      col.cards.forEach(function (card) {
        var cardEl = document.createElement('div');
        cardEl.className = 'kanban-card';
        cardEl.draggable = true;
        cardEl.dataset.cardId = card.id;
        cardEl.dataset.colId = col.id;
        cardEl.innerHTML =
          '<div class="kanban-card-title" title="Double-click to edit">' + escapeHtml(card.title) + '</div>' +
          (card.desc ? '<div class="kanban-card-desc">' + escapeHtml(card.desc) + '</div>' : '') +
          '<div class="kanban-card-moves">' +
            '<button type="button" class="kanban-move-btn" data-dir="-1" title="Move to previous column" aria-label="Move to previous column">&larr;</button>' +
            '<button type="button" class="kanban-move-btn" data-dir="1" title="Move to next column" aria-label="Move to next column">&rarr;</button>' +
          '</div>' +
          '<button type="button" class="kanban-card-del" title="Delete card" aria-label="Delete card">&times;</button>';
        cardsWrap.appendChild(cardEl);
      });

      colEl.appendChild(cardsWrap);

      var addRow = document.createElement('div');
      addRow.className = 'kanban-add-row';
      addRow.innerHTML =
        '<input type="text" class="kanban-add-input" maxlength="120" placeholder="Add a card…">' +
        '<button type="button" class="kanban-add-btn">Add</button>';
      colEl.appendChild(addRow);

      columnsEl.appendChild(colEl);
    });
  }

  /* ---------- Mutations ---------- */

  function findCol(colId) {
    return state.columns.find(function (c) { return c.id === colId; });
  }
  function findCard(colId, cardId) {
    var col = findCol(colId);
    if (!col) return null;
    return col.cards.find(function (c) { return c.id === cardId; }) || null;
  }

  var saveFlashTimer = null;
  function flashSaved() {
    if (!saveStatus) return;
    saveStatus.textContent = 'Saving…';
    saveStatus.classList.add('is-saving');
    clearTimeout(saveFlashTimer);
    saveFlashTimer = setTimeout(function () {
      saveStatus.textContent = 'Saved locally ✓';
      saveStatus.classList.remove('is-saving');
    }, 500);
  }

  function commit() { save(); flashSaved(); render(); }

  /* ---------- Drag & drop ---------- */

  var dragCardId = null;
  var dragFromCol = null;

  columnsEl.addEventListener('dragstart', function (e) {
    var cardEl = e.target.closest('.kanban-card');
    if (!cardEl) return;
    dragCardId = cardEl.dataset.cardId;
    dragFromCol = cardEl.dataset.colId;
    cardEl.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', dragCardId); } catch (err) {}
  });

  columnsEl.addEventListener('dragend', function () {
    dragCardId = null; dragFromCol = null;
    var d = columnsEl.querySelector('.dragging');
    if (d) d.classList.remove('dragging');
    clearDragFeedback();
  });

  var dropPlaceholder = null;

  function clearDragFeedback() {
    columnsEl.querySelectorAll('.drag-over').forEach(function (el) { el.classList.remove('drag-over'); });
    if (dropPlaceholder && dropPlaceholder.parentNode) dropPlaceholder.parentNode.removeChild(dropPlaceholder);
    dropPlaceholder = null;
  }

  function insertIndexInWrap(wrap, clientY) {
    var cardEls = Array.prototype.slice.call(wrap.querySelectorAll('.kanban-card'));
    for (var i = 0; i < cardEls.length; i++) {
      var r = cardEls[i].getBoundingClientRect();
      if (clientY < r.top + r.height / 2) return i;
    }
    return cardEls.length;
  }

  function showDropPlaceholder(wrap, clientY) {
    var idx = insertIndexInWrap(wrap, clientY);
    var ph = dropPlaceholder;
    if (!ph) {
      ph = document.createElement('div');
      ph.className = 'kanban-drop-placeholder';
      dropPlaceholder = ph;
    }
    var cards = wrap.querySelectorAll('.kanban-card');
    if (idx < cards.length) wrap.insertBefore(ph, cards[idx]);
    else wrap.appendChild(ph);
    ph.dataset.index = idx;
    return ph;
  }

  columnsEl.addEventListener('dragover', function (e) {
    var wrap = e.target.closest('.kanban-cards');
    if (!wrap) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    var col = wrap.closest('.kanban-col');
    columnsEl.querySelectorAll('.drag-over').forEach(function (el) {
      if (el !== col) el.classList.remove('drag-over');
    });
    if (col) col.classList.add('drag-over');
    showDropPlaceholder(wrap, e.clientY);
  });

  columnsEl.addEventListener('dragleave', function (e) {
    var col = e.target.closest('.kanban-col');
    if (col && !col.contains(e.relatedTarget)) {
      col.classList.remove('drag-over');
      if (dropPlaceholder && dropPlaceholder.parentNode) {
        dropPlaceholder.parentNode.removeChild(dropPlaceholder);
        dropPlaceholder = null;
      }
    }
  });

  columnsEl.addEventListener('drop', function (e) {
    var wrap = e.target.closest('.kanban-cards');
    if (!wrap) return;
    e.preventDefault();
    var toColId = wrap.dataset.colId;
    var cardId = dragCardId || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
    if (!cardId || !dragFromCol) { clearDragFeedback(); return; }

    var fromCol = findCol(dragFromCol);
    var toCol = findCol(toColId);
    if (!fromCol || !toCol) { clearDragFeedback(); return; }

    var idx = fromCol.cards.findIndex(function (c) { return c.id === cardId; });
    if (idx === -1) { clearDragFeedback(); return; }
    var card = fromCol.cards.splice(idx, 1)[0];

    // Insert at placeholder position (or compute from pointer Y)
    var insertIdx;
    if (dropPlaceholder && dropPlaceholder.parentNode === wrap) {
      insertIdx = parseInt(dropPlaceholder.dataset.index, 10) || 0;
    } else {
      insertIdx = insertIndexInWrap(wrap, e.clientY);
    }
    // Same-column downward move: index was measured before removal, shift back one
    if (toColId === dragFromCol && insertIdx > idx) insertIdx--;
    toCol.cards.splice(insertIdx, 0, card);
    clearDragFeedback();
    commit();
  });

  /* ---------- Column/card actions (delegated) ---------- */

  columnsEl.addEventListener('click', function (e) {
    var colDel = e.target.closest('.kanban-col-del');
    if (colDel) {
      var colEl = colDel.closest('.kanban-col');
      var col = findCol(colEl.dataset.colId);
      if (col && state.columns.length <= 1) { alert('You need at least one column.'); return; }
      if (col && confirm('Delete column "' + col.name + '" and its ' + col.cards.length + ' card(s)?')) {
        state.columns = state.columns.filter(function (c) { return c.id !== col.id; });
        commit();
      }
      return;
    }

    var moveBtn = e.target.closest('.kanban-move-btn');
    if (moveBtn) {
      var mCardEl = moveBtn.closest('.kanban-card');
      var mColId = mCardEl.dataset.colId;
      var mCardId = mCardEl.dataset.cardId;
      var dir = parseInt(moveBtn.dataset.dir, 10);
      var colIdx = state.columns.findIndex(function (c) { return c.id === mColId; });
      var targetIdx = colIdx + dir;
      if (colIdx === -1 || targetIdx < 0 || targetIdx >= state.columns.length) return;
      var srcCol = state.columns[colIdx];
      var ci = srcCol.cards.findIndex(function (c) { return c.id === mCardId; });
      if (ci === -1) return;
      var mCard = srcCol.cards.splice(ci, 1)[0];
      var dstCol = state.columns[targetIdx];
      dstCol.cards.push(mCard);
      commit();
      return;
    }

    var cardDel = e.target.closest('.kanban-card-del');
    if (cardDel) {
      var cardEl = cardDel.closest('.kanban-card');
      var col = findCol(cardEl.dataset.colId);
      if (col) {
        col.cards = col.cards.filter(function (c) { return c.id !== cardEl.dataset.cardId; });
        commit();
      }
      return;
    }

    var addBtn = e.target.closest('.kanban-add-btn');
    if (addBtn) {
      var addRow = addBtn.closest('.kanban-add-row');
      var input = addRow.querySelector('.kanban-add-input');
      var title = input.value.trim();
      if (!title) { input.focus(); return; }
      var targetCol = findCol(addRow.closest('.kanban-col').dataset.colId);
      if (targetCol) {
        targetCol.cards.push({ id: uid(), title: title, desc: '' });
        commit();
      }
      return;
    }
  });

  columnsEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.classList.contains('kanban-add-input')) {
      e.preventDefault();
      e.target.closest('.kanban-add-row').querySelector('.kanban-add-btn').click();
    }
  });

  columnsEl.addEventListener('input', function (e) {
    if (e.target.classList.contains('kanban-col-title')) {
      var col = findCol(e.target.closest('.kanban-col').dataset.colId);
      if (col) { col.name = e.target.value; save(); flashSaved(); }
    }
  });

  // Card title edit on double-click → inline prompt-style edit via contenteditable swap
  columnsEl.addEventListener('dblclick', function (e) {
    var titleEl = e.target.closest('.kanban-card-title');
    if (!titleEl) return;
    var cardEl = titleEl.closest('.kanban-card');
    var card = findCard(cardEl.dataset.colId, cardEl.dataset.cardId);
    if (!card) return;
    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'kanban-card-edit';
    input.value = card.title;
    input.maxLength = 120;
    titleEl.replaceWith(input);
    input.focus(); input.select();
    var done = false;
    function finish(saveIt) {
      if (done) return; done = true;
      var val = input.value.trim();
      if (saveIt && val) card.title = val;
      commit();
    }
    input.addEventListener('blur', function () { finish(true); });
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); input.blur(); }
      if (ev.key === 'Escape') { done = true; commit(); }
    });
  });

  /* ---------- PNG export ---------- */

  var pngDataUrl = null;

  function wrapText(c, text, maxW) {
    var words = String(text).split(/\s+/);
    var lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (c.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }

  function renderBoardPNG() {
    var SCALE = 2;
    var COL_W = 230, COL_GAP = 18, PAD = 28;
    var BOARD_HEAD = 64;      // dedicated title zone above the columns
    var COL_HEAD_H = 52;      // column header strip inside each column
    var CARD_PAD = 10, CARD_GAP = 10, CARD_MIN_H = 46;

    // Measure card heights
    var meas = document.createElement('canvas').getContext('2d');
    meas.font = '600 15px Inter, system-ui, sans-serif';

    var colData = state.columns.map(function (col) {
      var cards = col.cards.map(function (card) {
        meas.font = '600 15px Inter, system-ui, sans-serif';
        var titleLines = wrapText(meas, card.title, COL_W - CARD_PAD * 2 - 16);
        meas.font = '400 12px Inter, system-ui, sans-serif';
        var descLines = card.desc ? wrapText(meas, card.desc, COL_W - CARD_PAD * 2 - 16).slice(0, 3) : [];
        var h = CARD_PAD * 2 + titleLines.length * 19 + descLines.length * 16 + 8;
        return { titleLines: titleLines, descLines: descLines, h: Math.max(CARD_MIN_H, h) };
      });
      var colH = COL_HEAD_H + cards.reduce(function (a, c) { return a + c.h + CARD_GAP; }, 0) + CARD_GAP;
      return { col: col, cards: cards, colH: colH };
    });

    var maxColH = Math.max.apply(null, colData.map(function (c) { return c.colH; }).concat([COL_HEAD_H + 60]));
    var W = PAD * 2 + state.columns.length * COL_W + (state.columns.length - 1) * COL_GAP;
    var colsTop = PAD + BOARD_HEAD;
    var H = colsTop + maxColH + PAD;

    var canvas = document.createElement('canvas');
    canvas.width = W * SCALE; canvas.height = H * SCALE;
    var c = canvas.getContext('2d');
    c.scale(SCALE, SCALE);

    // Background
    c.fillStyle = '#0b1120';
    c.fillRect(0, 0, W, H);

    // Title — dedicated header zone, never overlapped by columns
    c.fillStyle = '#f1f5f9';
    c.font = '700 24px Sora, Inter, system-ui, sans-serif';
    c.textBaseline = 'alphabetic';
    c.fillText(truncateText(c, state.title || 'My Board', W - PAD * 2), PAD, PAD + 30);
    c.fillStyle = '#64748b';
    c.font = '400 12px Inter, system-ui, sans-serif';
    c.fillText(state.columns.length + ' columns · ' + state.columns.reduce(function (a, col) { return a + col.cards.length; }, 0) + ' cards', PAD, PAD + 50);

    colData.forEach(function (cd, i) {
      var x = PAD + i * (COL_W + COL_GAP);
      var y = colsTop;
      // Column bg
      c.fillStyle = '#1e293b';
      roundRect(c, x, y, COL_W, cd.colH, 12);
      c.fill();
      c.strokeStyle = 'rgba(148,163,184,0.15)';
      c.lineWidth = 1;
      c.stroke();

      // Column header
      c.fillStyle = '#e2e8f0';
      c.font = '700 14px Inter, system-ui, sans-serif';
      c.fillText(truncateText(c, cd.col.name, COL_W - 52), x + 14, y + 32);
      // Count badge
      var cnt = String(cd.col.cards.length);
      c.font = '700 11px Inter, system-ui, sans-serif';
      var bw = c.measureText(cnt).width + 14;
      c.fillStyle = 'rgba(139,92,246,0.2)';
      roundRect(c, x + COL_W - 14 - bw, y + 14, bw, 18, 9);
      c.fill();
      c.fillStyle = '#c4b5fd';
      c.textAlign = 'center';
      c.fillText(cnt, x + COL_W - 14 - bw / 2, y + 27);
      c.textAlign = 'left';

      // Cards
      var cy = y + COL_HEAD_H + 4;
      cd.cards.forEach(function (card) {
        c.fillStyle = '#0f172a';
        c.strokeStyle = 'rgba(148,163,184,0.18)';
        roundRect(c, x + 8, cy, COL_W - 16, card.h, 8);
        c.fill(); c.stroke();
        var ty = cy + CARD_PAD + 13;
        c.fillStyle = '#f1f5f9';
        c.font = '600 15px Inter, system-ui, sans-serif';
        card.titleLines.forEach(function (ln) { c.fillText(ln, x + 8 + CARD_PAD, ty); ty += 19; });
        if (card.descLines.length) {
          ty += 2;
          c.fillStyle = '#94a3b8';
          c.font = '400 12px Inter, system-ui, sans-serif';
          card.descLines.forEach(function (ln) { c.fillText(ln, x + 8 + CARD_PAD, ty); ty += 16; });
        }
        cy += card.h + CARD_GAP;
      });
    });

    return canvas;
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function truncateText(c, text, maxW) {
    if (c.measureText(text).width <= maxW) return text;
    var s = text;
    while (s.length > 1 && c.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }

  exportPngBtn.addEventListener('click', function () {
    if (!state.columns.length) return;
    var canvas = renderBoardPNG();
    pngDataUrl = canvas.toDataURL('image/png');
    pngPreviewImg.onload = function () { pngModal.hidden = false; };
    pngPreviewImg.src = pngDataUrl;
  });

  pngDownloadBtn.addEventListener('click', function () {
    if (!pngDataUrl) return;
    var a = document.createElement('a');
    a.href = pngDataUrl; a.download = 'winarty-kanban-board.png';
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
  });

  pngModal.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close') || e.target === pngModal) pngModal.hidden = true;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !pngModal.hidden) pngModal.hidden = true;
  });

  /* ---------- Board-level actions ---------- */

  boardTitle.addEventListener('input', function () {
    state.title = boardTitle.value;
    save();
  });

  addColumnBtn.addEventListener('click', function () {
    state.columns.push({ id: uid(), name: 'New Column', cards: [] });
    commit();
    var titles = columnsEl.querySelectorAll('.kanban-col-title');
    var last = titles[titles.length - 1];
    if (last) { last.focus(); last.select(); }
  });

  exportBtn.addEventListener('click', function () {
    save();
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'winarty-kanban-board.json';
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  });

  importBtn.addEventListener('click', function () { importInput.click(); });

  importInput.addEventListener('change', function () {
    var file = importInput.files && importInput.files[0];
    importInput.value = '';
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.columns) || !parsed.columns.length) {
          alert('Invalid board file — no columns found.');
          return;
        }
        parsed.columns.forEach(function (c) {
          if (typeof c.name !== 'string' || !Array.isArray(c.cards)) throw new Error('bad column');
          c.cards.forEach(function (card) {
            if (!card || typeof card.title !== 'string') throw new Error('bad card');
          });
        });
        if (!confirm('Import this board? It will replace your current board.')) return;
        state = {
          title: typeof parsed.title === 'string' && parsed.title ? parsed.title : 'My Board',
          columns: parsed.columns.map(function (c) {
            return {
              id: c.id || uid(),
              name: c.name,
              cards: c.cards.map(function (card) {
                return { id: card.id || uid(), title: card.title, desc: card.desc || '' };
              })
            };
          })
        };
        commit();
      } catch (err) {
        alert('Could not import that file — it does not look like a Winarty Kanban export.');
      }
    };
    reader.readAsText(file);
  });

  clearBtn.addEventListener('click', function () {
    if (!confirm('Clear the entire board? This cannot be undone.')) return;
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
    commit();
  });

  /* ---------- Init ---------- */
  load();
  render();
})();
