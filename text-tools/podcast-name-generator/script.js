(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var status = $('pc-status');
  var resultsCard = $('pc-results-card');
  var resultsEl = $('pc-results');

  var TEMPLATES = {
    professional: [
      'The {T} Podcast', '{T} Weekly', 'Inside {T}', 'The {T} Report',
      '{T} Today', 'The {T} Ledger', '{T} Insider', 'Notes on {T}',
      'The {T} Briefing', '{T} Quarterly'
    ],
    funny: [
      '{T} & Chill', 'Stuff About {T}', 'Wait, What? {T}', 'The {T} Disaster',
      '{T} Fails', 'Oh Great, {T}', 'The {T} Shenanigans', 'Another {T} Podcast',
      '{T} Gone Wrong', 'The {T} Circus'
    ],
    bold: [
      '{T} Unfiltered', 'No Holds {T}', '{T} Unleashed', '{T} Exposed',
      'The {T} Reckoning', '{T} Uprising', 'Raw {T}', '{T} War Room',
      'The {T} Inferno', '{T} Overdrive'
    ],
    minimalist: [
      '{T}', '{T}.', 'About {T}', 'The {T}', '{T} FM', 'Dear {T}',
      '{T} Journal', 'Simply {T}', '{T} Hour', '{T} Daily'
    ]
  };

  var RHYMES = {
    'true crime': ['Crime Time', 'The Crime Climb'],
    'business': ['Biz Whiz', 'Business Hustle'],
    'fitness': ['Fit Kit', 'The Fitness List'],
    'technology': ['Tech Check', 'The Tech Trek'],
    'cooking': ['The Cooking Hook', 'Kitchen Kickoff'],
    'money': ['The Money Honey', 'Cash Cash'],
    'gaming': ['The Gaming Thing', 'Level Up Gaming'],
    'science': ['The Science Sense', 'Lab Notes Live'],
    'history': ['The History List', 'Past Tense'],
    'health': ['Health Wealth', 'The Wellness Loop'],
    'travel': ['Travel Gravel', 'The Travel Trail'],
    'design': ['The Design Line', 'Pixel & Draft']
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function titleCase(s) {
    return s.replace(/\w\S*/g, function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); });
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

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
    var topic = ($('pc-topic').value || '').trim();
    var style = $('pc-style').value;
    var keyword = ($('pc-keyword').value || '').trim();

    if (!topic) { setStatus('Please enter a podcast topic.', true); return; }

    var T = titleCase(topic);
    var seen = {};
    var names = [];

    function add(n) {
      n = (n || '').replace(/\s+/g, ' ').trim();
      if (!n || n.length > 60) return;
      var key = n.toLowerCase();
      if (!seen[key]) { seen[key] = true; names.push(n); }
    }

    var tmpls = TEMPLATES[style] || TEMPLATES.professional;
    tmpls.forEach(function (t) { add(t.replace(/\{T\}/g, T)); });

    // keyword blends
    if (keyword) {
      var K = titleCase(keyword);
      add(T + ' & ' + K);
      add(K + ' ' + T + ' Podcast');
      add('The ' + T + ' ' + K + ' Show');
      add(T + ': ' + K);
      // alliteration / rhyme when keyword has 2+ words
      var kw = keyword.toLowerCase();
      if (kw.split(/\s+/).length >= 2 && RHYMES[kw]) {
        RHYMES[kw].forEach(function (r) { add(r); });
      } else if (kw.split(/\s+/).length >= 2) {
        add(kw.split(/\s+/)[0] + ' ' + T + ' ' + kw.split(/\s+/).pop());
      }
    }

    // year suffix variants occasionally
    if (Math.random() < 0.6) add(T + ' ' + new Date().getFullYear());
    if (Math.random() < 0.4) add(T + ' ' + (new Date().getFullYear() + 1));

    // extra shuffled template passes for volume
    var pool = shuffle(tmpls.concat(tmpls));
    for (var i = 0; i < pool.length && names.length < 28; i++) {
      add(pool[i].replace(/\{T\}/g, T));
    }
    // filler variety
    var fillers = ['Unscripted', 'Real Talk', 'The Daily', 'After Hours', 'Off the Record', 'Main Street', 'The Longform', 'Signal & Noise'];
    shuffle(fillers).slice(0, 6).forEach(function (f) {
      if (names.length < 30) add(T + ': ' + f);
    });

    if (!names.length) { setStatus('Could not generate names — try a different topic.', true); return; }

    resultsEl.innerHTML = '';
    names.slice(0, 30).forEach(function (n) {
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
    setStatus('Generated ' + Math.min(names.length, 30) + ' names — click any to copy.');
  }

  $('pc-generate').addEventListener('click', generate);
  $('pc-regenerate').addEventListener('click', generate);
  $('pc-clear').addEventListener('click', function () {
    $('pc-topic').value = ''; $('pc-keyword').value = '';
    $('pc-style').value = 'professional';
    resultsCard.hidden = true;
    setStatus('');
  });
})();
