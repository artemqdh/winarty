/* Winarty Hashtag Generator — 100% client-side, rule-based */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var topicInput = $('topic-input');
  var nicheSelect = $('niche-select');
  var toneSelect = $('tone-select');
  var brandToggle = $('brand-toggle');
  var brandInput = $('brand-input');
  var generateBtn = $('generate-btn');
  var clearBtn = $('clear-btn');
  var errorBanner = $('error-banner');
  var chipsEl = $('chips');
  var metaEl = $('ht-meta');
  var copyAllBtn = $('copy-all-btn');

  var PLATFORMS = {
    instagram: { min: 5, max: 10, label: 'Instagram' },
    tiktok: { min: 4, max: 6, label: 'TikTok' },
    linkedin: { min: 1, max: 3, label: 'LinkedIn' },
    x: { min: 1, max: 2, label: 'X / Twitter' },
    youtube: { min: 3, max: 5, label: 'YouTube' }
  };
  var platform = 'instagram';

  var MODIFIERS = ['tips', 'ideas', 'daily', 'life', 'inspo', 'aesthetic', 'routine', 'goals', 'journey', 'hacks', '2026', 'viral'];

  var STOPWORDS = { the: 1, and: 1, for: 1, with: 1, you: 1, your: 1, our: 1, are: 1, was: 1, were: 1, have: 1, has: 1, this: 1, that: 1, from: 1, into: 1, about: 1, how: 1, why: 1, what: 1, when: 1, where: 1, who: 1, my: 1, me: 1, of: 1, in: 1, on: 1, at: 1, to: 1, a: 1, an: 1, is: 1, it: 1, its: 1, be: 1, or: 1, as: 1 };

  var NICHE_TAGS = {
    general: ['community', 'explore', 'share', 'photooftheday', 'reels', 'viral', 'trending', 'musthave', 'diy', 'easy', 'quick', 'budgetfriendly', 'smallbusiness', 'creator', 'contentcreator', 'smallwins', 'happilyeverafter', 'goodvibes', 'mindset', 'selfcare', 'growthmindset'],
    fitness: ['fitnessjourney', 'gymtok', 'homeworkout', 'fitfam', 'healthylifestyle', 'workoutmotivation', 'fitmotivation', 'stronger', 'gymcommunity', 'trainhard', 'fitlife', 'wellness', 'active lifestyle'.replace(' ', ''), 'gains', 'cardio', 'strengthtraining', 'yogaflow', 'runnerlife', 'marathontraining', 'flexibility', 'nutritiontips', 'restdays', 'fitcheck'],
    food: ['foodie', 'homecooking', 'recipeideas', 'easyrecipes', 'foodphotography', 'yummy', 'instafood', 'cookinghacks', 'mealprep', 'comfortfood', 'streetfood', 'bakinglove', 'healthyeats', 'foodblogger', 'chefsoftiktok', 'dinnerideas', 'lunchideas', 'foodlover', 'tasty', 'homemade', 'kitchenhacks', 'foodstagram'],
    travel: ['wanderlust', 'travelgram', 'passportready', 'roamtheplanet', 'traveldiaries', 'bucketlist', 'hidden gems'.replace(' ', ''), 'solotravel', 'backpacking', 'luxurytravel', 'travelphotography', 'aroundtheworld', 'cityguide', 'beachvibes', 'mountainlife', 'roadtrip', 'airplaneview', 'wander', 'globetrotter', 'vacationmode'],
    tech: ['codinglife', 'programming', 'developercommunity', 'webdev', 'javascript', 'python', 'technews', 'buildinpublic', 'startupjourney', 'sideproject', 'opensource', 'codingbootcamp', 'learnprogramming', 'softwaredeveloper', 'techie', 'debugging', 'codeforces', 'devcommunity', 'itstudent', 'computerscience', 'techtrends'],
    fashion: ['ootd', 'outfitinspo', 'streetstyle', 'fashionblogger', 'styleinspo', 'wardrobeessential', 'vintagefinds', 'thrifted', 'fashionnova', 'minimalstyle', 'chicstyle', 'accessorize', 'summerfits', 'winterfits', 'denimlove', 'sneakerhead', 'lookbook', 'fashionista', 'capsulewardrobe', 'styleguide'],
    beauty: ['skincareroutine', 'makeuptutorial', 'beautyhacks', 'glowup', 'selfcare', 'grwm', 'makeupartist', 'skincareaddict', 'cleanbeauty', 'makeuplook', 'beautytips', 'lashlift', 'browgame', 'complexion', 'dewyskin', 'makeupremoval', 'beautyblogger', 'aestheticmakeup', 'nailart', 'hairinspo'],
    gaming: ['gamingcommunity', 'gamertag', 'twitchstreamer', 'gameclips', 'esports', 'indiegame', 'gamingsetup', 'pcgaming', 'consolewarrior', 'gameon', 'playerone', 'bossfight', 'gaminglife', 'speedrun', 'gamingmemes', 'fortnite' , 'valorant' , 'minecraft', 'gamedev', 'streamerlife', 'levelup'],
    business: ['entrepreneur', 'smallbusinessowner', 'businesstips', 'marketingtips', 'startuplife', 'hustle', 'mindsetmatters', 'digitalmarketing', 'branding', 'salesfunnel', 'contentmarketing', 'sidehustle', 'freelancerlife', 'passiveincome', 'networking', 'leadership', 'businessmindset', 'growthstrategy', 'ecommerce', 'brandstory'],
    photography: ['photography', 'photooftheday', 'goldenhour', 'portraitphotography', 'landscapephotography', 'streetphotography', 'photographylife', 'shutterspeed', 'aperture', 'iso', 'lenslove', 'photographerlife', 'moodygrams', 'photographyisnotacrime', 'editsoftheday', 'lightandshadow', 'composition', 'phototips', 'instaphotography', 'darkacademia'],
    art: ['artistsoninstagram', 'digitalart', 'illustration', 'artprocess', 'sketchbook', 'paintinglove', 'graphicdesign', 'uiuxdesign', 'creativeprocess', 'arttherapy', 'lineart', 'conceptart', 'watercolor', 'procreate', 'artcommunity', 'typography', 'designinspiration', 'artdaily', 'artistlife', 'visualart'],
    lifestyle: ['lifestyleblogger', 'dailyvlog', 'slowliving', 'cozyvibes', 'morningroutine', 'eveningroutine', 'selfimprovement', 'mindfulliving', 'gratitude', 'journaling', 'plantparent', 'coffeeshop', 'readingnook', 'cozyhome', 'weekendvibes', 'lifehacks', 'balance', 'simpleliving', 'mindset', 'inspirationdaily']
  };

  /* ---------- Helpers ---------- */

  function normalize(raw) {
    return raw.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tagSafe(s) {
    return s.toLowerCase().replace(/[^a-z0-9_]/g, '');
  }

  function showError(msg) {
    errorBanner.innerHTML = '';
    var t = document.createElement('span');
    t.className = 'error-title'; t.textContent = 'Error';
    var d = document.createElement('span'); d.textContent = msg;
    errorBanner.appendChild(t); errorBanner.appendChild(d);
    errorBanner.classList.add('is-visible');
  }
  function hideError() { errorBanner.classList.remove('is-visible'); errorBanner.innerHTML = ''; }

  function copyText(text, el, done) {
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

  /* ---------- Generation ---------- */

  function generate() {
    hideError();
    var raw = topicInput.value.trim();
    if (!raw) { showError('Please enter a topic or keyword first.'); return; }

    var norm = normalize(raw);
    if (!norm) { showError('Please enter a topic or keyword first.'); return; }
    var words = norm.split(' ').filter(function (w) { return w.length >= 3 && !STOPWORDS[w]; });
    var phrase = words.join('');
    if (!phrase) phrase = tagSafe(norm);
    if (phrase.length < 3) { showError('Topic is too short — try a more specific keyword.'); return; }

    var niche = nicheSelect.value;
    var tone = toneSelect.value;
    var nicheTags = NICHE_TAGS[niche] || NICHE_TAGS.general;
    var firstWord = words[0] || phrase;

    var candidates = []; // {tag, score}
    function add(tag, score) {
      var t = tagSafe(tag);
      if (t.length < 3) return;
      candidates.push({ tag: t, score: score });
    }

    // Base tags
    add(phrase, 100);
    words.forEach(function (w) { add(w, 72); });
    if (words.length > 1) {
      add(firstWord + words[words.length - 1], 60);
    }

    // Phrase + modifier combos (limit modifiers by tone)
    var mods = MODIFIERS.slice();
    if (tone === 'niche') mods = mods.filter(function (m) { return ['tips', 'routine', 'journey', 'goals', 'hacks', 'inspo'].indexOf(m) > -1; });
    if (tone === 'broad') mods = mods.filter(function (m) { return ['2026', 'viral', 'daily', 'life', 'love', 'ideas'].indexOf(m) > -1; });
    mods.slice(0, tone === 'broad' ? 6 : 8).forEach(function (m, i) {
      add(phrase + m, 58 - i);
      if (words[0]) add(words[0] + m, 50 - i);
    });

    // Niche dictionary
    var nicheScore = niche === 'general' ? 38 : (tone === 'niche' ? 55 : tone === 'broad' ? 42 : 48);
    nicheTags.forEach(function (t, i) { add(t, nicheScore - (i % 5)); });

    // Brand tag
    if (brandToggle.checked) {
      var brand = tagSafe(brandInput.value);
      if (brand) {
        add(brand, 92);
        add(brand + firstWord, 62);
      }
    }

    // Deduplicate + sort
    var seen = {};
    var pool = candidates.filter(function (c) {
      var key = c.tag.toLowerCase();
      if (seen[key]) return false;
      seen[key] = 1;
      return true;
    }).sort(function (a, b) { return b.score - a.score; });

    var plat = PLATFORMS[platform];
    var picked = pool.slice(0, plat.max).map(function (c) { return c.tag; });
    // Guarantee phrase presence at top if it exists in pool
    var phraseTag = tagSafe(phrase);
    if (picked.indexOf(phraseTag) === -1) {
      var pi = pool.findIndex(function (c) { return c.tag === phraseTag; });
      if (pi > -1) { picked.pop(); picked.unshift(phraseTag); }
    }

    renderChips(picked, plat);
  }

  function renderChips(tags, plat) {
    chipsEl.innerHTML = '';
    metaEl.textContent = tags.length + ' hashtag' + (tags.length === 1 ? '' : 's') +
      ' for ' + plat.label + ' (recommended ' + plat.min + '–' + plat.max + ')';
    if (tags.length < plat.min) {
      metaEl.textContent += ' — fewer than recommended; try a more specific topic.';
    }
    tags.forEach(function (t) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'ht-chip';
      chip.textContent = '#' + t;
      chip.title = 'Click to copy #' + t;
      chip.addEventListener('click', function () {
        copyText('#' + t, chip, function () {
          var orig = chip.textContent;
          chip.textContent = 'Copied!';
          chip.classList.add('is-copied');
          setTimeout(function () { chip.textContent = '#' + t; chip.classList.remove('is-copied'); }, 1200);
        });
      });
      chipsEl.appendChild(chip);
    });
    copyAllBtn.disabled = tags.length === 0;
    lastTags = tags;
  }

  var lastTags = [];

  /* ---------- Events ---------- */

  document.querySelectorAll('.ht-platform').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.ht-platform').forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      platform = btn.dataset.platform;
      // Re-render with new platform limits if a topic exists
      if (lastTags.length && topicInput.value.trim()) generate();
    });
  });

  brandToggle.addEventListener('change', function () {
    brandInput.disabled = !brandToggle.checked;
  });

  generateBtn.addEventListener('click', generate);
  topicInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') generate();
  });

  clearBtn.addEventListener('click', function () {
    topicInput.value = '';
    brandInput.value = '';
    chipsEl.innerHTML = '';
    metaEl.textContent = 'Enter a topic and pick a platform, then hit Generate.';
    copyAllBtn.disabled = true;
    lastTags = [];
    hideError();
  });

  copyAllBtn.addEventListener('click', function () {
    if (!lastTags.length) return;
    var text = lastTags.map(function (t) { return '#' + t; }).join(' ');
    copyText(text, copyAllBtn, function () {
      var orig = copyAllBtn.textContent;
      copyAllBtn.textContent = 'Copied!';
      setTimeout(function () { copyAllBtn.textContent = orig; }, 1500);
    });
  });
})();
