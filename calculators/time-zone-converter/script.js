/* ===== Winarty Time Zone Converter — 100% client-side (Intl API) ===== */
'use strict';

/* Zone table: abbreviation -> IANA name + display metadata.
   Fixed-offset Etc/GMT zones are used for the common abbreviations so that
   EST always means UTC-5 etc.; Intl still handles real zones (Kolkata,
   Tokyo) and any future DST-aware zones correctly. */
const ZONES = [
  { abbr: 'EST',  iana: 'Etc/GMT+5',   name: 'Eastern Standard Time (UTC-5)' },
  { abbr: 'PST',  iana: 'Etc/GMT+8',   name: 'Pacific Standard Time (UTC-8)' },
  { abbr: 'CST',  iana: 'Etc/GMT+6',   name: 'Central Standard Time (UTC-6)' },
  { abbr: 'MST',  iana: 'Etc/GMT+7',   name: 'Mountain Standard Time (UTC-7)' },
  { abbr: 'GMT',  iana: 'Etc/GMT',     name: 'Greenwich Mean Time (UTC+0)' },
  { abbr: 'UTC',  iana: 'UTC',         name: 'Coordinated Universal Time (UTC+0)' },
  { abbr: 'CET',  iana: 'Etc/GMT-1',   name: 'Central European Time (UTC+1)' },
  { abbr: 'IST',  iana: 'Asia/Kolkata',name: 'India Standard Time (UTC+5:30)' },
  { abbr: 'JST',  iana: 'Asia/Tokyo',  name: 'Japan Standard Time (UTC+9)' },
  { abbr: 'AEST', iana: 'Etc/GMT-10',  name: 'Australian Eastern Standard Time (UTC+10)' }
];

const dtInput = document.getElementById('dt-input');
const fromSel = document.getElementById('from-zone');
const toSel = document.getElementById('to-zone');
const convertBtn = document.getElementById('convert-btn');
const swapBtn = document.getElementById('swap-btn');
const tzResult = document.getElementById('tz-result');
const resFrom = document.getElementById('res-from');
const resTo = document.getElementById('res-to');
const resSub = document.getElementById('res-sub');
const statusEl = document.getElementById('status');

function zoneByAbbr(abbr) {
  return ZONES.find((z) => z.abbr === abbr) || ZONES[0];
}

function populateSelects() {
  const html = ZONES.map((z) => `<option value="${z.abbr}">${z.abbr} — ${z.name}</option>`).join('');
  fromSel.innerHTML = html;
  toSel.innerHTML = html;
}

/* Wall-clock offset (ms) of `iana` zone at instant `date` */
function tzOffsetMs(date, iana) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: iana, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).formatToParts(date);
  const o = {};
  parts.forEach((p) => { o[p.type] = p.value; });
  const wallAsUtc = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute, +o.second);
  return wallAsUtc - date.getTime();
}

/* Interpret a "YYYY-MM-DDTHH:mm" wall-clock time AS being in `iana` zone,
   returning the corresponding UTC Date. Iterates to converge across DST edges. */
function wallTimeToUtc(str, iana) {
  const [d, t] = str.split('T');
  const [y, mo, da] = d.split('-').map(Number);
  const [h, mi] = (t || '0:0').split(':').map(Number);
  let utc = Date.UTC(y, mo - 1, da, h || 0, mi || 0);
  for (let i = 0; i < 3; i++) {
    utc = Date.UTC(y, mo - 1, da, h || 0, mi || 0) - tzOffsetMs(new Date(utc), iana);
  }
  return new Date(utc);
}

function formatInZone(date, iana) {
  return {
    time: new Intl.DateTimeFormat('en-US', { timeZone: iana, hour: 'numeric', minute: '2-digit', hour12: true }).format(date),
    date: new Intl.DateTimeFormat('en-US', { timeZone: iana, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(date)
  };
}

function showStatus(msg, isError) {
  statusEl.textContent = msg || '';
  statusEl.classList.toggle('error', !!isError);
}

function convert() {
  if (!dtInput.value) {
    tzResult.hidden = true;
    showStatus('Pick a date and time first.', true);
    return;
  }
  const from = zoneByAbbr(fromSel.value);
  const to = zoneByAbbr(toSel.value);

  const utc = wallTimeToUtc(dtInput.value, from.iana);
  const fromF = formatInZone(utc, from.iana);
  const toF = formatInZone(utc, to.iana);

  resFrom.textContent = `${fromF.time} ${from.abbr}`;
  resTo.textContent = `${toF.time} ${to.abbr}`;

  const sameDay = fromF.date === toF.date;
  resSub.innerHTML = sameDay
    ? `${toF.date}`
    : `${fromF.date} <span class="day-note">→ ${toF.date} (${to.abbr})</span>`;

  tzResult.hidden = false;
  showStatus('');
}

/* ===== Init ===== */
populateSelects();

// Sensible defaults: now rounded to the minute, Eastern -> GMT
(function initDefaults() {
  const now = new Date();
  now.setSeconds(0, 0);
  const pad = (n) => String(n).padStart(2, '0');
  dtInput.value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  fromSel.value = 'EST';
  toSel.value = 'GMT';
})();

// Optional pre-configuration for programmatic pair pages:
// window.TZ_FROM / window.TZ_TO set the dropdowns before first conversion.
if (window.TZ_FROM) fromSel.value = window.TZ_FROM;
if (window.TZ_TO) toSel.value = window.TZ_TO;

convertBtn.addEventListener('click', convert);
swapBtn.addEventListener('click', () => {
  const tmp = fromSel.value;
  fromSel.value = toSel.value;
  toSel.value = tmp;
  if (dtInput.value) convert();
});
dtInput.addEventListener('change', () => { if (dtInput.value) convert(); });
