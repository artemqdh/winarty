/* ===== Winarty CSS Unit Converter ===== */
'use strict';

const UNITS = ['px', 'rem', 'em', 'pt', '%'];

const cuValue = document.getElementById('cu-value');
const cuFrom = document.getElementById('cu-from');
const cuTo = document.getElementById('cu-to');
const cuBase = document.getElementById('cu-base');
const cuBtn = document.getElementById('cu-btn');
const cuSwap = document.getElementById('cu-swap');
const cuResult = document.getElementById('cu-result');
const cuOut = document.getElementById('cu-out');
const cuFormula = document.getElementById('cu-formula');
const cuStatus = document.getElementById('cu-status');

function populateSelects() {
  const html = UNITS.map((u) => `<option value="${u}">${u}</option>`).join('');
  cuFrom.innerHTML = html;
  cuTo.innerHTML = html;
}

function fmt(n) {
  // Trim to 4 decimals max, drop trailing zeros
  return parseFloat(n.toFixed(4)).toString();
}

/* Convert a value expressed in `unit` to pixels. Returns {px, step} where step is a formula fragment. */
function toPx(value, unit, base) {
  switch (unit) {
    case 'px':  return { px: value, step: `${value}px` };
    case 'rem': return { px: value * base, step: `${value}rem × ${base}` };
    case 'em':  return { px: value * base, step: `${value}em × ${base}` };
    case 'pt':  return { px: value / 0.75, step: `${value}pt ÷ 0.75` };
    case '%':   return { px: (value / 100) * base, step: `${value}% × ${base} ÷ 100` };
    default:    return { px: value, step: `${value}` };
  }
}

/* Convert a pixel value to `unit`. */
function fromPx(px, unit, base) {
  switch (unit) {
    case 'px':  return { val: px, step: `${fmt(px)}px` };
    case 'rem': return { val: px / base, step: `${fmt(px)}px ÷ ${base}` };
    case 'em':  return { val: px / base, step: `${fmt(px)}px ÷ ${base}` };
    case 'pt':  return { val: px * 0.75, step: `${fmt(px)}px × 0.75` };
    case '%':   return { val: (px / base) * 100, step: `${fmt(px)}px ÷ ${base} × 100` };
    default:    return { val: px, step: `${fmt(px)}` };
  }
}

function convert() {
  const value = parseFloat(cuValue.value);
  const base = parseFloat(cuBase.value);
  const from = cuFrom.value;
  const to = cuTo.value;

  if (!isFinite(value)) {
    cuResult.hidden = true;
    cuStatus.textContent = 'Enter a valid number.';
    cuStatus.classList.add('error');
    return;
  }
  if (!isFinite(base) || base <= 0) {
    cuResult.hidden = true;
    cuStatus.textContent = 'Base font size must be a positive number.';
    cuStatus.classList.add('error');
    return;
  }
  cuStatus.textContent = '';
  cuStatus.classList.remove('error');

  if (from === to) {
    cuOut.textContent = `${fmt(value)}${from}`;
    cuFormula.textContent = 'Same unit — no conversion needed.';
    cuResult.hidden = false;
    return;
  }

  const mid = toPx(value, from, base);
  const out = fromPx(mid.px, to, base);

  cuOut.textContent = `${fmt(out.val)}${to}`;
  cuFormula.textContent = buildFormula(value, from, to, mid.px, out.val, base);
  cuResult.hidden = false;
}

function buildFormula(value, from, to, midPx, outVal, base) {
  const v = fmt(value), r = fmt(outVal), px = fmt(midPx);
  // Direct conversions involving px get a clean single-line formula
  if (from === 'px') {
    const ops = { rem: `÷ ${base}`, em: `÷ ${base}`, pt: '× 0.75', '%': `÷ ${base} × 100` };
    return `${v}px ${ops[to]} = ${r}${to}`;
  }
  if (to === 'px') {
    const ops = { rem: `× ${base}`, em: `× ${base}`, pt: '÷ 0.75', '%': `× ${base} ÷ 100` };
    return `${v}${from} ${ops[from]} = ${r}px`;
  }
  // Non-px pairs go through pixels as an intermediate
  return `${v}${from} → ${px}px → ${r}${to}`;
}

/* ===== Init ===== */
populateSelects();
cuFrom.value = 'px';
cuTo.value = 'rem';
if (window.CSSU_VALUE) cuValue.value = window.CSSU_VALUE;
if (window.CSSU_FROM) cuFrom.value = window.CSSU_FROM;
if (window.CSSU_TO) cuTo.value = window.CSSU_TO;
if (window.CSSU_BASE) cuBase.value = window.CSSU_BASE;
convert();

cuBtn.addEventListener('click', convert);
cuSwap.addEventListener('click', () => {
  const t = cuFrom.value;
  cuFrom.value = cuTo.value;
  cuTo.value = t;
  convert();
});
[cuValue, cuFrom, cuTo, cuBase].forEach((el) => el.addEventListener('input', convert));
