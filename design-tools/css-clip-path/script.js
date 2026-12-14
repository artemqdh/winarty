/* Winarty CSS Clip-Path Generator — 100% client-side */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var stage = $('clip-stage');
  var shapeEl = $('clip-shape');
  var handlesEl = $('clip-handles');
  var hintEl = $('clip-hint');
  var presetSelect = $('preset-select');
  var addPointBtn = $('add-point-btn');
  var cssOutput = $('css-output');
  var copyBtn = $('copy-css-btn');

  /* ---------- State ---------- */
  var shapeType = 'polygon';
  var points = []; // [{x, y}] percentages 0-100

  var PRESETS = {
    diamond: [[50, 0], [100, 50], [50, 100], [0, 50]],
    triangle: [[50, 0], [100, 100], [0, 100]],
    hexagon: [[25, 0], [75, 0], [100, 50], [75, 100], [25, 100], [0, 50]],
    arrow: [[0, 25], [55, 25], [55, 0], [100, 50], [55, 100], [55, 75], [0, 75]],
    bubble: [[12, 0], [88, 0], [88, 68], [58, 68], [50, 98], [42, 68], [12, 68]],
    trapezoid: [[20, 0], [80, 0], [100, 100], [0, 100]]
  };

  function starPoints() {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var angle = (-90 + i * 36) * Math.PI / 180;
      var r = i % 2 === 0 ? 48 : 20;
      pts.push([+(50 + r * Math.cos(angle)).toFixed(1), +(50 + r * Math.sin(angle)).toFixed(1)]);
    }
    return pts;
  }
  PRESETS.star = starPoints();

  /* ---------- Clip-path builders ---------- */

  function polygonPath() {
    return 'polygon(' + points.map(function (p) {
      return fmtNum(p.x) + '% ' + fmtNum(p.y) + '%';
    }).join(', ') + ')';
  }

  function currentPath() {
    if (shapeType === 'polygon') return polygonPath();
    if (shapeType === 'circle') {
      return 'circle(' + $('circle-radius').value + '% at ' + $('circle-x').value + '% ' + $('circle-y').value + '%)';
    }
    if (shapeType === 'ellipse') {
      return 'ellipse(' + $('ellipse-rx').value + '% ' + $('ellipse-ry').value + '% at ' + $('ellipse-x').value + '% ' + $('ellipse-y').value + '%)';
    }
    // inset
    var t = $('inset-top').value, r = $('inset-right').value,
        b = $('inset-bottom').value, l = $('inset-left').value,
        rd = $('inset-round').value;
    return 'inset(' + t + '% ' + r + '% ' + b + '% ' + l + '%' +
      (parseInt(rd, 10) > 0 ? ' round ' + rd + '%' : '') + ')';
  }

  function fmtNum(n) {
    return (Math.round(n * 10) / 10).toString();
  }

  /* ---------- Render ---------- */

  function render() {
    var path = currentPath();
    shapeEl.style.clipPath = path;
    shapeEl.style.webkitClipPath = path;

    // value labels
    document.querySelectorAll('.clip-slider-row').forEach(function (row) {
      var input = row.querySelector('.clip-slider');
      var out = row.querySelector('.clip-value');
      if (input && out) out.textContent = input.value + '%';
    });

    renderHandles();
    renderOutput(path);
  }

  function renderOutput(path) {
    cssOutput.textContent =
      'clip-path: ' + path + ';\n' +
      '-webkit-clip-path: ' + path + ';';
  }

  function renderHandles() {
    handlesEl.innerHTML = '';
    if (shapeType !== 'polygon') return;
    points.forEach(function (p, i) {
      var h = document.createElement('div');
      h.className = 'clip-handle';
      h.style.left = p.x + '%';
      h.style.top = p.y + '%';
      h.dataset.index = i;

      var x = document.createElement('span');
      x.className = 'clip-handle-x';
      x.textContent = '×';
      x.title = 'Delete point';
      x.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      x.addEventListener('click', function (e) {
        e.stopPropagation();
        deletePoint(i);
      });
      h.appendChild(x);

      h.addEventListener('pointerdown', startDrag);
      h.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        deletePoint(i);
      });
      handlesEl.appendChild(h);
    });
  }

  /* ---------- Polygon editing ---------- */

  function deletePoint(i) {
    if (points.length <= 3) return; // polygon needs at least 3 vertices
    points.splice(i, 1);
    presetSelect.value = 'custom';
    render();
  }

  function addPoint() {
    if (points.length < 3) return;
    // Insert at the midpoint of the longest edge — most useful placement
    var best = 0, bestLen = -1;
    for (var i = 0; i < points.length; i++) {
      var a = points[i], b = points[(i + 1) % points.length];
      var dx = b.x - a.x, dy = b.y - a.y;
      var len = dx * dx + dy * dy;
      if (len > bestLen) { bestLen = len; best = i; }
    }
    var a2 = points[best], b2 = points[(best + 1) % points.length];
    points.splice(best + 1, 0, {
      x: (a2.x + b2.x) / 2,
      y: (a2.y + b2.y) / 2
    });
    presetSelect.value = 'custom';
    render();
  }

  function loadPreset(key) {
    if (key === 'custom') return;
    var coords = PRESETS[key];
    if (!coords) return;
    points = coords.map(function (c) { return { x: c[0], y: c[1] }; });
    render();
  }

  /* ---------- Dragging ---------- */

  var dragIndex = -1;

  function startDrag(e) {
    e.preventDefault();
    dragIndex = parseInt(e.currentTarget.dataset.index, 10);
    e.currentTarget.setPointerCapture(e.pointerId);
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragEnd, { once: true });
  }

  function onDragMove(e) {
    if (dragIndex < 0 || dragIndex >= points.length) return;
    var rect = stage.getBoundingClientRect();
    var x = (e.clientX - rect.left) / rect.width * 100;
    var y = (e.clientY - rect.top) / rect.height * 100;
    points[dragIndex].x = Math.min(100, Math.max(0, x));
    points[dragIndex].y = Math.min(100, Math.max(0, y));
    presetSelect.value = 'custom';
    render();
  }

  function onDragEnd() {
    dragIndex = -1;
    window.removeEventListener('pointermove', onDragMove);
  }

  /* ---------- Shape switching ---------- */

  function setShape(type) {
    shapeType = type;
    document.querySelectorAll('.shape-tab').forEach(function (tab) {
      var active = tab.dataset.shape === type;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    ['polygon', 'circle', 'ellipse', 'inset'].forEach(function (t) {
      $('controls-' + t).hidden = t !== type;
    });
    hintEl.style.display = type === 'polygon' ? '' : 'none';
    if (type !== 'polygon') presetSelect.value = 'custom';
    render();
  }

  /* ---------- Events ---------- */

  document.querySelectorAll('.shape-tab').forEach(function (tab) {
    tab.addEventListener('click', function () { setShape(tab.dataset.shape); });
  });

  presetSelect.addEventListener('change', function () {
    setShape('polygon');
    loadPreset(presetSelect.value);
  });

  addPointBtn.addEventListener('click', addPoint);

  document.querySelectorAll('.clip-slider').forEach(function (slider) {
    slider.addEventListener('input', render);
  });

  copyBtn.addEventListener('click', function () {
    var text = cssOutput.textContent;
    function done() {
      var orig = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(function () { copyBtn.textContent = orig; }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text);
      done();
    }
  });

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- Init: Polygon + Diamond ---------- */
  points = PRESETS.diamond.map(function (c) { return { x: c[0], y: c[1] }; });
  presetSelect.value = 'diamond';
  render();
})();
