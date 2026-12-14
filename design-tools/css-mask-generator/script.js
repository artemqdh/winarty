/* Winarty CSS Mask Generator — 100% client-side */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var preview = $('mask-preview');
  var stopsList = $('stops-list');
  var stopsEditor = $('stops-editor');
  var addStopBtn = $('add-stop-btn');
  var svgInput = $('svg-input');
  var cssOutput = $('css-output');
  var copyBtn = $('copy-css-btn');

  var MAX_STOPS = 4;
  var MIN_STOPS = 2;

  /* ---------- State ---------- */
  var maskType = 'linear';
  var params = {
    linear: { angle: 90 },
    radial: { shape: 'circle', x: 50, y: 50 },
    conic: { from: 0, x: 50, y: 50 }
  };
  // Shared stop list: { color, pos, trans }
  var stops = [
    { color: '#000000', pos: 0, trans: false },
    { color: '#000000', pos: 100, trans: true }
  ];

  /* ---------- Mask string builders ---------- */

  function stopString(s) {
    return (s.trans ? 'transparent' : s.color) + ' ' + s.pos + '%';
  }

  function sortedStops() {
    return stops.slice().sort(function (a, b) { return a.pos - b.pos; });
  }

  function buildMask() {
    if (maskType === 'svg') {
      var svg = svgInput.value.trim();
      if (!svg) return null;
      return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
    }
    var p = params[maskType];
    var list = sortedStops().map(stopString).join(', ');
    if (maskType === 'linear') {
      return 'linear-gradient(' + p.angle + 'deg, ' + list + ')';
    }
    if (maskType === 'radial') {
      return 'radial-gradient(' + p.shape + ' at ' + p.x + '% ' + p.y + '%, ' + list + ')';
    }
    // conic
    return 'conic-gradient(from ' + p.from + 'deg at ' + p.x + '% ' + p.y + '%, ' + list + ')';
  }

  /* ---------- Render ---------- */

  function render() {
    var mask = buildMask();
    if (mask) {
      preview.style.maskImage = mask;
      preview.style.webkitMaskImage = mask;
      preview.style.maskSize = '100% 100%';
      preview.style.webkitMaskSize = '100% 100%';
      preview.style.maskRepeat = 'no-repeat';
      preview.style.webkitMaskRepeat = 'no-repeat';
    }
    cssOutput.textContent = mask
      ? 'mask-image: ' + mask + ';\n' +
        '-webkit-mask-image: ' + mask + ';\n' +
        'mask-size: 100% 100%;\n' +
        'mask-repeat: no-repeat;'
      : '/* Paste SVG markup to generate a mask. */';
  }

  /* ---------- Stop list UI ---------- */

  function renderStops() {
    stopsList.innerHTML = '';
    sortedStops().forEach(function (s) {
      // keep array order synced with display order
      var row = document.createElement('div');
      row.className = 'stop-row';
      row.innerHTML =
        '<label class="stop-trans-wrap" title="Transparent">' +
          '<input type="checkbox" class="stop-trans"' + (s.trans ? ' checked' : '') + '> T' +
        '</label>' +
        '<input type="color" class="stop-color" value="' + s.color + '">' +
        '<input type="range" class="clip-slider stop-pos" min="0" max="100" value="' + s.pos + '" step="1">' +
        '<span class="clip-value stop-pos-val">' + s.pos + '%</span>' +
        '<button type="button" class="stop-remove" title="Remove stop"' +
          (stops.length <= MIN_STOPS ? ' disabled' : '') + '>×</button>';
      row._stop = s;
      stopsList.appendChild(row);
    });
    addStopBtn.disabled = stops.length >= MAX_STOPS;
  }

  stopsList.addEventListener('input', function (e) {
    var row = e.target.closest('.stop-row');
    if (!row) return;
    var s = row._stop;
    if (e.target.classList.contains('stop-pos')) {
      s.pos = parseInt(e.target.value, 10);
      row.querySelector('.stop-pos-val').textContent = s.pos + '%';
      render();
    } else if (e.target.classList.contains('stop-color')) {
      s.color = e.target.value;
      render();
    } else if (e.target.classList.contains('stop-trans')) {
      s.trans = e.target.checked;
      render();
    }
  });

  stopsList.addEventListener('click', function (e) {
    var btn = e.target.closest('.stop-remove');
    if (!btn || btn.disabled) return;
    var row = btn.closest('.stop-row');
    var idx = stops.indexOf(row._stop);
    if (idx > -1 && stops.length > MIN_STOPS) {
      stops.splice(idx, 1);
      renderStops();
      render();
    }
  });

  addStopBtn.addEventListener('click', function () {
    if (stops.length >= MAX_STOPS) return;
    // insert near the middle position for a sensible default
    var sorted = sortedStops();
    var mid = sorted[Math.floor(sorted.length / 2)];
    var pos = Math.min(100, Math.max(0, mid.pos + 10));
    stops.push({ color: '#a78bfa', pos: pos, trans: true });
    renderStops();
    render();
  });

  /* ---------- Type tabs ---------- */

  function setMaskType(type) {
    maskType = type;
    document.querySelectorAll('.mask-tab').forEach(function (tab) {
      var active = tab.dataset.mask === type;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    stopsEditor.hidden = type === 'svg';
    ['linear', 'radial', 'conic', 'svg'].forEach(function (t) {
      var el = $('ctrl-' + t);
      if (el) el.hidden = t !== type;
    });
    render();
  }

  document.querySelectorAll('.mask-tab').forEach(function (tab) {
    tab.addEventListener('click', function () { setMaskType(tab.dataset.mask); });
  });

  /* ---------- Param controls ---------- */

  function bindSlider(id, valId, setter) {
    var el = $(id), out = $(valId);
    el.addEventListener('input', function () {
      var v = parseInt(el.value, 10);
      setter(v);
      out.textContent = v + (id.indexOf('angle') > -1 || id.indexOf('from') > -1 ? '°' : '%');
      render();
    });
  }

  bindSlider('lin-angle', 'lin-angle-val', function (v) { params.linear.angle = v; });
  bindSlider('rad-x', 'rad-x-val', function (v) { params.radial.x = v; });
  bindSlider('rad-y', 'rad-y-val', function (v) { params.radial.y = v; });
  bindSlider('con-angle', 'con-angle-val', function (v) { params.conic.from = v; });
  bindSlider('con-x', 'con-x-val', function (v) { params.conic.x = v; });
  bindSlider('con-y', 'con-y-val', function (v) { params.conic.y = v; });

  $('rad-shape').addEventListener('change', function (e) {
    params.radial.shape = e.target.value;
    render();
  });

  svgInput.addEventListener('input', render);

  /* ---------- Copy ---------- */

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

  /* ---------- Init ---------- */
  renderStops();
  render();
})();
