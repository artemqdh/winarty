(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var status = $('md-status');
  var resultsCard = $('md-results-card');
  var resultsEl = $('md-results');
  var lastInputs = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function setStatus(msg, isErr) {
    status.textContent = msg || '';
    status.className = 'tool-status' + (isErr ? ' is-error' : '');
  }

  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  // Pattern functions: (topic, benefit, cta, title) -> description string
  var TONES = {
    professional: [
      function (t, b, c) { return cap(t) + ' — ' + lcFirst(b || 'trusted by professionals') + '. ' + c; },
      function (t, b, c) { return 'Professional ' + t + ' with ' + (b || 'proven results') + '. ' + c; },
      function (t, b, c) { return 'Get ' + t + ' the right way. ' + cap(b || 'Quality you can rely on') + '. ' + c; },
      function (t, b, c) { return cap(t) + ' for teams that demand ' + (b || 'reliable results') + '. ' + c; },
      function (t, b, c) { return 'Your guide to ' + t + ' — ' + (b || 'clear, practical advice') + '. ' + c; },
      function (t, b, c) { return cap(b || t) + ' starts with ' + t + '. ' + c; },
      function (t, b, c) { return 'Everything you need to know about ' + t + '. ' + cap(b || 'Start today') + '. ' + c; },
      function (t, b, c) { return cap(t) + ': ' + (b || 'expert guidance, zero hassle') + '. ' + c; },
      function (t, b, c) { return 'Learn ' + t + ' without the guesswork. ' + cap(b || 'Clear steps, real results') + '. ' + c; },
      function (t, b, c) { return 'The smarter way to handle ' + t + ' — ' + (b || 'fast, accurate, private') + '. ' + c; },
      function (t, b, c) { return cap(t) + ' made simple. ' + cap(b || 'Try it free') + '. ' + c; },
      function (t, b, c) { return 'Compare ' + t + ' options and choose with confidence. ' + cap(b || 'Free to start') + '. ' + c; }
    ],
    friendly: [
      function (t, b, c) { return 'Looking for ' + t + '? ' + cap(b || 'You\u2019re in the right place') + '. ' + c; },
      function (t, b, c) { return 'Hey there — ' + t + ' doesn\u2019t have to be complicated. ' + cap(b || 'Here\u2019s how') + '. ' + c; },
      function (t, b, c) { return 'Free ' + t + ' that actually helps. ' + cap(b || 'No sign-up needed') + '. ' + c; },
      function (t, b, c) { return 'Tired of ' + t + ' headaches? ' + cap(b || 'We\u2019ve got you covered') + '. ' + c; },
      function (t, b, c) { return 'Your new favorite way to do ' + t + '. ' + cap(b || 'Give it a try') + '. ' + c; },
      function (t, b, c) { return 'Simple ' + t + ' for real people. ' + cap(b || 'Start in seconds') + '. ' + c; },
      function (t, b, c) { return 'Good news: ' + t + ' is easier than you think. ' + cap(b || 'See how') + '. ' + c; },
      function (t, b, c) { return 'We made ' + t + ' fun (and fast). ' + cap(b || 'Try it now') + '. ' + c; },
      function (t, b, c) { return 'Everything about ' + t + ' in one place. ' + cap(b || 'Explore now') + '. ' + c; },
      function (t, b, c) { return cap(t) + ', minus the fuss. ' + cap(b || 'Free forever') + '. ' + c; },
      function (t, b, c) { return 'Discover ' + t + ' the friendly way. ' + cap(b || 'Join thousands') + '. ' + c; },
      function (t, b, c) { return 'The easiest ' + t + ' you\u2019ll ever use. ' + cap(b || 'No credit card') + '. ' + c; }
    ],
    action: [
      function (t, b, c) { return 'Get ' + t + ' now — ' + (b || 'results in minutes') + '. ' + c; },
      function (t, b, c) { return 'Start ' + t + ' today. ' + cap(b || 'Free, fast, and private') + '. ' + c; },
      function (t, b, c) { return 'Try ' + t + ' free — ' + (b || 'no sign-up required') + '. ' + c; },
      function (t, b, c) { return 'Download ' + t + ' instantly. ' + cap(b || 'Used by thousands') + '. ' + c; },
      function (t, b, c) { return 'Stop overpaying for ' + t + '. ' + cap(b || 'Switch in minutes') + '. ' + c; },
      function (t, b, c) { return 'Do ' + t + ' better, faster, smarter. ' + cap(b || 'Start free') + '. ' + c; },
      function (t, b, c) { return 'Claim your free ' + t + ' today. ' + cap(b || 'No credit card') + '. ' + c; },
      function (t, b, c) { return 'Fix your ' + t + ' problem in 60 seconds. ' + cap(b || 'Try it now') + '. ' + c; },
      function (t, b, c) { return 'Unlock ' + t + ' today. ' + cap(b || 'Free forever') + '. ' + c; },
      function (t, b, c) { return 'Join ' + (b || '10,000+') + ' people using ' + t + '. ' + c; },
      function (t, b, c) { return 'One click to better ' + t + '. ' + cap(b || 'Start now') + '. ' + c; },
      function (t, b, c) { return 'Get started with ' + t + ' — takes 30 seconds. ' + cap(b || 'Try free') + '. ' + c; }
    ],
    informative: [
      function (t, b, c) { return 'What is ' + t + '? ' + cap(b || 'Everything you need to know') + '. ' + c; },
      function (t, b, c) { return 'The complete guide to ' + t + ' — ' + (b || 'explained simply') + '. ' + c; },
      function (t, b, c) { return cap(t) + ': ' + (b || 'how it works and why it matters') + '. ' + c; },
      function (t, b, c) { return 'Learn how ' + t + ' works. ' + cap(b || 'Clear examples inside') + '. ' + c; },
      function (t, b, c) { return 'Understanding ' + t + ': ' + (b || 'the essentials, demystified') + '. ' + c; },
      function (t, b, c) { return 'A practical guide to ' + t + ' for beginners. ' + cap(b || 'Read more') + '. ' + c; },
      function (t, b, c) { return 'Everything about ' + t + ' — ' + (b || 'updated for this year') + '. ' + c; },
      function (t, b, c) { return cap(t) + ' explained: ' + (b || 'common mistakes and how to avoid them') + '. ' + c; },
      function (t, b, c) { return 'How to ' + t + ' — ' + (b || 'step-by-step instructions') + '. ' + c; },
      function (t, b, c) { return 'The truth about ' + t + ': ' + (b || 'what most guides get wrong') + '. ' + c; },
      function (t, b, c) { return 'From zero to ' + t + ' — ' + (b || 'a clear roadmap') + '. ' + c; },
      function (t, b, c) { return cap(t) + ' for beginners: ' + (b || 'start here') + '. ' + c; }
    ]
  };

  function lcFirst(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function trimToLimit(s, limit) {
    if (s.length <= limit) return s;
    var cut = s.slice(0, limit);
    var lastSpace = cut.lastIndexOf(' ');
    if (lastSpace > limit * 0.6) cut = cut.slice(0, lastSpace);
    return cut.replace(/[\s.,;:!?—-]+$/, '') + '.';
  }

  function hintFor(tone, idx) {
    var hints = {
      professional: ['Benefit-led', 'Keyword-first', 'Trust signal', 'Guide angle', 'Comparison'],
      friendly: ['Question hook', 'Empathy angle', 'Free + easy', 'Relatable pain', 'Enthusiasm'],
      action: ['Urgency', 'Free trial', 'Instant result', 'Social proof', 'Speed angle'],
      informative: ['Definition', 'Guide', 'Explainer', 'Beginner angle', 'Myth-busting']
    };
    return hints[tone][idx % hints[tone].length];
  }

  function generate() {
    var topic = ($('md-topic').value || '').trim();
    var title = ($('md-title').value || '').trim();
    var benefit = ($('md-benefit').value || '').trim();
    var cta = ($('md-cta').value || '').trim() || 'Learn more';
    var tone = $('md-tone').value;

    if (!topic) { setStatus('Please enter a topic or keyword.', true); return; }

    var t = topic.replace(/\.$/, '');
    var patterns = TONES[tone] || TONES.professional;
    var seen = {};
    var out = [];

    var order = shuffle(patterns.map(function (_, i) { return i; }));
    for (var i = 0; i < order.length && out.length < 10; i++) {
      var raw = patterns[order[i]](t, benefit, cta, title);
      var desc = trimToLimit(raw.replace(/\s+/g, ' ').trim(), 160);
      var key = desc.toLowerCase();
      if (!seen[key]) { seen[key] = true; out.push({ text: desc, hint: hintFor(tone, order[i]) }); }
    }

    if (!out.length) { setStatus('Could not generate descriptions — try different inputs.', true); return; }

    resultsEl.innerHTML = '';
    out.forEach(function (item) {
      var len = item.text.length;
      var cls = len <= 160 ? 'md-badge--ok' : len <= 165 ? 'md-badge--warn' : 'md-badge--bad';
      var row = document.createElement('div');
      row.className = 'md-item';
      row.innerHTML =
        '<div class="md-item-top"><span class="md-text">' + esc(item.text) + '</span></div>' +
        '<div class="md-meta">' +
          '<span class="md-badge ' + cls + '">' + len + ' chars</span>' +
          '<span class="md-hint">' + esc(item.hint) + '</span>' +
          '<button type="button" class="btn btn-secondary md-copy">Copy</button>' +
        '</div>';
      row.querySelector('.md-copy').addEventListener('click', function () {
        copyText(item.text, 'Copied: ' + item.text.slice(0, 40) + '…');
      });
      resultsEl.appendChild(row);
    });

    resultsCard.hidden = false;
    setStatus('Generated ' + out.length + ' descriptions — all under 160 characters.');
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); setStatus(okMsg); } catch (e) { setStatus('Copy failed.', true); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { setStatus(okMsg); }, fallback);
    } else fallback();
  }

  $('md-generate').addEventListener('click', generate);
  $('md-regenerate').addEventListener('click', generate);
  $('md-clear').addEventListener('click', function () {
    ['md-topic', 'md-title', 'md-benefit', 'md-cta'].forEach(function (id) { $(id).value = ''; });
    $('md-tone').value = 'professional';
    resultsCard.hidden = true;
    setStatus('');
  });
})();
