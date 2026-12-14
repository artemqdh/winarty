/* Winarty Gantt Chart Generator — pure SVG, 100% client-side */
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  var LABEL_W = 200;
  var ROW_H = 46;
  var HEADER_H = 64;
  var PAD_X = 16;
  var FONT = 'Inter, system-ui, -apple-system, sans-serif';

  var taskBody = document.getElementById('task-body');
  var addTaskBtn = document.getElementById('add-task-btn');
  var clearAllBtn = document.getElementById('clear-all-btn');
  var downloadSvgBtn = document.getElementById('download-svg-btn');
  var downloadPngBtn = document.getElementById('download-png-btn');
  var projectName = document.getElementById('project-name');
  var projectStart = document.getElementById('project-start');
  var ganttSvg = document.getElementById('gantt-svg');
  var ganttWrap = document.getElementById('gantt-wrap');
  var ganttEmpty = document.getElementById('gantt-empty');

  /* ---------- Date helpers (timezone-safe) ---------- */

  function parseDate(str) {
    if (!str) return null;
    var p = str.split('-');
    if (p.length !== 3) return null;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d) ? null : d;
  }

  function toISODate(d) {
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function dayDiff(a, b) { return Math.round((b - a) / 86400000); }

  function fmtDay(d) {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  function fmtMonth(d) {
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  /* ---------- Task rows ---------- */

  var COLORS = ['#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#f43f5e', '#3b82f6', '#ec4899', '#84cc16'];
  var colorIdx = 0;

  function nextColor() { var c = COLORS[colorIdx % COLORS.length]; colorIdx++; return c; }

  function addTaskRow(name, startISO, duration, color) {
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td><input type="text" class="gantt-task-name" maxlength="60" placeholder="Task name"></td>' +
      '<td><input type="date" class="gantt-task-start"></td>' +
      '<td><input type="number" class="gantt-task-dur" min="1" max="3650" value="5"></td>' +
      '<td><input type="color" class="gantt-task-color"></td>' +
      '<td><button type="button" class="gantt-del" title="Delete task" aria-label="Delete task">&times;</button></td>';
    var nameEl = tr.querySelector('.gantt-task-name');
    var startEl = tr.querySelector('.gantt-task-start');
    var durEl = tr.querySelector('.gantt-task-dur');
    var colorEl = tr.querySelector('.gantt-task-color');
    nameEl.value = name || '';
    startEl.value = startISO || toISODate(today());
    if (duration) durEl.value = duration;
    colorEl.value = color || nextColor();
    taskBody.appendChild(tr);
    render();
  }

  function readTasks() {
    var tasks = [];
    var rows = taskBody.querySelectorAll('tr');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var name = r.querySelector('.gantt-task-name').value.trim();
      var start = parseDate(r.querySelector('.gantt-task-start').value);
      var dur = parseInt(r.querySelector('.gantt-task-dur').value, 10);
      var color = r.querySelector('.gantt-task-color').value;
      if (!name || !start || !(dur > 0)) continue; // ignore invalid rows
      tasks.push({ name: name, start: start, dur: dur, color: color, row: i });
    }
    return tasks;
  }

  /* ---------- SVG rendering ---------- */

  function el(tag, attrs) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function truncate(s, max) {
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  }

  function render() {
    var tasks = readTasks();
    ganttSvg.innerHTML = '';

    if (!tasks.length) {
      ganttWrap.hidden = true;
      ganttEmpty.hidden = false;
      return;
    }
    ganttEmpty.hidden = true;
    ganttWrap.hidden = false;

    // Range
    var pStart = parseDate(projectStart.value) || today();
    var minStart = pStart, maxEnd = addDays(pStart, 1);
    tasks.forEach(function (t) {
      if (t.start < minStart) minStart = t.start;
      var end = addDays(t.start, t.dur);
      if (end > maxEnd) maxEnd = end;
    });
    var totalDays = dayDiff(minStart, maxEnd) + 1;

    // Scale: aim 600–1400px chart area
    var pxPerDay;
    if (totalDays <= 30) pxPerDay = 26;
    else if (totalDays <= 180) pxPerDay = 11;
    else pxPerDay = 3.6;
    if (totalDays * pxPerDay < 620) pxPerDay = Math.min(120, 620 / totalDays);
    if (totalDays * pxPerDay > 1500) pxPerDay = 1500 / totalDays;

    var chartW = totalDays * pxPerDay;
    var svgW = LABEL_W + chartW + PAD_X * 2;
    var svgH = HEADER_H + tasks.length * ROW_H + 24;

    ganttSvg.setAttribute('viewBox', '0 0 ' + svgW + ' ' + svgH);
    ganttSvg.setAttribute('width', svgW);
    ganttSvg.setAttribute('height', svgH);
    ganttSvg.style.width = svgW + 'px';
    ganttSvg.style.height = 'auto';

    function xOf(dayIndex) { return LABEL_W + dayIndex * pxPerDay; }

    // Background
    ganttSvg.appendChild(el('rect', {
      x: 0, y: 0, width: svgW, height: svgH, rx: 12,
      fill: '#0f172a', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 1
    }));
    // Header: title, subtitle, then centered date labels above the divider
    var pname = (projectName.value || 'Project').trim();
    var titleEl = el('text', {
      x: LABEL_W, y: 20, 'font-family': FONT, 'font-size': 15, 'font-weight': 700,
      fill: '#f1f5f9'
    });
    titleEl.textContent = truncate(pname, 60);
    ganttSvg.appendChild(titleEl);
    var subtitle = el('text', {
      x: LABEL_W, y: 37, 'font-family': FONT, 'font-size': 11, fill: '#64748b'
    });
    subtitle.textContent = minStart.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) +
      ' → ' + addDays(maxEnd, -1).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    ganttSvg.appendChild(subtitle);

    // Alternating row bands + grid
    // Adaptive tick step: never let date labels collide (~55-65px per 'Dec 14' label)
    var useMonthLabels = totalDays > 180;
    var tickStep;
    if (useMonthLabels) {
      tickStep = 0; // month ticks handled separately
    } else if (pxPerDay >= 60) tickStep = 1;
    else if (pxPerDay >= 30) tickStep = 2;
    else if (pxPerDay >= 20) tickStep = 3;
    else if (pxPerDay >= 14) tickStep = 5;
    else tickStep = 7;

    // Build tick day-indices
    var ticks = [];
    if (useMonthLabels) {
      var cur = new Date(minStart.getFullYear(), minStart.getMonth(), 1);
      var midx = dayDiff(minStart, cur);
      if (midx < 0) { cur = new Date(minStart.getFullYear(), minStart.getMonth() + 1, 1); midx = dayDiff(minStart, cur); }
      while (midx < totalDays) { ticks.push(midx); cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1); midx = dayDiff(minStart, cur); }
    } else {
      for (var td = 0; td < totalDays; td += tickStep) ticks.push(td);
      if (ticks[0] !== 0) ticks.unshift(0);
      if (ticks[ticks.length - 1] !== totalDays - 1) ticks.push(totalDays - 1);
    }

    for (var i = 0; i < tasks.length; i++) {
      var y = HEADER_H + i * ROW_H;
      if (i % 2 === 0) {
        ganttSvg.appendChild(el('rect', {
          x: LABEL_W, y: y, width: chartW, height: ROW_H,
          fill: 'rgba(148,163,184,0.05)'
        }));
      }
      // row separator
      ganttSvg.appendChild(el('line', {
        x1: LABEL_W, y1: y + ROW_H, x2: svgW - PAD_X, y2: y + ROW_H,
        stroke: 'rgba(148,163,184,0.12)', 'stroke-width': 1
      }));
    }

    // Vertical grid + centered tick labels
    ticks.forEach(function (d) {
      var gx = xOf(d);
      ganttSvg.appendChild(el('line', {
        x1: gx, y1: HEADER_H - 6, x2: gx, y2: svgH - 10,
        stroke: 'rgba(148,163,184,0.15)', 'stroke-width': 1
      }));
      var tickDate = addDays(minStart, d);
      var label = useMonthLabels ? fmtMonth(tickDate) : fmtDay(tickDate);
      var t = el('text', {
        x: gx + pxPerDay / 2, y: HEADER_H - 12, 'font-family': FONT, 'font-size': 11,
        fill: '#94a3b8', 'text-anchor': 'middle'
      });
      t.textContent = label;
      ganttSvg.appendChild(t);
    });
    // end boundary
    var endX = xOf(totalDays);
    ganttSvg.appendChild(el('line', {
      x1: endX, y1: HEADER_H - 6, x2: endX, y2: svgH - 10,
      stroke: 'rgba(148,163,184,0.3)', 'stroke-width': 1
    }));

    // Header divider
    ganttSvg.appendChild(el('line', {
      x1: LABEL_W, y1: HEADER_H - 6, x2: svgW - PAD_X, y2: HEADER_H - 6,
      stroke: 'rgba(148,163,184,0.3)', 'stroke-width': 1
    }));
    ganttSvg.appendChild(el('line', {
      x1: LABEL_W - 1, y1: 0, x2: LABEL_W - 1, y2: svgH,
      stroke: 'rgba(148,163,184,0.25)', 'stroke-width': 1
    }));

    // Today line (label rotated alongside to avoid header collisions)
    var todayIdx = dayDiff(minStart, today());
    if (todayIdx >= 0 && todayIdx <= totalDays) {
      var tx = xOf(todayIdx);
      ganttSvg.appendChild(el('line', {
        x1: tx, y1: HEADER_H - 6, x2: tx, y2: svgH - 10,
        stroke: '#f43f5e', 'stroke-width': 1.5, 'stroke-dasharray': '5 4'
      }));
      var todayLabel = el('text', {
        x: tx - 6, y: HEADER_H + tasks.length * ROW_H / 2, 'font-family': FONT,
        'font-size': 10, fill: '#f43f5e', 'font-weight': 700,
        transform: 'rotate(-90 ' + (tx - 6) + ' ' + (HEADER_H + tasks.length * ROW_H / 2) + ')',
        'text-anchor': 'middle'
      });
      todayLabel.textContent = 'Today';
      ganttSvg.appendChild(todayLabel);
    }

    // Tasks: labels + bars
    tasks.forEach(function (t, idx) {
      var y = HEADER_H + idx * ROW_H;
      var cy = y + ROW_H / 2;

      // Label
      var label = el('text', {
        x: LABEL_W - 14, y: cy + 4, 'font-family': FONT, 'font-size': 12.5,
        fill: '#cbd5e1', 'text-anchor': 'end'
      });
      label.textContent = truncate(t.name, 26);
      ganttSvg.appendChild(label);

      // Bar
      var startIdx = Math.max(0, dayDiff(minStart, t.start));
      var endIdx = Math.min(totalDays, dayDiff(minStart, addDays(t.start, t.dur)));
      var bx = xOf(startIdx);
      var bw = Math.max(6, (endIdx - startIdx) * pxPerDay - 4);
      var bar = el('rect', {
        x: bx, y: y + 9, width: bw, height: ROW_H - 18, rx: 6,
        fill: t.color, opacity: 0.92
      });
      ganttSvg.appendChild(bar);

      // Duration text inside bar
      if (bw > 46) {
        var bt = el('text', {
          x: bx + bw / 2, y: cy + 4, 'font-family': FONT, 'font-size': 11,
          'font-weight': 700, fill: '#ffffff', 'text-anchor': 'middle'
        });
        bt.textContent = t.dur + (t.dur === 1 ? ' day' : ' days');
        ganttSvg.appendChild(bt);
      }
    });
  }

  /* ---------- Export ---------- */

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  function exportSVG() {
    if (!readTasks().length) return;
    render();
    var xml = new XMLSerializer().serializeToString(ganttSvg);
    var blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + xml], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(blob, 'winarty-gantt-chart.svg');
  }

  function exportPNG() {
    if (!readTasks().length) return;
    render();
    var xml = new XMLSerializer().serializeToString(ganttSvg);
    var svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(svgBlob);
    var img = new Image();
    img.onload = function () {
      var scale = 2;
      var w = ganttSvg.viewBox.baseVal.width || parseFloat(ganttSvg.getAttribute('width'));
      var h = ganttSvg.viewBox.baseVal.height || parseFloat(ganttSvg.getAttribute('height'));
      var canvas = document.createElement('canvas');
      canvas.width = w * scale;
      canvas.height = h * scale;
      var c = canvas.getContext('2d');
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (blob) {
        if (blob) downloadBlob(blob, 'winarty-gantt-chart.png');
      }, 'image/png');
    };
    img.onerror = function () { URL.revokeObjectURL(url); };
    img.src = url;
  }

  /* ---------- Events ---------- */

  taskBody.addEventListener('input', render);
  taskBody.addEventListener('change', render);
  taskBody.addEventListener('click', function (e) {
    var btn = e.target.closest('.gantt-del');
    if (!btn) return;
    btn.closest('tr').remove();
    render();
  });

  addTaskBtn.addEventListener('click', function () {
    var lastStart = today();
    var rows = taskBody.querySelectorAll('tr');
    if (rows.length) {
      var lastDate = parseDate(rows[rows.length - 1].querySelector('.gantt-task-start').value);
      if (lastDate) lastStart = addDays(lastDate, 3);
    }
    addTaskRow('', toISODate(lastStart), 5);
  });

  clearAllBtn.addEventListener('click', function () {
    taskBody.innerHTML = '';
    render();
  });

  projectName.addEventListener('input', render);
  projectStart.addEventListener('input', render);

  downloadSvgBtn.addEventListener('click', exportSVG);
  downloadPngBtn.addEventListener('click', exportPNG);

  /* ---------- Init: 3 sample tasks ---------- */
  projectStart.value = toISODate(today());
  addTaskRow('Design mockups', toISODate(today()), 5);
  addTaskRow('Build & develop', toISODate(addDays(today(), 5)), 10);
  addTaskRow('Test & launch', toISODate(addDays(today(), 15)), 7);
})();
