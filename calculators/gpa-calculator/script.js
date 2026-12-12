/* ===== GPA Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const GRADE_POINTS = {
    'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D': 1.0,
    'F': 0.0,
  };
  const GRADE_OPTIONS = ['', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F'];

  const rowsContainer = $('course-rows');

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  function createRow() {
    const row = document.createElement('div');
    row.className = 'course-row';
    row.innerHTML = `
      <input class="course-name" type="text" placeholder="e.g. Math 101" maxlength="40" aria-label="Course name" />
      <input class="course-credits text-input" type="number" min="0" step="0.5" value="3" aria-label="Credits" />
      <select class="course-grade" aria-label="Grade">
        ${GRADE_OPTIONS.map((g) => `<option value="${g}">${g || '—'}</option>`).join('')}
      </select>
      <button type="button" class="course-remove" aria-label="Remove course" title="Remove">&times;</button>
    `;
    row.querySelector('.course-remove').addEventListener('click', () => {
      if (rowsContainer.children.length > 1) row.remove();
    });
    rowsContainer.appendChild(row);
  }

  $('add-course').addEventListener('click', createRow);

  $('btn-calculate').addEventListener('click', () => {
    const rows = [...rowsContainer.querySelectorAll('.course-row')];
    let totalCredits = 0;
    let totalQP = 0;
    let gradedCount = 0;

    for (const row of rows) {
      const grade = row.querySelector('.course-grade').value;
      if (!grade) continue; // row not filled in yet — skip

      const name = row.querySelector('.course-name').value.trim() || 'Untitled course';
      const credits = parseFloat(row.querySelector('.course-credits').value);

      if (isNaN(credits) || credits <= 0) {
        setStatus(`"${name}" has a grade but no valid credit value.`, 'is-error');
        $('results').style.display = 'none';
        return;
      }

      totalCredits += credits;
      totalQP += credits * GRADE_POINTS[grade];
      gradedCount++;
    }

    if (gradedCount === 0) {
      setStatus('Please select a grade for at least one course.', 'is-error');
      $('results').style.display = 'none';
      return;
    }
    if (totalCredits === 0) {
      setStatus('Total credits cannot be zero.', 'is-error');
      $('results').style.display = 'none';
      return;
    }

    const termGpa = totalQP / totalCredits;
    $('res-gpa').textContent = termGpa.toFixed(2);
    $('res-credits').textContent = totalCredits % 1 === 0 ? totalCredits : totalCredits.toFixed(1);
    $('res-qp').textContent = totalQP.toFixed(1);

    // Cumulative (optional)
    const prevGpaRaw = $('prev-gpa').value.trim();
    const prevCreditsRaw = $('prev-credits').value.trim();
    const cumulativeItem = $('res-cumulative-item');

    if (prevGpaRaw || prevCreditsRaw) {
      const prevGpa = parseFloat(prevGpaRaw);
      const prevCredits = parseFloat(prevCreditsRaw);

      if (isNaN(prevGpa) || isNaN(prevCredits) || prevGpa < 0 || prevGpa > 4 || prevCredits < 0) {
        setStatus('For cumulative GPA, enter both a valid previous GPA (0–4) and previous credits.', 'is-error');
        cumulativeItem.style.display = 'none';
        $('results').style.display = 'grid';
        return;
      }

      const prevQP = prevGpa * prevCredits;
      const newCumulative = (prevQP + totalQP) / (prevCredits + totalCredits);
      $('res-cumulative').textContent = newCumulative.toFixed(2);
      cumulativeItem.style.display = 'block';
    } else {
      cumulativeItem.style.display = 'none';
    }

    $('results').style.display = 'grid';
    setStatus('Calculated!', 'is-success');
  });

  $('btn-clear').addEventListener('click', () => {
    rowsContainer.innerHTML = '';
    createRow();
    $('prev-gpa').value = '';
    $('prev-credits').value = '';
    $('results').style.display = 'none';
    setStatus('');
  });

  // Seed 5 empty rows so the table looks ready to fill
  for (let i = 0; i < 5; i++) createRow();
})();
