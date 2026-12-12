/* ===== Winarty Aspect Ratio Calculator ===== */
'use strict';

const RATIOS = [
  { label: '16:9',  rw: 16, rh: 9  },
  { label: '4:3',   rw: 4,  rh: 3  },
  { label: '1:1',   rw: 1,  rh: 1  },
  { label: '9:16',  rw: 9,  rh: 16 },
  { label: '21:9',  rw: 21, rh: 9  },
  { label: '3:2',   rw: 3,  rh: 2  },
  { label: '16:10', rw: 16, rh: 10 },
  { label: '5:4',   rw: 5,  rh: 4  },
  { label: '2:3',   rw: 2,  rh: 3  }
];

const origW = document.getElementById('orig-w');
const origH = document.getElementById('orig-h');
const targetSel = document.getElementById('target-ratio');
const calcBtn = document.getElementById('calc-btn');
const arOutput = document.getElementById('ar-output');
const outOrigRatio = document.getElementById('out-orig-ratio');
const outOrigDims = document.getElementById('out-orig-dims');
const outNewDims = document.getElementById('out-new-dims');
const outScale = document.getElementById('out-scale');
const outTarget = document.getElementById('out-target');
const statusEl = document.getElementById('status');

function populateSelect() {
  targetSel.innerHTML = RATIOS.map((r) => `<option value="${r.label}">${r.label}</option>`).join('');
}

function ratioByLabel(label) {
  return RATIOS.find((r) => r.label === label) || RATIOS[0];
}

function gcd(a, b) {
  a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
  while (b) { const t = a % b; a = b; b = t; }
  return a || 1;
}

function reducedRatio(w, h) {
  // Reduce to a nice ratio; if it's close to a known standard, use that label
  const g = gcd(w, h);
  const rw = w / g, rh = h / g;
  for (const r of RATIOS) {
    if (Math.abs(r.rw / r.rh - rw / rh) / (rw / rh) < 0.005) return r.label;
  }
  // Limit denominator to keep it readable
  for (let d = 1; d <= 50; d++) {
    const rw2 = Math.round((w / h) * d);
    if (rw2 > 0 && Math.abs(rw2 / d - w / h) / (w / h) < 0.005) return `${rw2}:${d}`;
  }
  return `${rw}:${rh}`;
}

function calculate() {
  const w = parseFloat(origW.value);
  const h = parseFloat(origH.value);

  if (!isFinite(w) || !isFinite(h) || w <= 0 || h <= 0) {
    arOutput.hidden = true;
    statusEl.textContent = 'Enter valid width and height.';
    statusEl.classList.add('error');
    return;
  }
  statusEl.textContent = '';
  statusEl.classList.remove('error');

  const target = ratioByLabel(targetSel.value);
  const targetValue = target.rw / target.rh;

  // Keep original width fixed; adjust height to hit the target ratio
  const newH = w / targetValue;
  const scalePct = (newH / h) * 100;

  outOrigRatio.textContent = reducedRatio(w, h);
  outOrigDims.textContent = `${w} × ${h} px`;
  outNewDims.textContent = `${Math.round(w)} × ${Math.round(newH)} px`;
  outScale.textContent = `${scalePct >= 100 ? '+' : ''}${(scalePct - 100).toFixed(1)}% Height`;
  outTarget.textContent = target.label;

  arOutput.hidden = false;
}

/* ===== Init ===== */
populateSelect();
origW.value = '1920';
origH.value = '1080';
targetSel.value = '4:3';
if (window.AR_W) origW.value = window.AR_W;
if (window.AR_H) origH.value = window.AR_H;
if (window.AR_TARGET) targetSel.value = window.AR_TARGET;
calculate();

calcBtn.addEventListener('click', calculate);
[origW, origH, targetSel].forEach((el) => el.addEventListener('input', calculate));
