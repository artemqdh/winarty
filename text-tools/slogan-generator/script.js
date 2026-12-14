/* Winarty Slogan & Tagline Generator — 100% client-side template engine */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var brandInput = $('brand-input');
  var keywordsInput = $('keywords-input');
  var nicheSelect = $('niche-select');
  var toneSelect = $('tone-select');
  var generateBtn = $('generate-btn');
  var clearBtn = $('clear-btn');
  var errorBanner = $('error-banner');
  var listEl = $('slogan-list');
  var metaEl = $('sl-meta');
  var copyAllBtn = $('copy-all-btn');

  var TARGET = 24;

  /* ---------- Template categories ---------- */
  // {B} = brand, {K} = benefit/keyword

  var CATEGORIES = {
    punchy: {
      label: 'Short & Punchy',
      templates: [
        '{B}.', '{B}: {K}.', 'Just {K}.', '{K}. Simply {B}.',
        '{B} — {K}.', '{K} by {B}.', '{B} does {K}.'
      ]
    },
    imperative: {
      label: 'Imperative',
      templates: [
        'Discover {B}.', 'Start with {B}.', 'Try {K} today.',
        'Choose {B}.', 'Make {K} effortless with {B}.',
        'Get {K} with {B}.', 'Let {B} handle {K}.'
      ]
    },
    question: {
      label: 'Question',
      templates: [
        'Ready for {K}?', 'Why {B}?', 'What if {K} was easy?',
        'Want {K} without the wait?', 'Ever wished for {K}?',
        'What would {K} look like?', 'Need {K}? Try {B}.'
      ]
    },
    benefit: {
      label: 'Benefit-Driven',
      templates: [
        '{K} without the hassle.', 'Built for {K}.', 'The {K} way.',
        '{K}, by design.', 'Because {K} matters.', '{K} in every detail.',
        'Your {K} advantage.'
      ]
    },
    emotional: {
      label: 'Emotional',
      templates: [
        '{B} — for {K}.', 'Where {K} meets {B}.', '{B}: feel the {K}.',
        'Love {K}? Meet {B}.', '{K} feels like {B}.',
        '{B}: {K} you can feel.', 'Made for people who want {K}.'
      ]
    }
  };

  var NICHE_TEMPLATES = {
    general: ['{K} made simple.', 'Everyday {K}.', '{K}, upgraded.', '{K} for everyone.'],
    tech: ['Code less. {K} more.', 'Your {K}, engineered.', '{K} at the speed of now.', 'Serious {K} software.'],
    saas: ['Smarter {K}.', '{K} software, minus the busywork.', 'The {K} layer your team needs.', 'Less busywork. More {K}.'],
    fitness: ['Train smarter with {B}.', '{K} in every rep.', 'Your {K}, one workout at a time.', 'Strong because of {K}.'],
    food: ['Brew up some {K}.', '{K} in every cup.', 'Where mornings get {K}.', '{K} worth waking up for.'],
    fashion: ['Wear your {K}.', 'Style that speaks {K}.', '{K} looks, every day.', 'Dressed in {K}.'],
    finance: ['Grow your {K}.', '{K} you can bank on.', 'Smart money, {K} moves.', 'Wealth, with {K}.'],
    agency: ['{K} with a creative edge.', 'We make {K} beautiful.', 'Big ideas, {K} results.', '{K} that stands out.'],
    ecommerce: ['{K} delivered.', 'Shop {K} smarter.', '{K} at your fingertips.', '{K}, shipped fast.'],
    education: ['Learn {K} better.', '{K} for every student.', 'Where {K} clicks.', '{K} that sticks.'],
    nonprofit: ['{K} for a better world.', 'Together for {K}.', 'Small acts, big {K}.', '{K} changes everything.'],
    travel: ['{K} starts here.', 'Travel with {K}.', 'Wherever {K} takes you.', '{K} beyond the map.']
  };

  var CLICHES = ['best', '#1', 'number one', 'leading', 'world-class', 'unmatched', 'revolutionary', 'cutting-edge', 'unbeatable', 'premier', 'world\'s leading'];

  /* ---------- Helpers ---------- */

  function showError(msg) {
    errorBanner.innerHTML = '';
    var t = document.createElement('span');
    t.className = 'error-title'; t.textContent = 'Error';
    var d = document.createElement('span'); d.textContent = msg;
    errorBanner.appendChild(t); errorBanner.appendChild(d);
    errorBanner.classList.add('is-visible');
  }
  function hideError() { errorBanner.classList.remove('is-visible'); errorBanner.innerHTML = ''; }

  function copyText(text, done) {
    function ok() { done(); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function () { fallback(text); ok(); });
    } else { fallback(text); ok(); }
    function fallback(t) {
      var ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) >>> 0; }
    return h;
  }
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function isCliche(s) {
    var low = s.toLowerCase();
    return CLICHES.some(function (c) { return low.indexOf(c) !== -1; });
  }

  /* ---------- Generation ---------- */

  var generateCount = 0;
  var lastSlogans = [];

  function generate() {
    hideError();
    var brand = brandInput.value.trim().replace(/\s+/g, ' ');
    var kwRaw = keywordsInput.value.trim();
    if (!brand || !kwRaw) {
      showError('Please enter a brand name and at least one keyword.');
      return;
    }

    var tone = toneSelect.value;
    var niche = nicheSelect.value;

    // Parse benefits: split on commas/semicolons/pipes, then whitespace groups too
    var benefits = kwRaw.split(/[,;|]/).map(function (s) { return s.trim(); })
      .filter(Boolean);
    if (benefits.length === 1 && benefits[0].indexOf(' ') > -1) {
      // treat multi-word entry as separate benefit words if few commas
      benefits = benefits[0].split(/\s+/).filter(function (w) { return w.length > 2; });
    }
    // dedupe, cap at 4
    var seenB = {};
    benefits = benefits.map(function (b) { return capitalize(b.replace(/[^a-zA-Z0-9 '\-]/g, '').trim()); })
      .filter(function (b) { var k = b.toLowerCase(); if (!b || seenB[k]) return false; seenB[k] = 1; return true; })
      .slice(0, 4);
    if (!benefits.length) {
      showError('Please enter a brand name and at least one keyword.');
      return;
    }

    // Build pool: category → templates → benefits
    var pool = []; // {text, cat}
    var cats = Object.keys(CATEGORIES);
    if (tone === 'minimal') cats = ['punchy', 'benefit'];

    cats.forEach(function (catKey) {
      var cat = CATEGORIES[catKey];
      cat.templates.forEach(function (tpl) {
        benefits.forEach(function (k) {
          pool.push({ cat: cat.label, text: fill(tpl, brand, k, tone) });
        });
      });
    });

    // Niche templates under 'Industry' category
    var nicheCat = 'Industry Flavor';
    (NICHE_TEMPLATES[niche] || NICHE_TEMPLATES.general).forEach(function (tpl) {
      benefits.slice(0, 3).forEach(function (k) {
        pool.push({ cat: nicheCat, text: fill(tpl, brand, k, tone) });
      });
    });

    // Inspirational tone gets extra emotional templates
    if (tone === 'inspirational') {
      ['{B}: your {K} journey starts now.', 'Where {K} becomes a way of life.', '{B} — {K} for the bold.']
        .forEach(function (tpl) {
          benefits.forEach(function (k) { pool.push({ cat: 'Emotional', text: fill(tpl, brand, k, tone) }); });
        });
    }

    // Dedupe case-insensitive
    var seen = {};
    pool = pool.filter(function (item) {
      var key = item.text.toLowerCase();
      if (seen[key]) return false;
      seen[key] = 1;
      return item.text.length >= 4;
    });

    // Seeded shuffle → new batch each click, stable per input set
    var seed = hashStr(brand + '|' + kwRaw + '|' + niche + '|' + tone) + generateCount * 7919;
    generateCount++;
    shuffle(pool, mulberry32(seed));

    var picked = pool.slice(0, TARGET);
    lastSlogans = picked;
    render(picked);
  }

  function fill(tpl, brand, k, tone) {
    var text = tpl.replace(/\{B\}/g, brand).replace(/\{K\}/g, k);
    // Tone punctuation rules
    if (tone === 'playful' && /\.$/.test(text) && text.indexOf('?') === -1 && Math.random() < 0.4) {
      text = text.slice(0, -1) + '!';
    }
    if (tone === 'professional') text = text.replace(/!/g, '.');
    if (tone === 'bold' && /^[a-z]/.test(text)) text = capitalize(text);
    return text;
  }

  function render(items) {
    listEl.innerHTML = '';
    metaEl.textContent = 'Generated ' + items.length + ' unique slogans';
    items.forEach(function (item) {
      var card = document.createElement('div');
      card.className = 'sl-card';

      var body = document.createElement('div');
      body.className = 'sl-card-body';
      var slogan = document.createElement('p');
      slogan.className = 'sl-slogan';
      slogan.textContent = item.text;
      body.appendChild(slogan);

      var meta = document.createElement('div');
      meta.className = 'sl-card-meta';
      var cat = document.createElement('span');
      cat.className = 'sl-cat';
      cat.textContent = item.cat;
      meta.appendChild(cat);
      if (isCliche(item.text)) {
        var warn = document.createElement('span');
        warn.className = 'sl-cliche';
        warn.textContent = '⚠ Cliché';
        warn.title = 'This slogan uses a common marketing cliché';
        meta.appendChild(warn);
      }
      body.appendChild(meta);
      card.appendChild(body);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary sl-copy';
      btn.textContent = 'Copy';
      btn.addEventListener('click', function () {
        copyText(item.text, function () {
          var orig = btn.textContent;
          btn.textContent = 'Copied!';
          setTimeout(function () { btn.textContent = orig; }, 1200);
        });
      });
      card.appendChild(btn);
      listEl.appendChild(card);
    });
    copyAllBtn.disabled = items.length === 0;
  }

  /* ---------- Events ---------- */

  generateBtn.addEventListener('click', generate);
  keywordsInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') generate(); });

  clearBtn.addEventListener('click', function () {
    brandInput.value = '';
    keywordsInput.value = '';
    listEl.innerHTML = '';
    metaEl.textContent = 'Fill in the brand details and hit Generate.';
    copyAllBtn.disabled = true;
    lastSlogans = [];
    hideError();
  });

  copyAllBtn.addEventListener('click', function () {
    if (!lastSlogans.length) return;
    var text = lastSlogans.map(function (s, i) { return (i + 1) + '. ' + s.text; }).join('\n');
    copyText(text, function () {
      var orig = copyAllBtn.textContent;
      copyAllBtn.textContent = 'Copied!';
      setTimeout(function () { copyAllBtn.textContent = orig; }, 1500);
    });
  });
})();
