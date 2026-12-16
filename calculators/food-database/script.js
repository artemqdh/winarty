(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var foods = window.FOODS || [];
  var activeFilters = {};
  var params = null;

  var FILTERS = {
    highProtein: function (f) { return f.protein >= 20; },
    highCarb: function (f) { return f.carbs >= 40; },
    highFat: function (f) { return f.fat >= 25; },
    lowCal: function (f) { return f.calories <= 50; },
    highFiber: function (f) { return f.fiber >= 5; },
    lowCarb: function (f) { return f.carbs <= 5; }
  };

  var SORTS = {
    protein: function (a, b) { return b.protein - a.protein; },
    carbs: function (a, b) { return b.carbs - a.carbs; },
    fat: function (a, b) { return b.fat - a.fat; },
    fiber: function (a, b) { return b.fiber - a.fiber; },
    calLow: function (a, b) { return a.calories - b.calories; },
    calHigh: function (a, b) { return b.calories - a.calories; }
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function readParams() {
    var q = new URLSearchParams(window.location.search);
    var p = {};
    ['protein', 'carbs', 'fat', 'goal'].forEach(function (k) {
      var v = parseFloat(q.get(k));
      if (isFinite(v) && v > 0) p[k] = v;
    });
    var g = q.get('goal');
    if (g === 'cut' || g === 'maintain' || g === 'bulk') p.goal = g;
    return (p.protein || p.carbs || p.fat) ? p : null;
  }

  function applyParams() {
    params = readParams();
    if (!params) return;
    var banner = $('fd-banner');
    var parts = [];
    if (params.protein) parts.push(Math.round(params.protein) + 'g protein');
    if (params.carbs) parts.push(Math.round(params.carbs) + 'g carbs');
    if (params.fat) parts.push(Math.round(params.fat) + 'g fat');
    $('fd-banner-text').textContent = 'Your daily targets: ' + parts.join(' · ') + (params.goal ? ' · ' + params.goal : '');
    banner.hidden = false;

    // auto-sort by dominant macro target
    var dom = 'protein';
    var max = params.protein || 0;
    if ((params.carbs || 0) > max) { max = params.carbs; dom = 'carbs'; }
    if ((params.fat || 0) > max) { max = params.fat; dom = 'fat'; }
    $('fd-sort').value = dom;
  }

  function currentList() {
    var query = ($('fd-search').value || '').trim().toLowerCase();
    var cat = $('fd-category').value;
    var keys = Object.keys(activeFilters);

    var list = foods.filter(function (f) {
      if (query && f.name.toLowerCase().indexOf(query) === -1) return false;
      if (cat && f.category !== cat) return false;
      for (var i = 0; i < keys.length; i++) {
        if (!FILTERS[keys[i]](f)) return false;
      }
      return true;
    });

    var sortKey = $('fd-sort').value;
    list.sort(SORTS[sortKey] || SORTS.protein);
    return list;
  }

  function render() {
    var list = currentList();
    var body = $('fd-body');
    body.innerHTML = '';
    list.forEach(function (f) {
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td class="fd-food-name">' + esc(f.name) + '</td>' +
        '<td><span class="fd-cat">' + esc(f.category) + '</span></td>' +
        '<td>' + f.calories + '</td>' +
        '<td>' + f.protein + 'g</td>' +
        '<td>' + f.fat + 'g</td>' +
        '<td>' + f.carbs + 'g</td>' +
        '<td>' + f.fiber + 'g</td>' +
        '<td>' + esc(f.serving_label) + '</td>';
      body.appendChild(tr);
    });
    $('fd-count').textContent = 'Showing ' + list.length + ' of ' + foods.length + ' foods';
  }

  $('fd-search').addEventListener('input', render);
  $('fd-category').addEventListener('change', render);
  $('fd-sort').addEventListener('change', render);

  $('fd-chips').addEventListener('click', function (e) {
    var chip = e.target.closest('.fd-chip');
    if (!chip) return;
    var key = chip.dataset.filter;
    if (activeFilters[key]) {
      delete activeFilters[key];
      chip.classList.remove('is-active');
    } else {
      activeFilters[key] = true;
      chip.classList.add('is-active');
    }
    render();
  });

  applyParams();
  render();
})();
