/* ===== CSS Gradient Generator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const preview = $('gradient-preview');
  const stopsList = $('stops-list');
  const cssOutput = $('css-output');
  const MAX_STOPS = 8;

  // state: array of { color: '#rrggbb', pos: 0-100 }
  let stops = [
    { color: '#8b5cf6', pos: 0 },
    { color: '#22d3ee', pos: 100 },
  ];

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function buildGradient() {
    const type = $('gradient-type').value;
    const stopsStr = stops
      .map((s) => `${s.color} ${Math.round(s.pos)}%`)
      .join(', ');
    if (type === 'radial') {
      return `radial-gradient(circle, ${stopsStr})`;
    }
    const angle = parseInt($('gradient-angle').value, 10) || 0;
    return `linear-gradient(${angle}deg, ${stopsStr})`;
  }

  function render() {
    const gradient = buildGradient();
    preview.style.background = gradient;
    cssOutput.value = `background: ${gradient};`;
  }

  /* ---------- Stop rows ---------- */
  function makeStopRow(index) {
    const row = document.createElement('div');
    row.className = 'stop-row';
    row.dataset.index = index;

    const colorWrap = document.createElement('div');
    colorWrap.className = 'stop-color-wrap';
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.className = 'stop-color';
    picker.value = stops[index].color;
    picker.setAttribute('aria-label', `Color stop ${index + 1} color`);
    colorWrap.appendChild(picker);

    const posWrap = document.createElement('div');
    posWrap.className = 'stop-pos-wrap';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'stop-pos';
    slider.min = '0';
    slider.max = '100';
    slider.value = stops[index].pos;
    const posLabel = document.createElement('span');
    posLabel.className = 'stop-pos-label';
    posLabel.textContent = stops[index].pos + '%';
    posWrap.appendChild(slider);
    posWrap.appendChild(posLabel);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'stop-remove';
    removeBtn.textContent = '✕';
    removeBtn.title = 'Remove color stop';
    removeBtn.setAttribute('aria-label', `Remove color stop ${index + 1}`);

    row.appendChild(colorWrap);
    row.appendChild(posWrap);
    row.appendChild(removeBtn);

    picker.addEventListener('input', () => {
      stops[index].color = picker.value;
      render();
    });
    slider.addEventListener('input', () => {
      stops[index].pos = parseInt(slider.value, 10);
      posLabel.textContent = slider.value + '%';
      render();
    });
    removeBtn.addEventListener('click', () => {
      if (stops.length <= 2) return;
      stops.splice(index, 1);
      rebuildRows();
      render();
    });

    return row;
  }

  function rebuildRows() {
    stopsList.innerHTML = '';
    stops.forEach((_, i) => stopsList.appendChild(makeStopRow(i)));
    updateRemoveButtons();
  }

  function updateRemoveButtons() {
    const canRemove = stops.length > 2;
    stopsList.querySelectorAll('.stop-remove').forEach((b) => {
      b.disabled = !canRemove;
      b.classList.toggle('disabled', !canRemove);
    });
    $('btn-add-stop').disabled = stops.length >= MAX_STOPS;
  }

  /* ---------- Controls ---------- */
  $('gradient-type').addEventListener('change', () => {
    const isLinear = $('gradient-type').value === 'linear';
    $('angle-field').style.display = isLinear ? '' : 'none';
    render();
  });

  $('gradient-angle').addEventListener('input', () => {
    $('angle-value').textContent = $('gradient-angle').value;
    render();
  });

  $('btn-add-stop').addEventListener('click', () => {
    if (stops.length >= MAX_STOPS) return;
    // insert at evenly-spaced position or midpoint of largest gap
    const sorted = stops.slice().sort((a, b) => a.pos - b.pos);
    let bestPos = 50, bestGap = -1;
    for (let i = 0; i <= sorted.length; i++) {
      const lo = i === 0 ? 0 : sorted[i - 1].pos;
      const hi = i === sorted.length ? 100 : sorted[i].pos;
      if (hi - lo > bestGap) { bestGap = hi - lo; bestPos = Math.round((lo + hi) / 2); }
    }
    const palette = ['#f472b6', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f87171', '#facc15', '#2dd4bf'];
    const color = palette[stops.length % palette.length];
    stops.push({ color, pos: Math.max(0, Math.min(100, bestPos)) });
    rebuildRows();
    render();
  });

  $('btn-copy').addEventListener('click', async () => {
    const text = `background: ${buildGradient()};`;
    try {
      await navigator.clipboard.writeText(text);
      setStatus('CSS copied to clipboard!', 'is-success');
    } catch (e) {
      cssOutput.select();
      document.execCommand('copy');
      setStatus('CSS copied to clipboard!', 'is-success');
    }
  });

  rebuildRows();
  render();
})();
