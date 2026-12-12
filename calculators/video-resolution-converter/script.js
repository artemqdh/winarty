/* ===== Winarty Video Resolution Converter ===== */
'use strict';

const RESOLUTIONS = [
  { label: '8K',    w: 7680, h: 4320 },
  { label: '4K',    w: 3840, h: 2160 },
  { label: '1440p', w: 2560, h: 1440 },
  { label: '1080p', w: 1920, h: 1080 },
  { label: '720p',  w: 1280, h:  720 },
  { label: '480p',  w:  854, h:  480 },
  { label: '360p',  w:  640, h:  360 }
];

const fromSel = document.getElementById('from-res');
const toSel = document.getElementById('to-res');
const calcBtn = document.getElementById('calc-btn');
const swapBtn = document.getElementById('swap-btn');
const vrOutput = document.getElementById('vr-output');
const outFromDims = document.getElementById('out-from-dims');
const outFromMp = document.getElementById('out-from-mp');
const outScale = document.getElementById('out-scale');
const outToDims = document.getElementById('out-to-dims');
const outToMp = document.getElementById('out-to-mp');
const outAspect = document.getElementById('out-aspect');
const statusEl = document.getElementById('status');

function populateSelects() {
  const html = RESOLUTIONS.map((r) => `<option value="${r.label}">${r.label} — ${r.w}×${r.h}</option>`).join('');
  fromSel.innerHTML = html;
  toSel.innerHTML = html;
}

function resByLabel(label) {
  return RESOLUTIONS.find((r) => r.label === label) || RESOLUTIONS[3];
}

function megapixels(r) {
  return (r.w * r.h) / 1e6;
}

function aspectLabel(w, h) {
  const target = 16 / 9;
  const actual = w / h;
  if (Math.abs(actual - target) / target < 0.01) return '16:9';
  // fall back to a reduced ratio
  const g = (a, b) => (b ? g(b, a % b) : a);
  const d = g(w, h);
  return `${w / d}:${h / d}`;
}

function fmtScale(n) {
  return `${n >= 1 ? '' : ''}${n.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}×`;
}

function calculate() {
  const from = resByLabel(fromSel.value);
  const to = resByLabel(toSel.value);

  const scale = to.w / from.w;
  outFromDims.textContent = `${from.w}×${from.h}`;
  outFromMp.textContent = `${megapixels(from).toFixed(2)} MP`;
  outScale.textContent = fmtScale(scale);
  outToDims.textContent = `${to.w}×${to.h}`;
  outToMp.textContent = `${megapixels(to).toFixed(2)} MP`;
  outAspect.textContent = `${aspectLabel(to.w, to.h)} (both)`;

  vrOutput.hidden = false;
  statusEl.textContent = '';
}

/* ===== Init ===== */
populateSelects();
fromSel.value = '1080p';
toSel.value = '4K';
if (window.VR_FROM) fromSel.value = window.VR_FROM;
if (window.VR_TO) toSel.value = window.VR_TO;
calculate();

calcBtn.addEventListener('click', calculate);
swapBtn.addEventListener('click', () => {
  const tmp = fromSel.value;
  fromSel.value = toSel.value;
  toSel.value = tmp;
  calculate();
});
[fromSel, toSel].forEach((el) => el.addEventListener('change', calculate));
