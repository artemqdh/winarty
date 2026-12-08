/* ===== Age Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const dobInput = $('dob-input');
  const status = $('status');
  const results = $('results');

  function setStatus(msg, cls) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function fmt(n) { return n.toLocaleString('en-US'); }

  function calculate() {
    const value = dobInput.value;
    if (!value) {
      results.hidden = true;
      setStatus('Please select your date of birth.', 'is-error');
      return;
    }

    const dob = new Date(value + 'T00:00:00');
    const today = new Date();

    if (isNaN(dob.getTime())) {
      results.hidden = true;
      setStatus('Invalid date — please pick a valid date of birth.', 'is-error');
      return;
    }
    if (dob > today) {
      results.hidden = true;
      setStatus('Please select a past date.', 'is-error');
      return;
    }

    // Exact years/months/days breakdown (handles month-length + leap edge cases)
    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();
    let days = today.getDate() - dob.getDate();

    if (days < 0) {
      months--;
      let prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }
    // Month-end edge case (e.g. born on the 31st): the anniversary month can
    // be shorter than today's previous month, leaving days negative — borrow once more.
    if (days < 0) {
      months--;
      days += new Date(today.getFullYear(), today.getMonth() - 1, 0).getDate();
      if (months < 0) {
        years--;
        months += 12;
      }
    }

    // Total elapsed time from timestamps (leap days included automatically)
    const ms = today.getTime() - dob.getTime();
    const totalDays = Math.floor(ms / (1000 * 60 * 60 * 24));
    const totalHours = Math.floor(ms / (1000 * 60 * 60));
    const totalMinutes = Math.floor(ms / (1000 * 60));
    const totalWeeks = Math.floor(totalDays / 7);
    // Approximate total months from elapsed days (calendar months vary)
    const totalMonths = (today.getFullYear() - dob.getFullYear()) * 12 + (today.getMonth() - dob.getMonth());

    // Days until next birthday (this year, or next year if already passed)
    const thisYearBday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
    let nextBday = thisYearBday;
    if (nextBday <= today) {
      nextBday = new Date(today.getFullYear() + 1, dob.getMonth(), dob.getDate());
    }
    const daysToBday = Math.ceil((nextBday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    $('res-age').textContent = `${years} Years, ${months} Months, ${days} Days`;
    $('res-months').textContent = fmt(totalMonths);
    $('res-weeks').textContent = fmt(totalWeeks);
    $('res-days').textContent = fmt(totalDays);
    $('res-hours').textContent = fmt(totalHours);
    $('res-minutes').textContent = fmt(totalMinutes);
    $('res-birthday').textContent = daysToBday === 0 ? 'Today! 🎂' : `${daysToBday} days`;

    results.hidden = false;
    setStatus('Age calculated!', 'is-success');
  }

  $('btn-calculate').addEventListener('click', calculate);
  dobInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') calculate();
  });

  /* ---------- Clear ---------- */
  $('btn-clear').addEventListener('click', () => {
    dobInput.value = '';
    results.hidden = true;
    setStatus('', '');
    dobInput.focus();
  });
})();
