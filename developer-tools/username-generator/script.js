(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var status = $('un-status');
  var resultsCard = $('un-results-card');
  var resultsEl = $('un-results');

  var BANKS = {
    gamer: ['xX', 'Dark', 'Blaze', 'Shadow', 'Sniper', 'Ghost', 'Nova', 'Rage', 'Fury', 'Volt', 'Onyx', 'Storm'],
    professional: ['dev', 'codes', 'ops', 'builds', 'systems', 'works', 'stack', 'forge', 'labs', 'hq'],
    cute: ['bunny', 'mochi', 'tofu', 'pixel', 'sprout', 'cloud', 'peach', 'miso', 'luna', 'pudding'],
    tech: ['byte', 'node', 'kernel', 'stack', 'async', 'proto', 'hex', 'bit', 'logic', 'vector'],
    random: ['silent', 'lazy', 'neon', 'wild', 'cosmic', 'rapid', 'quiet', 'electric', 'fuzzy', 'prime']
  };
  var RANDOM_NOUNS = ['fox', 'byte', 'wave', 'owl', 'pixel', 'drift', 'spark', 'mint', 'orbit', 'fern', 'dash', 'loom'];
  var SEPARATORS = ['', '_', '.', '-'];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function leet(s) {
    return s.replace(/a/gi, '4').replace(/e/gi, '3').replace(/i/gi, '1').replace(/o/gi, '0');
  }

  function rand(n) { return Math.floor(Math.random() * n); }

  function setStatus(msg, isErr) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isErr ? ' is-error' : '');
  }

  function copyText(text, btn) {
    function done() {
      var old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(function () { btn.textContent = old; }, 1200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); done();
    }
  }

  function generate() {
    var base = ($('un-base').value || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    var style = $('un-style').value;
    var maxLen = parseInt($('un-max').value, 10) || 16;
    var useNums = $('un-numbers').checked;
    var useSyms = $('un-symbols').checked;

    var bank = BANKS[style] || BANKS.gamer;
    var seen = {};
    var out = [];

    function fits(u) { return u.length >= 3 && u.length <= maxLen; }
    function add(u) {
      u = (u || '').trim();
      if (!fits(u)) return;
      var key = u.toLowerCase();
      if (!seen[key]) { seen[key] = true; out.push(u); }
    }

    function variants(word) {
      var results = [];
      var styles = [
        word, word + 'x', 'x' + word + 'x',
        word + (useNums ? rand(900) + 1 + rand(90) + 1 : ''),
        (useNums ? rand(90) + 1 : '') + word,
        word + SEPARATORS[rand(SEPARATORS.length)] + bank[rand(bank.length)].toLowerCase(),
        bank[rand(bank.length)].toLowerCase() + SEPARATORS[rand(SEPARATORS.length)] + word
      ];
      // random style picks
      for (var i = 0; i < 8; i++) {
        var w = bank[rand(bank.length)];
        var form = rand(4);
        if (form === 0) styles.push(word + w);
        else if (form === 1) styles.push(w + word);
        else if (form === 2) styles.push(word + '_' + w + (useNums ? rand(900) + 1 : ''));
        else styles.push(w + word + (useNums ? rand(900) + 1 : ''));
      }
      return styles;
    }

    // base-name driven variants
    if (base) {
      variants(base).forEach(function (v) { add(v); });
      // base + random noun combos
      for (var i = 0; i < 40 && out.length < 60; i++) {
        var w = style === 'random'
          ? BANKS.random[rand(BANKS.random.length)] + RANDOM_NOUNS[rand(RANDOM_NOUNS.length)]
          : bank[rand(bank.length)].toLowerCase() + RANDOM_NOUNS[rand(RANDOM_NOUNS.length)];
        add(base + (rand(3) === 0 ? '_' : '') + w + (useNums && rand(2) === 0 ? rand(99) + 1 : ''));
      }
    }

    // pure word-bank generation (always runs so empty base still yields results)
    var attempts = 0;
    while (out.length < 30 && attempts++ < 400) {
      var a = bank[rand(bank.length)].toLowerCase();
      var b = style === 'random' ? RANDOM_NOUNS[rand(RANDOM_NOUNS.length)] : bank[rand(bank.length)].toLowerCase();
      var sep = SEPARATORS[rand(SEPARATORS.length)];
      var num = useNums && rand(3) === 0 ? String(rand(999) + 1) : '';
      var name;
      var form = rand(5);
      if (form === 0) name = a + sep + b + num;
      else if (form === 1) name = a + b + num;
      else if (form === 2) name = b + sep + a + num;
      else if (form === 3) name = (base || '') + sep + a + num || a + num;
      else name = a + (useNums ? rand(9000) + 1000 : '') + sep + b;
      if (!name || name === sep) continue;
      if (!base && name.indexOf(base) === 0 && name.length <= 2) continue;
      add(name);
    }

    // leetspeak pass on ~25% of outputs (only letters, keep length)
    out = out.map(function (u) { return Math.random() < 0.25 ? leet(u) : u; });
    // re-dedupe after leet
    var seen2 = {}, final = [];
    out.forEach(function (u) { var k = u.toLowerCase(); if (u.length <= maxLen && !seen2[k]) { seen2[k] = true; final.push(u); } });

    if (!final.length) { setStatus('No usernames fit the constraints — try increasing max length.', true); return; }

    resultsEl.innerHTML = '';
    final.slice(0, 30).forEach(function (n) {
      var row = document.createElement('div');
      row.className = 'md-item';
      row.innerHTML =
        '<div class="md-item-top"><span class="md-text">' + esc(n) + '</span></div>' +
        '<div class="md-meta"><button type="button" class="btn btn-secondary md-copy">Copy</button></div>';
      row.querySelector('.md-copy').addEventListener('click', function () {
        copyText(n, this);
      });
      resultsEl.appendChild(row);
    });

    resultsCard.hidden = false;
    setStatus('Generated ' + Math.min(final.length, 30) + ' usernames — click any to copy.');
  }

  $('un-generate').addEventListener('click', generate);
  $('un-regenerate').addEventListener('click', generate);
  $('un-clear').addEventListener('click', function () {
    $('un-base').value = '';
    $('un-style').value = 'gamer';
    $('un-max').value = '16';
    $('un-numbers').checked = true;
    $('un-symbols').checked = false;
    resultsCard.hidden = true;
    setStatus('');
  });
})();
