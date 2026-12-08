/* ===== Decision Wheel — SVG segments + CSS rotation spin ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const MAX_OPTIONS = 12;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const CX = 100, CY = 100, R = 96;
  const SPIN_MS = 4000;

  const PALETTE = [
    '#7c3aed', '#2563eb', '#0891b2', '#059669', '#d97706',
    '#dc2626', '#db2777', '#9333ea', '#4f46e5', '#0d9488',
    '#ca8a04', '#475569',
  ];

  let options = [];
  let rotation = 0;        // accumulated degrees
  let spinning = false;

  /* ---------- Wheel rendering ---------- */
  function getOptions() {
    return $('options-input').value
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .slice(0, MAX_OPTIONS);
  }

  function polar(angleDeg, radius) {
    /* angle measured clockwise from 12 o'clock */
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: CX + radius * Math.sin(rad),
      y: CY - radius * Math.cos(rad),
    };
  }

  function segmentPath(a0, a1) {
    const p0 = polar(a0, R);
    const p1 = polar(a1, R);
    const largeArc = a1 - a0 > 180 ? 1 : 0;
    return `M ${CX} ${CY} L ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A ${R} ${R} 0 ${largeArc} 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} Z`;
  }

  function renderWheel() {
    const svg = $('wheel-svg');
    svg.innerHTML = '';

    const n = options.length;
    if (n === 0) {
      const text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', CX);
      text.setAttribute('y', CY + 4);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('fill', '#64748b');
      text.setAttribute('font-size', '11');
      text.setAttribute('font-weight', '600');
      text.textContent = 'Add options';
      svg.appendChild(text);
      return;
    }

    const seg = 360 / n;

    /* Outer ring */
    const ring = document.createElementNS(SVG_NS, 'circle');
    ring.setAttribute('cx', CX);
    ring.setAttribute('cy', CY);
    ring.setAttribute('r', R + 2);
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', 'rgba(148,163,184,0.35)');
    ring.setAttribute('stroke-width', '3');
    svg.appendChild(ring);

    options.forEach((label, i) => {
      const a0 = i * seg;
      const a1 = (i + 1) * seg;

      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', segmentPath(a0, a1));
      path.setAttribute('fill', PALETTE[i % PALETTE.length]);
      path.setAttribute('stroke', 'rgba(8,11,18,0.6)');
      path.setAttribute('stroke-width', '1.5');
      svg.appendChild(path);

      /* Label at mid-angle, radius ~62% — rotated radially, flipped when on left half */
      const mid = a0 + seg / 2;
      const lp = polar(mid, R * 0.62);
      const flip = mid > 90 && mid < 270 ? 180 : 0;

      const text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', lp.x.toFixed(2));
      text.setAttribute('y', lp.y.toFixed(2));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'middle');
      text.setAttribute('fill', '#ffffff');
      text.setAttribute('font-size', n > 8 ? '9' : n > 5 ? '10.5' : '12');
      text.setAttribute('font-weight', '700');
      text.setAttribute('font-family', "'Inter', system-ui, sans-serif");
      text.setAttribute('transform', `rotate(${mid + flip} ${lp.x.toFixed(2)} ${lp.y.toFixed(2)})`);

      /* Truncate long labels */
      text.textContent = label.length > 14 ? label.slice(0, 13) + '…' : label;
      svg.appendChild(text);
    });

    /* Hub */
    const hub = document.createElementNS(SVG_NS, 'circle');
    hub.setAttribute('cx', CX);
    hub.setAttribute('cy', CY);
    hub.setAttribute('r', 10);
    hub.setAttribute('fill', '#0b1020');
    hub.setAttribute('stroke', 'rgba(167,139,250,0.6)');
    hub.setAttribute('stroke-width', '2');
    svg.appendChild(hub);
  }

  function applyRotation(deg, animate) {
    const rotor = $('wheel-rotor');
    if (!animate) rotor.style.transition = 'none';
    rotor.style.transform = `rotate(${deg}deg)`;
    if (!animate) {
      /* force reflow so the jump isn't transitioned */
      void rotor.offsetWidth;
      rotor.style.transition = '';
    }
  }

  /* ---------- Spin ---------- */
  function spin() {
    if (spinning || options.length === 0) return;

    spinning = true;
    $('spin-btn').disabled = true;
    $('winner-text').textContent = 'Spinning…';

    const extra = 1440 + Math.random() * 1440; // 4–8 full turns
    const jitter = Math.random() * (360 / options.length); // land anywhere inside a segment
    const target = rotation + extra + jitter;

    $('wheel-rotor').style.transition = `transform ${SPIN_MS}ms cubic-bezier(0.1, 0.7, 0.1, 1)`;
    applyRotation(target, true);

    setTimeout(() => {
      rotation = target;
      spinning = false;
      $('spin-btn').disabled = false;
      revealWinner();
    }, SPIN_MS + 60);
  }

  function revealWinner() {
    const seg = 360 / options.length;
    /* Pointer is at top (0°). Wheel rotated clockwise by `rotation`.
       The local angle now under the pointer: */
    let local = ((360 - (rotation % 360)) % 360 + 360) % 360;
    let idx = Math.min(options.length - 1, Math.floor(local / seg));
    $('winner-text').textContent = options[idx];
  }

  /* ---------- Events ---------- */
  let debounce;
  $('options-input').addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      options = getOptions();
      if (!spinning) renderWheel();
    }, 150);
  });

  $('spin-btn').addEventListener('click', spin);

  /* ---------- Init ---------- */
  options = getOptions();
  renderWheel();
  applyRotation(0, false);
})();
