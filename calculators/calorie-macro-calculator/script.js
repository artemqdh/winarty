(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var status = $('cm-status');
  var unit = 'metric';
  var kcalFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

  function setStatus(msg, isErr) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isErr ? ' is-error' : '');
  }

  function num(id) { var v = parseFloat($(id).value); return isFinite(v) ? v : NaN; }

  // returns {weightKg, heightCm}
  function measurements() {
    if (unit === 'metric') {
      return { weightKg: num('cm-weight'), heightCm: num('cm-height') };
    }
    // imperial: height entered as feet? We only have one height field — interpret imperial height as inches? Spec: ft/in/lbs.
    // Use a combined approach: height field in inches for imperial is awkward; use feet with decimals? Simplest: imperial height in inches.
    var hIn = num('cm-height');
    var wLb = num('cm-weight');
    return { weightKg: wLb / 2.20462, heightCm: hIn * 2.54 };
  }

  function calculate() {
    var age = num('cm-age');
    var m = measurements();
    if (!isFinite(age) || age <= 0 || !isFinite(m.weightKg) || m.weightKg <= 0 || !isFinite(m.heightCm) || m.heightCm <= 0) {
      setStatus('Please enter valid age, height, and weight.', true);
      $('cm-results').hidden = true;
      $('cm-macros').hidden = true;
      $('cm-foods-cta').hidden = true;
      return;
    }

    var gender = $('cm-gender').value;
    var activity = parseFloat($('cm-activity').value);
    var goal = $('cm-goal').value;

    var bmr = gender === 'male'
      ? 10 * m.weightKg + 6.25 * m.heightCm - 5 * age + 5
      : 10 * m.weightKg + 6.25 * m.heightCm - 5 * age - 161;
    var tdee = bmr * activity;
    var target = goal === 'cut' ? tdee - 500 : goal === 'bulk' ? tdee + 300 : tdee;
    target = Math.max(0, Math.round(target / 10) * 10);
    bmr = Math.round(bmr / 10) * 10;
    tdee = Math.round(tdee / 10) * 10;

    // protein: 1.8 g/kg metric; imperial uses same kg-based? Spec: 1.8g/kg or 0.8g/lb imperial
    var proteinG = unit === 'imperial'
      ? m.weightKg * 2.20462 * 0.8
      : m.weightKg * 1.8;
    var fatG = m.weightKg * 0.8;
    var proteinKcal = proteinG * 4;
    var fatKcal = fatG * 9;
    var carbsKcal = Math.max(0, target - proteinKcal - fatKcal);
    var carbsG = Math.round(carbsKcal / 4);
    proteinG = Math.round(proteinG);
    fatG = Math.round(fatG);

    $('cm-results').hidden = false;
    $('cm-bmr').textContent = kcalFmt.format(bmr) + ' kcal';
    $('cm-tdee').textContent = kcalFmt.format(tdee) + ' kcal';
    $('cm-target').textContent = kcalFmt.format(target) + ' kcal';
    $('cm-target-sub').textContent = goal === 'cut' ? 'cut (−500)' : goal === 'bulk' ? 'bulk (+300)' : 'maintenance';
    $('cm-protein').textContent = proteinG + ' g';
    $('cm-protein-sub').textContent = '≈ ' + kcalFmt.format(proteinKcal) + ' kcal';
    $('cm-fat').textContent = fatG + ' g';
    $('cm-carbs').textContent = carbsG + ' g';

    // macro % bars
    var pPct = proteinKcal / target * 100;
    var fPct = fatKcal / target * 100;
    var cPct = carbsKcal / target * 100;
    $('cm-macros').hidden = false;
    $('cm-bar-p').style.width = pPct.toFixed(1) + '%';
    $('cm-bar-f').style.width = fPct.toFixed(1) + '%';
    $('cm-bar-c').style.width = cPct.toFixed(1) + '%';
    $('cm-pct-p').textContent = pPct.toFixed(0) + '%';
    $('cm-pct-f').textContent = fPct.toFixed(0) + '%';
    $('cm-pct-c').textContent = cPct.toFixed(0) + '%';

    var params = new URLSearchParams({
      protein: String(proteinG),
      carbs: String(carbsG),
      fat: String(fatG),
      goal: goal
    });
    $('cm-foods-link').setAttribute('href', '../food-database/index.html?' + params.toString());
    $('cm-foods-cta').hidden = false;

    setStatus('');
  }

  function applyUnit() {
    document.querySelectorAll('.cm-unit-h').forEach(function (el) { el.textContent = unit === 'metric' ? 'cm' : 'in'; });
    document.querySelectorAll('.cm-unit-w').forEach(function (el) { el.textContent = unit === 'metric' ? 'kg' : 'lbs'; });
  }

  document.querySelectorAll('.mode-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.mode-tab').forEach(function (t) { t.classList.remove('is-active'); });
      tab.classList.add('is-active');
      unit = tab.dataset.unit;
      applyUnit();
    });
  });

  $('cm-calc').addEventListener('click', calculate);
  $('cm-clear').addEventListener('click', function () {
    ['cm-age', 'cm-height', 'cm-weight'].forEach(function (id) { $(id).value = ''; });
    $('cm-gender').value = 'male';
    $('cm-activity').value = '1.55';
    $('cm-goal').value = 'maintain';
    $('cm-results').hidden = true;
    $('cm-macros').hidden = true;
    $('cm-foods-cta').hidden = true;
    setStatus('');
  });

  applyUnit();
})();
