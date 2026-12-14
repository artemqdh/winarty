/* Winarty Project Timeline Calculator — CPM + pure SVG, 100% client-side */
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  var LABEL_W = 200;
  var ROW_H = 42;
  var HEADER_H = 64;
  var PAD_X = 16;
  var FONT = 'Inter, system-ui, -apple-system, sans-serif';

  var taskBody = document.getElementById('task-body');
  var addTaskBtn = document.getElementById('add-task-btn');
  var calculateBtn = document.getElementById('calculate-btn');
  var clearBtn = document.getElementById('clear-btn');
  var projectName = document.getElementById('project-name');
  var projectStart = document.getElementById('project-start');
  var errorBanner = document.getElementById('error-banner');
  var resultsEmpty = document.getElementById('results-empty');
  var resultsContent = document.getElementById('results-content');
  var tlSvg = document.getElementById('tl-svg');
  var breakdownBody = document.getElementById('breakdown-body');
  var statDuration = document.getElementById('stat-duration');
  var statEnddate = document.getElementById('stat-enddate');
  var statCritical = document.getElementById('stat-critical');

  /* ---------- Date helpers ---------- */

  function parseDate(str) {
    if (!str) return null;
    var p = str.split('-');
    if (p.length !== 3) return null;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d) ? null : d;
  }
  function toISODate(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function fmtDay(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function fmtFull(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }

  /* ---------- Task rows ---------- */

  var taskSeq = 0;
  function nextTaskId() { return 'task-' + (++taskSeq) + '-' + Date.now().toString(36); }

  function rebuildDepSelects(keepValues) {
    var rows = Array.prototype.slice.call(taskBody.querySelectorAll('tr'));
    var tasks = rows.map(function (r) {
      return { id: r.dataset.tid, name: r.querySelector('.tl-name').value.trim() || 'Task' };
    });
    rows.forEach(function (r, i) {
      var sel = r.querySelector('.tl-dep');
      var prev = sel.value;
      sel.innerHTML = '<option value="">None</option>';
      tasks.forEach(function (t, j) {
        if (j === i) return; // no self-dependency
        var opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.name;
        sel.appendChild(opt);
      });
      // restore previous selection if still valid
      if (keepValues && tasks.some(function (t) { return t.id === prev && t.id !== r.dataset.tid; })) sel.value = prev;
    });
  }

  function addTaskRow(name, duration, depId) {
    var tid = nextTaskId();
    var tr = document.createElement('tr');
    tr.dataset.tid = tid;
    tr.innerHTML =
      '<td><input type="text" class="tl-name text-input" maxlength="60" placeholder="Task name"></td>' +
      '<td><input type="number" class="tl-dur tl-num" min="1" max="3650" value="5"></td>' +
      '<td><select class="tl-dep tl-num"></select></td>' +
      '<td><button type="button" class="gantt-del tl-del" title="Delete task" aria-label="Delete task">&times;</button></td>';
    tr.querySelector('.tl-name').value = name || '';
    if (duration) tr.querySelector('.tl-dur').value = duration;
    taskBody.appendChild(tr);
    rebuildDepSelects(false);
    if (depId) {
      var sel = tr.querySelector('.tl-dep');
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === depId) { sel.value = depId; break; }
      }
    }
    return tr;
  }

  function readTasks() {
    var rows = taskBody.querySelectorAll('tr');
    var tasks = [];
    var validIds = {};
    rows.forEach(function (r) { validIds[r.dataset.tid] = true; });
    rows.forEach(function (r) {
      var name = r.querySelector('.tl-name').value.trim();
      var dur = parseInt(r.querySelector('.tl-dur').value, 10);
      if (!name || !(dur > 0)) return;
      var dep = r.querySelector('.tl-dep').value;
      tasks.push({
        id: r.dataset.tid,
        name: name,
        duration: dur,
        dependsOn: dep && validIds[dep] ? dep : null
      });
    });
    return tasks;
  }

  /* ---------- CPM ---------- */

  function computeSchedule(tasks) {
    var byId = {};
    tasks.forEach(function (t) { byId[t.id] = t; });

    // Topological sort via DFS — detects cycles
    var stateMap = {}; // 0=unvisited,1=in-stack,2=done
    var order = [];
    var cyclic = false;
    function dfs(id) {
      if (cyclic) return;
      var s = stateMap[id] || 0;
      if (s === 1) { cyclic = true; return; }
      if (s === 2) return;
      stateMap[id] = 1;
      var t = byId[id];
      if (t.dependsOn && byId[t.dependsOn]) dfs(t.dependsOn);
      stateMap[id] = 2;
      order.push(id);
    }
    tasks.forEach(function (t) { dfs(t.id); });
    if (cyclic) return { error: 'circular' };

    // Earliest Start / Finish (forward pass, topo order)
    var ES = {}, EF = {};
    order.forEach(function (id) {
      var t = byId[id];
      var es = 0;
      if (t.dependsOn && byId[t.dependsOn]) es = EF[t.dependsOn];
      ES[id] = es;
      EF[id] = es + t.duration;
    });

    var projectDur = Math.max.apply(null, tasks.map(function (t) { return EF[t.id]; }).concat([0]));

    // Latest Finish / Start (backward pass)
    var succ = {};
    tasks.forEach(function (t) {
      if (t.dependsOn && byId[t.dependsOn]) {
        (succ[t.dependsOn] = succ[t.dependsOn] || []).push(t.id);
      }
    });
    var LF = {}, LS = {}, slack = {};
    for (var i = order.length - 1; i >= 0; i--) {
      var id = order[i];
      var outs = succ[id] || [];
      var lf = projectDur;
      outs.forEach(function (s) { lf = Math.min(lf, LS[s]); });
      LF[id] = lf;
      LS[id] = lf - byId[id].duration;
      slack[id] = LS[id] - ES[id];
    }

    return { order: order, byId: byId, ES: ES, EF: EF, LS: LS, LF: LF, slack: slack, projectDur: projectDur };
  }

  /* ---------- SVG helpers ---------- */

  function el(tag, attrs) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function truncate(s, max) {
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  }

  function showError(msg) {
    errorBanner.innerHTML = '';
    var t = document.createElement('span');
    t.className = 'error-title'; t.textContent = 'Error';
    var d = document.createElement('span'); d.textContent = msg;
    errorBanner.appendChild(t); errorBanner.appendChild(d);
    errorBanner.classList.add('is-visible');
  }
  function hideError() { errorBanner.classList.remove('is-visible'); errorBanner.innerHTML = ''; }

  /* ---------- Render results ---------- */

  function renderResults(sched, tasks, startDate) {
    resultsEmpty.hidden = true;
    resultsContent.hidden = false;

    statDuration.textContent = sched.projectDur;
    statEnddate.textContent = fmtFull(addDays(startDate, sched.projectDur - 1));
    var critCount = tasks.filter(function (t) { return sched.slack[t.id] === 0; }).length;
    statCritical.textContent = critCount;

    // Breakdown table
    breakdownBody.innerHTML = '';
    tasks.forEach(function (t) {
      var tr = document.createElement('tr');
      var crit = sched.slack[t.id] === 0;
      tr.innerHTML =
        '<td>' + escapeHtml(t.name) + (t.dependsOn ? ' <span class="tl-dep-tag">after ' + escapeHtml(sched.byId[t.dependsOn] ? sched.byId[t.dependsOn].name : '?') + '</span>' : '') + '</td>' +
        '<td>' + t.duration + '</td>' +
        '<td>' + fmtDay(addDays(startDate, sched.ES[t.id])) + '</td>' +
        '<td>' + fmtDay(addDays(startDate, sched.EF[t.id] - 1)) + '</td>' +
        '<td>' + sched.slack[t.id] + '</td>' +
        '<td>' + (crit ? '<span class="tl-critical-mark">✓</span>' : '—') + '</td>';
      if (crit) tr.classList.add('tl-row-critical');
      breakdownBody.appendChild(tr);
    });

    renderSVG(sched, tasks, startDate);
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderSVG(sched, tasks, startDate) {
    tlSvg.innerHTML = '';
    var totalDays = sched.projectDur;
    var n = tasks.length;

    var pxPerDay;
    if (totalDays <= 30) pxPerDay = 26;
    else if (totalDays <= 180) pxPerDay = 11;
    else pxPerDay = 3.6;
    if (totalDays * pxPerDay < 620) pxPerDay = Math.min(120, 620 / totalDays);
    if (totalDays * pxPerDay > 1500) pxPerDay = 1500 / totalDays;

    var chartW = totalDays * pxPerDay;
    var svgW = LABEL_W + chartW + PAD_X * 2;
    var svgH = HEADER_H + n * ROW_H + 24;

    tlSvg.setAttribute('viewBox', '0 0 ' + svgW + ' ' + svgH);
    tlSvg.setAttribute('width', svgW);
    tlSvg.setAttribute('height', svgH);
    tlSvg.style.width = svgW + 'px';
    tlSvg.style.height = 'auto';

    function xOf(day) { return LABEL_W + day * pxPerDay; }

    // Background
    tlSvg.appendChild(el('rect', {
      x: 0, y: 0, width: svgW, height: svgH, rx: 12,
      fill: '#0f172a', stroke: 'rgba(148,163,184,0.18)', 'stroke-width': 1
    }));

    // Title + range
    var titleEl = el('text', {
      x: LABEL_W, y: 20, 'font-family': FONT, 'font-size': 15, 'font-weight': 700, fill: '#f1f5f9'
    });
    titleEl.textContent = truncate((projectName.value || 'Project').trim() || 'Project', 60);
    tlSvg.appendChild(titleEl);
    var subtitle = el('text', {
      x: LABEL_W, y: 37, 'font-family': FONT, 'font-size': 11, fill: '#64748b'
    });
    subtitle.textContent = fmtFull(startDate) + ' → ' + fmtFull(addDays(startDate, totalDays - 1)) +
      ' · ' + totalDays + ' days';
    tlSvg.appendChild(subtitle);

    // Row bands
    for (var i = 0; i < n; i++) {
      var ry = HEADER_H + i * ROW_H;
      if (i % 2 === 0) {
        tlSvg.appendChild(el('rect', { x: LABEL_W, y: ry, width: chartW, height: ROW_H, fill: 'rgba(148,163,184,0.05)' }));
      }
      tlSvg.appendChild(el('line', {
        x1: LABEL_W, y1: ry + ROW_H, x2: svgW - PAD_X, y2: ry + ROW_H,
        stroke: 'rgba(148,163,184,0.12)', 'stroke-width': 1
      }));
    }

    // Ticks (same adaptive logic as Gantt)
    var useMonthLabels = totalDays > 180;
    var tickStep;
    if (useMonthLabels) tickStep = 0;
    else if (pxPerDay >= 60) tickStep = 1;
    else if (pxPerDay >= 30) tickStep = 2;
    else if (pxPerDay >= 20) tickStep = 3;
    else if (pxPerDay >= 14) tickStep = 5;
    else tickStep = 7;

    var ticks = [];
    if (useMonthLabels) {
      var cur = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
      var midx = Math.round((cur - startDate) / 86400000);
      if (midx < 0) { cur = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 1); midx = Math.round((cur - startDate) / 86400000); }
      while (midx < totalDays) { ticks.push(midx); cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1); midx = Math.round((cur - startDate) / 86400000); }
    } else {
      for (var td = 0; td < totalDays; td += tickStep) ticks.push(td);
      if (ticks[0] !== 0) ticks.unshift(0);
      if (ticks[ticks.length - 1] !== totalDays - 1) ticks.push(totalDays - 1);
    }

    ticks.forEach(function (d) {
      var gx = xOf(d);
      tlSvg.appendChild(el('line', {
        x1: gx, y1: HEADER_H - 6, x2: gx, y2: svgH - 10,
        stroke: 'rgba(148,163,184,0.15)', 'stroke-width': 1
      }));
      var tickDate = addDays(startDate, d);
      var label = useMonthLabels ? tickDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : fmtDay(tickDate);
      var t = el('text', {
        x: gx + pxPerDay / 2, y: HEADER_H - 12, 'font-family': FONT, 'font-size': 11,
        fill: '#94a3b8', 'text-anchor': 'middle'
      });
      t.textContent = label;
      tlSvg.appendChild(t);
    });
    tlSvg.appendChild(el('line', {
      x1: xOf(totalDays), y1: HEADER_H - 6, x2: xOf(totalDays), y2: svgH - 10,
      stroke: 'rgba(148,163,184,0.3)', 'stroke-width': 1
    }));
    tlSvg.appendChild(el('line', {
      x1: LABEL_W, y1: HEADER_H - 6, x2: svgW - PAD_X, y2: HEADER_H - 6,
      stroke: 'rgba(148,163,184,0.3)', 'stroke-width': 1
    }));
    tlSvg.appendChild(el('line', {
      x1: LABEL_W - 1, y1: 0, x2: LABEL_W - 1, y2: svgH,
      stroke: 'rgba(148,163,184,0.25)', 'stroke-width': 1
    }));

    // Today line
    var todayIdx = Math.round((today() - startDate) / 86400000);
    if (todayIdx >= 0 && todayIdx <= totalDays) {
      var tx = xOf(todayIdx);
      tlSvg.appendChild(el('line', {
        x1: tx, y1: HEADER_H - 6, x2: tx, y2: svgH - 10,
        stroke: '#f43f5e', 'stroke-width': 1.5, 'stroke-dasharray': '5 4'
      }));
      var tl = el('text', {
        x: tx - 6, y: HEADER_H + n * ROW_H / 2, 'font-family': FONT, 'font-size': 10,
        fill: '#f43f5e', 'font-weight': 700, 'text-anchor': 'middle',
        transform: 'rotate(-90 ' + (tx - 6) + ' ' + (HEADER_H + n * ROW_H / 2) + ')'
      });
      tl.textContent = 'Today';
      tlSvg.appendChild(tl);
    }

    // Task bars — schedule order (topological)
    sched.order.forEach(function (id, idx) {
      var t = sched.byId[id];
      var ry = HEADER_H + idx * ROW_H;
      var cy = ry + ROW_H / 2;
      var crit = sched.slack[id] === 0;

      var label = el('text', {
        x: LABEL_W - 14, y: cy + 4, 'font-family': FONT, 'font-size': 12.5,
        fill: '#cbd5e1', 'text-anchor': 'end'
      });
      label.textContent = truncate(t.name, 26);
      tlSvg.appendChild(label);

      var bx = xOf(sched.ES[id]);
      var bw = Math.max(6, t.duration * pxPerDay - 4);
      var bar = el('rect', {
        x: bx, y: ry + 8, width: bw, height: ROW_H - 16, rx: 6,
        fill: crit ? '#06b6d4' : '#475569', opacity: crit ? 0.95 : 0.8
      });
      tlSvg.appendChild(bar);

      if (bw > 40) {
        var bt = el('text', {
          x: bx + bw / 2, y: cy + 4, 'font-family': FONT, 'font-size': 10.5,
          'font-weight': 700, fill: crit ? '#083344' : '#e2e8f0', 'text-anchor': 'middle'
        });
        bt.textContent = t.duration + 'd';
        tlSvg.appendChild(bt);
      }
    });
  }

  /* ---------- Calculate ---------- */

  function calculate() {
    hideError();
    var tasks = readTasks();
    if (!tasks.length) {
      resultsContent.hidden = true;
      resultsEmpty.hidden = false;
      return;
    }
    var sched = computeSchedule(tasks);
    if (sched.error === 'circular') {
      showError('Circular dependency detected. Please check your task dependencies.');
      return;
    }
    var startDate = parseDate(projectStart.value) || today();
    renderResults(sched, tasks, startDate);
  }

  /* ---------- Events ---------- */

  taskBody.addEventListener('input', function (e) {
    if (e.target.classList.contains('tl-dep')) rebuildDepSelects(true);
  });
  taskBody.addEventListener('click', function (e) {
    var btn = e.target.closest('.tl-del');
    if (!btn) return;
    btn.closest('tr').remove();
    rebuildDepSelects(true);
  });

  addTaskBtn.addEventListener('click', function () {
    addTaskRow('', 5);
    var rows = taskBody.querySelectorAll('tr');
    var last = rows[rows.length - 1];
    if (last) last.querySelector('.tl-name').focus();
  });

  calculateBtn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', function () {
    taskBody.innerHTML = '';
    resultsContent.hidden = true;
    resultsEmpty.hidden = false;
    hideError();
  });

  /* ---------- Init: 3 sample tasks ---------- */
  projectStart.value = toISODate(today());
  var r1 = addTaskRow('Design', 3);
  var r2 = addTaskRow('Build', 5);
  var r3 = addTaskRow('Review', 2);
  var r4 = addTaskRow('Launch', 4);
  rebuildDepSelects(false);
  // A(3d) → B(5d), C(2d); B → D(4d): duration 12, critical A→B→D
  r2.querySelector('.tl-dep').value = r1.dataset.tid;
  r3.querySelector('.tl-dep').value = r1.dataset.tid;
  r4.querySelector('.tl-dep').value = r2.dataset.tid;
  calculate();
})();
