/* Winarty SVG Path Generator — 100% client-side Bézier editor */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var svg = $('path-canvas');
  var pathEl = $('preview-path');
  var handlesLayer = $('handles-layer');
  var presetSelect = $('preset-select');
  var clearBtn = $('clear-btn');
  var strokeWidth = $('stroke-width');
  var strokeWidthVal = $('stroke-width-val');
  var strokeColor = $('stroke-color');
  var strokeColorHex = $('stroke-color-hex');
  var fillMode = $('fill-mode');
  var fillColor = $('fill-color');
  var closePathCb = $('close-path');
  var showHandlesCb = $('show-handles');
  var svgOutput = $('svg-output');
  var copySvgBtn = $('copy-svg-btn');
  var copyDBtn = $('copy-d-btn');

  var VB = 400; // viewBox size

  /* ---------- State ---------- */
  // nodes: [{x, y, inHandle:{x,y}|null, outHandle:{x,y}|null}]
  var nodes = [];

  /* ---------- Presets ---------- */

  function pt(x, y, ih, oh) {
    return { x: x, y: y, inHandle: ih || null, outHandle: oh || null };
  }

  function heartPreset() {
    return [
      pt(200, 350, null, { x: 100, y: 280 }),
      pt(50, 150, { x: 50, y: 210 }, { x: 50, y: 100 }),
      pt(140, 70, { x: 90, y: 70 }, { x: 170, y: 70 }),
      pt(200, 105, { x: 190, y: 85 }, { x: 210, y: 85 }),
      pt(260, 70, { x: 230, y: 70 }, { x: 310, y: 70 }),
      pt(350, 150, { x: 350, y: 100 }, { x: 350, y: 210 }),
      pt(200, 350, { x: 300, y: 280 }, null)
    ];
  }

  function wavePreset() {
    var ns = [];
    for (var i = 0; i < 6; i++) {
      var x = 30 + i * 68;
      var y = 200 + 70 * Math.sin(i / 5 * Math.PI * 2 - Math.PI / 2);
      var n = { x: Math.round(x), y: Math.round(y), inHandle: null, outHandle: null };
      if (i > 0) n.inHandle = { x: Math.round(x - 34), y: Math.round(y) };
      if (i < 5) n.outHandle = { x: Math.round(x + 34), y: Math.round(y) };
      ns.push(n);
    }
    return ns;
  }

  // Smooth closed loop: handles at 1/3 & 2/3 toward neighbors (Catmull-Rom style)
  function smoothClosed(pts) {
    var n = pts.length, out = [];
    for (var i = 0; i < n; i++) {
      var p = pts[i], prev = pts[(i - 1 + n) % n], next = pts[(i + 1) % n];
      out.push(pt(p[0], p[1],
        { x: p[0] + (prev[0] - p[0]) * 0.35, y: p[1] + (prev[1] - p[1]) * 0.35 },
        { x: p[0] + (next[0] - p[0]) * 0.35, y: p[1] + (next[1] - p[1]) * 0.35 }));
    }
    return out;
  }

  var PRESETS = {
    heart: heartPreset,
    wave: wavePreset,
    arrow: function () {
      return [[80, 150], [220, 150], [220, 90], [340, 200], [220, 310], [220, 250], [80, 250]]
        .map(function (p) { return pt(p[0], p[1]); });
    },
    blob: function () {
      return smoothClosed([
        [200, 70], [295, 115], [335, 205], [285, 315],
        [115, 315], [65, 205], [105, 115]
      ]);
    },
    check: function () {
      return [pt(70, 210), pt(165, 305), pt(335, 105)];
    },
    bubble: function () {
      return [[105, 75], [295, 75], [335, 110], [335, 285], [255, 285], [228, 340], [200, 285], [65, 285], [65, 110]]
        .map(function (p) { return pt(p[0], p[1]); });
    },
    star: function () {
      var ns = [];
      for (var i = 0; i < 10; i++) {
        var a = (-90 + i * 36) * Math.PI / 180;
        var r = i % 2 === 0 ? 145 : 62;
        ns.push(pt(Math.round(200 + r * Math.cos(a)), Math.round(205 + r * Math.sin(a))));
      }
      return ns;
    }
  };

  /* ---------- Path generation ---------- */

  function fmt(n) {
    var r = Math.round(n * 10) / 10;
    return r % 1 === 0 ? String(r) : r.toFixed(1);
  }

  function buildPath() {
    if (nodes.length === 0) return '';
    var d = 'M ' + fmt(nodes[0].x) + ' ' + fmt(nodes[0].y);
    for (var i = 1; i < nodes.length; i++) {
      var prev = nodes[i - 1], cur = nodes[i];
      if (prev.outHandle && cur.inHandle) {
        d += ' C ' + fmt(prev.outHandle.x) + ' ' + fmt(prev.outHandle.y) +
             ', ' + fmt(cur.inHandle.x) + ' ' + fmt(cur.inHandle.y) +
             ', ' + fmt(cur.x) + ' ' + fmt(cur.y);
      } else {
        d += ' L ' + fmt(cur.x) + ' ' + fmt(cur.y);
      }
    }
    if (closePathCb.checked) d += ' Z';
    return d;
  }

  /* ---------- Render ---------- */

  function render() {
    var d = buildPath();
    pathEl.setAttribute('d', d);
    pathEl.setAttribute('fill', fillMode.value === 'solid' ? fillColor.value : 'none');
    pathEl.setAttribute('stroke', strokeColor.value);
    pathEl.setAttribute('stroke-width', strokeWidth.value);

    strokeWidthVal.textContent = strokeWidth.value + 'px';
    strokeColorHex.textContent = strokeColor.value;

    renderHandles();
    renderOutput(d);
  }

  function renderOutput(d) {
    var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    svgOutput.textContent =
      '<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">\n' +
      '  <path d="' + esc(d) + '" fill="' +
      (fillMode.value === 'solid' ? fillColor.value : 'none') +
      '" stroke="' + strokeColor.value + '" stroke-width="' + strokeWidth.value + '"/>\n' +
      '</svg>';
  }

  function renderHandles() {
    handlesLayer.innerHTML = '';
    if (!showHandlesCb.checked) return;
    var NS = 'http://www.w3.org/2000/svg';
    nodes.forEach(function (n, i) {
      // connector lines + handle dots
      [['inHandle', 'in'], ['outHandle', 'out']].forEach(function (pair) {
        var h = n[pair[0]];
        if (!h) return;
        var line = document.createElementNS(NS, 'line');
        line.setAttribute('x1', n.x); line.setAttribute('y1', n.y);
        line.setAttribute('x2', h.x); line.setAttribute('y2', h.y);
        line.setAttribute('class', 'handle-line');
        handlesLayer.appendChild(line);
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', h.x); c.setAttribute('cy', h.y);
        c.setAttribute('r', 5);
        c.setAttribute('class', 'handle-dot');
        c.dataset.idx = i; c.dataset.kind = 'handle'; c.dataset.which = pair[1];
        handlesLayer.appendChild(c);
      });
      // anchor
      var a = document.createElementNS(NS, 'circle');
      a.setAttribute('cx', n.x); a.setAttribute('cy', n.y);
      a.setAttribute('r', 7);
      a.setAttribute('class', 'anchor-dot');
      a.dataset.idx = i; a.dataset.kind = 'anchor';
      handlesLayer.appendChild(a);
    });
  }

  /* ---------- Coordinate conversion ---------- */

  function svgPoint(e) {
    var rect = svg.getBoundingClientRect();
    return {
      x: Math.min(VB, Math.max(0, (e.clientX - rect.left) / rect.width * VB)),
      y: Math.min(VB, Math.max(0, (e.clientY - rect.top) / rect.height * VB))
    };
  }

  /* ---------- Dragging ---------- */

  var drag = null;

  svg.addEventListener('pointerdown', function (e) {
    var t = e.target;
    if (!t.dataset || !t.dataset.kind) return;
    e.preventDefault();
    var idx = parseInt(t.dataset.idx, 10);
    var node = nodes[idx];
    if (!node) return;
    var p = svgPoint(e);

    if (t.dataset.kind === 'anchor') {
      if (e.altKey) {
        // Symmetric handle mode: create/adjust both handles around the anchor
        if (!node.inHandle && !node.outHandle) {
          node.inHandle = { x: node.x - 30, y: node.y };
          node.outHandle = { x: node.x + 30, y: node.y };
        }
        drag = { mode: 'sym', idx: idx, anchor: { x: node.x, y: node.y } };
      } else {
        drag = {
          mode: 'anchor', idx: idx,
          start: p,
          orig: {
            x: node.x, y: node.y,
            in: node.inHandle ? { x: node.inHandle.x, y: node.inHandle.y } : null,
            out: node.outHandle ? { x: node.outHandle.x, y: node.outHandle.y } : null
          }
        };
      }
    } else { // handle
      drag = { mode: 'handle', idx: idx, which: t.dataset.which };
    }

    svg.setPointerCapture(e.pointerId);
    presetSelect.value = 'custom';
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragEnd, { once: true });
  });

  function onDragMove(e) {
    if (!drag) return;
    var p = svgPoint(e);
    var node = nodes[drag.idx];
    if (!node) { drag = null; return; }

    if (drag.mode === 'anchor') {
      var dx = p.x - drag.start.x, dy = p.y - drag.start.y;
      node.x = Math.min(VB, Math.max(0, drag.orig.x + dx));
      node.y = Math.min(VB, Math.max(0, drag.orig.y + dy));
      if (drag.orig.in) { node.inHandle.x = drag.orig.in.x + dx; node.inHandle.y = drag.orig.in.y + dy; }
      if (drag.orig.out) { node.outHandle.x = drag.orig.out.x + dx; node.outHandle.y = drag.orig.out.y + dy; }
    } else if (drag.mode === 'handle') {
      var key = drag.which === 'in' ? 'inHandle' : 'outHandle';
      if (!node[key]) node[key] = { x: node.x, y: node.y };
      node[key].x = p.x;
      node[key].y = p.y;
    } else if (drag.mode === 'sym') {
      var vx = p.x - drag.anchor.x, vy = p.y - drag.anchor.y;
      node.inHandle = { x: Math.min(VB, Math.max(0, drag.anchor.x - vx)), y: Math.min(VB, Math.max(0, drag.anchor.y - vy)) };
      node.outHandle = { x: Math.min(VB, Math.max(0, drag.anchor.x + vx)), y: Math.min(VB, Math.max(0, drag.anchor.y + vy)) };
    }
    render();
  }

  var justDragged = false;

  function onDragEnd() {
    drag = null;
    justDragged = true;
    setTimeout(function () { justDragged = false; }, 0);
    window.removeEventListener('pointermove', onDragMove);
  }

  /* ---------- Add / delete points ---------- */

  svg.addEventListener('click', function (e) {
    // Only add when clicking the background grid — ignore path/handles and post-drag clicks
    if (justDragged) return;
    if (e.target !== svg && e.target.tagName !== 'rect') return;
    var p = svgPoint(e);
    if (nodes.length === 0) {
      nodes.push(pt(p.x, p.y));
    } else {
      // Insert after the segment whose chord is closest to the click
      var bestIdx = nodes.length - 1, bestDist = Infinity;
      for (var i = 0; i < nodes.length - 1; i++) {
        var a = nodes[i], b = nodes[i + 1];
        var abx = b.x - a.x, aby = b.y - a.y;
        var len2 = abx * abx + aby * aby || 1;
        var t = Math.min(1, Math.max(0, ((p.x - a.x) * abx + (p.y - a.y) * aby) / len2));
        var cx = a.x + abx * t, cy = a.y + aby * t;
        var dist = (p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy);
        if (dist < bestDist) { bestDist = dist; bestIdx = i; }
      }
      nodes.splice(bestIdx + 1, 0, pt(p.x, p.y));
    }
    presetSelect.value = 'custom';
    render();
  });

  function deleteNode(idx) {
    if (idx < 0 || idx >= nodes.length) return;
    nodes.splice(idx, 1);
    presetSelect.value = 'custom';
    render();
  }

  svg.addEventListener('dblclick', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.kind === 'anchor') {
      e.preventDefault();
      deleteNode(parseInt(t.dataset.idx, 10));
    }
  });

  svg.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.kind === 'anchor') {
      e.preventDefault();
      deleteNode(parseInt(t.dataset.idx, 10));
    }
  });

  /* ---------- Controls ---------- */

  presetSelect.addEventListener('change', function () {
    var key = presetSelect.value;
    if (key === 'custom' || !PRESETS[key]) return;
    nodes = PRESETS[key]().map(function (n) {
      return pt(n.x, n.y,
        n.inHandle ? { x: n.inHandle.x, y: n.inHandle.y } : null,
        n.outHandle ? { x: n.outHandle.x, y: n.outHandle.y } : null);
    });
    render();
  });

  clearBtn.addEventListener('click', function () {
    nodes = [];
    presetSelect.value = 'custom';
    render();
  });

  strokeWidth.addEventListener('input', render);
  strokeColor.addEventListener('input', function () {
    strokeColorHex.textContent = strokeColor.value;
    render();
  });
  fillMode.addEventListener('change', function () {
    fillColor.disabled = fillMode.value !== 'solid';
    render();
  });
  fillColor.addEventListener('input', render);
  closePathCb.addEventListener('change', render);
  showHandlesCb.addEventListener('change', render);

  /* ---------- Copy ---------- */

  function flash(btn) {
    var orig = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(function () { btn.textContent = orig; }, 1500);
  }

  function copyText(text, btn) {
    function done() { flash(btn); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text);
      done();
    }
  }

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

  copySvgBtn.addEventListener('click', function () { copyText(svgOutput.textContent, copySvgBtn); });
  copyDBtn.addEventListener('click', function () { copyText(buildPath(), copyDBtn); });

  /* ---------- Init: Heart preset ---------- */
  nodes = heartPreset();
  render();
})();
