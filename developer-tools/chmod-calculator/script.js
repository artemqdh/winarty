/* ===== Chmod Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const octalInput = $('octal-input');
  const symbolicInput = $('symbolic-input');

  let syncing = false; // prevents feedback loops between the three inputs

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Checkboxes → values ---------- */
  function valuesFromCheckboxes() {
    const vals = { user: 0, group: 0, other: 0 };
    document.querySelectorAll('.perm-cb:checked').forEach((cb) => {
      vals[cb.dataset.class] += parseInt(cb.dataset.perm, 10);
    });
    return vals;
  }

  function symbolicFromValues(v) {
    let s = '-'; // regular file marker
    ['user', 'group', 'other'].forEach((cls) => {
      const n = v[cls];
      s += (n & 4) ? 'r' : '-';
      s += (n & 2) ? 'w' : '-';
      s += (n & 1) ? 'x' : '-';
    });
    return s;
  }

  function octalFromValues(v) {
    return String(v.user) + String(v.group) + String(v.other);
  }

  function setCheckboxes(v) {
    document.querySelectorAll('.perm-cb').forEach((cb) => {
      const bit = parseInt(cb.dataset.perm, 10);
      cb.checked = (v[cb.dataset.class] & bit) !== 0;
    });
  }

  /* ---------- Render from checkboxes ---------- */
  function renderFromCheckboxes() {
    if (syncing) return;
    const v = valuesFromCheckboxes();
    const oct = octalFromValues(v);
    const sym = symbolicFromValues(v);
    syncing = true;
    if (octalInput.value !== oct) octalInput.value = oct;
    if (symbolicInput.value !== sym) symbolicInput.value = sym;
    syncing = false;
  }

  document.querySelectorAll('.perm-cb').forEach((cb) => {
    cb.addEventListener('change', renderFromCheckboxes);
  });

  /* ---------- Octal input → checkboxes ---------- */
  function applyOctal(raw) {
    const cleaned = raw.replace(/\D/g, '').slice(0, 3);
    if (cleaned.length === 0) {
      setCheckboxes({ user: 0, group: 0, other: 0 });
      renderSymbolicOnly();
      return true;
    }
    if (cleaned.length < 3) {
      // pad left with zeros as the user types (e.g. "7" -> "007")
      const padded = cleaned.padStart(3, '0');
      applyOctalDigits(padded);
      return true;
    }
    applyOctalDigits(cleaned);
    return true;
  }

  function applyOctalDigits(digits) {
    const v = { user: +digits[0], group: +digits[1], other: +digits[2] };
    if ([v.user, v.group, v.other].some((n) => n > 7)) {
      setStatus('Octal digits must be 0–7.', 'is-error');
      return;
    }
    syncing = true;
    octalInput.value = digits;
    setCheckboxes(v);
    symbolicInput.value = symbolicFromValues(v);
    syncing = false;
    setStatus('');
  }

  octalInput.addEventListener('input', () => {
    if (syncing) return;
    const cleaned = octalInput.value.replace(/\D/g, '').slice(0, 3);
    octalInput.value = cleaned;
    applyOctal(cleaned);
  });

  /* ---------- Symbolic input → checkboxes ---------- */
  function applySymbolic(raw) {
    // Accept with or without leading file-type char; normalize to 9 perm chars
    let s = raw.trim();
    if (s.length === 10) s = s.slice(1); // strip file-type marker
    if (s.length !== 9 || /[^rwx-]/.test(s)) {
      setStatus('Use 9 characters of r, w, x, or - (e.g. rwxr-xr-x).', 'is-error');
      return;
    }
    const v = { user: 0, group: 0, other: 0 };
    [0, 1, 2].forEach((col) => {
      const triplet = s.slice(col * 3, col * 3 + 3);
      v[['user', 'group', 'other'][col]] =
        (triplet[0] === 'r' ? 4 : 0) + (triplet[1] === 'w' ? 2 : 0) + (triplet[2] === 'x' ? 1 : 0);
    });
    syncing = true;
    setCheckboxes(v);
    octalInput.value = octalFromValues(v);
    symbolicInput.value = '-' + s;
    syncing = false;
    setStatus('');
  }

  function failSymbolic() {
    setStatus('Invalid symbolic permission string.', 'is-error');
  }

  function renderSymbolicOnly() {
    const v = valuesFromCheckboxes();
    symbolicInput.value = symbolicFromValues(v);
  }

  symbolicInput.addEventListener('input', () => {
    if (syncing) return;
    applySymbolic(symbolicInput.value);
  });
  symbolicInput.addEventListener('change', () => {
    if (!syncing && symbolicInput.value && !symbolicInput.value.startsWith('-')) {
      // normalize display to include file-type marker
      const v = valuesFromCheckboxes();
      symbolicInput.value = symbolicFromValues(v);
    }
  });

  /* ---------- Reset ---------- */
  $('btn-reset').addEventListener('click', () => {
    setCheckboxes({ user: 7, group: 5, other: 5 });
    octalInput.value = '755';
    symbolicInput.value = '-rwxr-xr-x';
    setStatus('');
  });

  renderFromCheckboxes();
})();
