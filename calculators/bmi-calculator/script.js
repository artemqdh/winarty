/* ===== BMI & Body Fat Calculator — 100% client-side ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  let unit = 'metric'; // 'metric' | 'imperial'

  function setStatus(msg, cls) {
    const el = $('status');
    el.textContent = msg || '';
    el.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Unit toggle ---------- */
  function setUnit(u) {
    unit = u;
    $('unit-metric').classList.toggle('active', u === 'metric');
    $('unit-imperial').classList.toggle('active', u === 'imperial');

    $('height-metric-field').hidden = u !== 'metric';
    $('height-imperial-field').hidden = u === 'metric';
    $('weight-metric-field').hidden = u !== 'metric';
    $('weight-imperial-field').hidden = u === 'metric';

    // update measurement placeholders/labels
    const label = u === 'metric' ? 'cm' : 'in';
    document.querySelectorAll('[data-unit-label]').forEach((el) => {
      el.placeholder = label;
    });
    setStatus('');
  }

  $('unit-metric').addEventListener('click', () => setUnit('metric'));
  $('unit-imperial').addEventListener('click', () => setUnit('imperial'));

  /* ---------- Gender → hip field ---------- */
  function syncHipField() {
    $('hip-field').hidden = $('gender').value !== 'female';
  }
  $('gender').addEventListener('change', syncHipField);

  /* ---------- Helpers ---------- */
  function num(id) {
    const v = parseFloat($(id).value);
    return isNaN(v) ? null : v;
  }

  // Returns { weightKg, heightCm } or null
  function readBodyStats() {
    let weightKg, heightCm;
    if (unit === 'metric') {
      weightKg = num('weight-kg');
      heightCm = num('height-cm');
    } else {
      const lbs = num('weight-lbs');
      const ft = num('height-ft');
      const inch = num('height-in') || 0;
      if (lbs === null || ft === null) return null;
      weightKg = lbs / 2.20462;
      heightCm = (ft * 12 + inch) * 2.54;
    }
    if (!weightKg || weightKg <= 0 || !heightCm || heightCm <= 0) return null;
    return { weightKg, heightCm };
  }

  // Circumference in cm (converts inches if imperial)
  function readCircumference(id) {
    const v = num(id);
    if (v === null || v <= 0) return null;
    return unit === 'imperial' ? v * 2.54 : v;
  }

  /* ---------- Calculations ---------- */
  function calcBMI(weightKg, heightCm) {
    const hM = heightCm / 100;
    return weightKg / (hM * hM);
  }

  function bmiCategory(bmi) {
    if (bmi < 18.5) return { label: 'Underweight', cls: 'cat-under' };
    if (bmi < 25) return { label: 'Normal', cls: 'cat-normal' };
    if (bmi < 30) return { label: 'Overweight', cls: 'cat-over' };
    return { label: 'Obese', cls: 'cat-obese' };
  }

  // US Navy method — metric formula (all inputs converted to cm first)
  function calcBodyFat(gender, heightCm, neckCm, waistCm, hipCm) {
    const log10 = Math.log10;
    if (gender === 'male') {
      const denom = 1.0324 - 0.19077 * log10(waistCm - neckCm) + 0.15456 * log10(heightCm);
      return 495 / denom - 450;
    }
    const denom = 1.29579 - 0.35004 * log10(waistCm + hipCm - neckCm) + 0.22100 * log10(heightCm);
    return 495 / denom - 450;
  }

  function bodyFatCategory(gender, bf) {
    if (bf < 0 || bf > 60) return { label: 'Estimate out of range — check measurements', cls: '' };
    if (gender === 'male') {
      if (bf < 6) return { label: 'Essential fat range', cls: 'bf-low' };
      if (bf < 14) return { label: 'Athletic', cls: 'bf-athletic' };
      if (bf < 18) return { label: 'Fitness', cls: 'bf-fit' };
      if (bf < 25) return { label: 'Average', cls: 'bf-average' };
      return { label: 'Obese', cls: 'bf-obese' };
    }
    if (bf < 14) return { label: 'Essential fat range', cls: 'bf-low' };
    if (bf < 21) return { label: 'Athletic', cls: 'bf-athletic' };
    if (bf < 25) return { label: 'Fitness', cls: 'bf-fit' };
    if (bf < 32) return { label: 'Average', cls: 'bf-average' };
    return { label: 'Obese', cls: 'bf-obese' };
  }

  /* ---------- Calculate ---------- */
  $('btn-calculate').addEventListener('click', () => {
    const stats = readBodyStats();
    if (!stats) {
      setStatus('Please enter valid height and weight.', 'is-error');
      $('results').hidden = true;
      return;
    }
    const age = num('age');
    if (age === null || age < 1 || age > 120) {
      setStatus('Please enter a valid age (1–120).', 'is-error');
      $('results').hidden = true;
      return;
    }

    // BMI
    const bmi = calcBMI(stats.weightKg, stats.heightCm);
    const cat = bmiCategory(bmi);
    const bmiCard = $('bmi-card');
    $('res-bmi').textContent = bmi.toFixed(1);
    $('res-bmi-cat').textContent = cat.label;
    bmiCard.className = 'bmi-card ' + cat.cls;

    // Body fat (optional — only if all required circumferences given)
    const gender = $('gender').value;
    const neck = readCircumference('neck');
    const waist = readCircumference('waist');
    const hip = gender === 'female' ? readCircumference('hip') : null;
    const bfWrap = $('bodyfat-result');

    const hasAnyCirc = neck !== null || waist !== null || (gender === 'female' && hip !== null);
    if (hasAnyCirc) {
      if (neck === null || waist === null || (gender === 'female' && hip === null)) {
        setStatus('For body fat, fill in all measurements (neck, waist' + (gender === 'female' ? ', hip' : '') + ').', 'is-error');
        bfWrap.hidden = true;
        $('results').hidden = false;
        return;
      }
      // sanity: waist > neck for men; waist+hip > neck for women
      if (gender === 'male' && waist <= neck) {
        setStatus('Waist measurement must be larger than neck for the estimate to work.', 'is-error');
        bfWrap.hidden = true;
        $('results').hidden = false;
        return;
      }
      if (gender === 'female' && (waist + hip) <= neck) {
        setStatus('Waist + hip must be larger than neck for the estimate to work.', 'is-error');
        bfWrap.hidden = true;
        $('results').hidden = false;
        return;
      }

      const bf = calcBodyFat(gender, stats.heightCm, neck, waist, hip || 0);
      const bfCat = bodyFatCategory(gender, bf);
      $('res-bf').textContent = bf.toFixed(1) + '%';
      $('res-bf-cat').textContent = bfCat.label;
      bfWrap.hidden = false;
      bfWrap.className = 'bodyfat-result ' + bfCat.cls;
      setStatus('Calculated!', 'is-success');
    } else {
      bfWrap.hidden = true;
      setStatus('Calculated!', 'is-success');
    }

    $('results').hidden = false;
  });

  $('btn-clear').addEventListener('click', () => {
    ['age', 'height-cm', 'height-ft', 'height-in', 'weight-kg', 'weight-lbs', 'neck', 'waist', 'hip'].forEach((id) => { $(id).value = ''; });
    $('gender').value = 'male';
    syncHipField();
    setUnit('metric');
    $('results').hidden = true;
    setStatus('');
  });

  syncHipField();
})();
