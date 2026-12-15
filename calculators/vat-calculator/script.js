(function () {
  'use strict';

  /* Standard national VAT/GST rates, early 2026. gst=true → label uses GST wording. */
  var COUNTRIES = [
    { slug: 'australia-gst-calculator', name: 'Australia', rate: 10, gst: true },
    { slug: 'austria-vat-calculator', name: 'Austria', rate: 20 },
    { slug: 'belgium-vat-calculator', name: 'Belgium', rate: 21 },
    { slug: 'bulgaria-vat-calculator', name: 'Bulgaria', rate: 20 },
    { slug: 'canada-gst-calculator', name: 'Canada', rate: 5, gst: true },
    { slug: 'croatia-vat-calculator', name: 'Croatia', rate: 25 },
    { slug: 'cyprus-vat-calculator', name: 'Cyprus', rate: 19 },
    { slug: 'czech-republic-vat-calculator', name: 'Czech Republic', rate: 21 },
    { slug: 'denmark-vat-calculator', name: 'Denmark', rate: 25 },
    { slug: 'estonia-vat-calculator', name: 'Estonia', rate: 22 },
    { slug: 'finland-vat-calculator', name: 'Finland', rate: 25.5 },
    { slug: 'france-vat-calculator', name: 'France', rate: 20 },
    { slug: 'germany-vat-calculator', name: 'Germany', rate: 19 },
    { slug: 'greece-vat-calculator', name: 'Greece', rate: 24 },
    { slug: 'hungary-vat-calculator', name: 'Hungary', rate: 27 },
    { slug: 'india-gst-calculator', name: 'India', rate: 18, gst: true },
    { slug: 'ireland-vat-calculator', name: 'Ireland', rate: 23 },
    { slug: 'italy-vat-calculator', name: 'Italy', rate: 22 },
    { slug: 'japan-consumption-tax-calculator', name: 'Japan', rate: 10 },
    { slug: 'latvia-vat-calculator', name: 'Latvia', rate: 21 },
    { slug: 'lithuania-vat-calculator', name: 'Lithuania', rate: 21 },
    { slug: 'luxembourg-vat-calculator', name: 'Luxembourg', rate: 17 },
    { slug: 'malta-vat-calculator', name: 'Malta', rate: 18 },
    { slug: 'mexico-vat-calculator', name: 'Mexico', rate: 16 },
    { slug: 'netherlands-vat-calculator', name: 'Netherlands', rate: 21 },
    { slug: 'new-zealand-gst-calculator', name: 'New Zealand', rate: 15, gst: true },
    { slug: 'norway-vat-calculator', name: 'Norway', rate: 25 },
    { slug: 'poland-vat-calculator', name: 'Poland', rate: 23 },
    { slug: 'portugal-vat-calculator', name: 'Portugal', rate: 23 },
    { slug: 'romania-vat-calculator', name: 'Romania', rate: 19 },
    { slug: 'saudi-arabia-vat-calculator', name: 'Saudi Arabia', rate: 15 },
    { slug: 'singapore-gst-calculator', name: 'Singapore', rate: 9, gst: true },
    { slug: 'slovakia-vat-calculator', name: 'Slovakia', rate: 23 },
    { slug: 'slovenia-vat-calculator', name: 'Slovenia', rate: 22 },
    { slug: 'south-africa-vat-calculator', name: 'South Africa', rate: 15 },
    { slug: 'south-korea-vat-calculator', name: 'South Korea', rate: 10 },
    { slug: 'spain-vat-calculator', name: 'Spain', rate: 21 },
    { slug: 'sweden-vat-calculator', name: 'Sweden', rate: 25 },
    { slug: 'switzerland-vat-calculator', name: 'Switzerland', rate: 8.1 },
    { slug: 'turkey-vat-calculator', name: 'Turkey', rate: 20 },
    { slug: 'uae-vat-calculator', name: 'UAE', rate: 5 },
    { slug: 'uk-vat-calculator', name: 'United Kingdom', rate: 20 }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var amountEl = $('vt-amount'), countryEl = $('vt-country');
  var redOnEl = $('vt-reduced-on'), redEl = $('vt-reduced');
  var btn = $('vt-btn'), clearBtn = $('vt-clear');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.vat-tab'));
  var resultsEl = $('vt-results');
  var vatEl = $('vt-vat'), netEl = $('vt-net'), grossEl = $('vt-gross');
  var vatCard = $('vt-card-vat'), netCard = $('vt-card-net'), grossCard = $('vt-card-gross');
  var statusEl = $('vt-status');
  var noteEl = $('vt-rate-note');

  if (!amountEl || !countryEl) return;

  var mode = 'add'; /* 'add' = excl→incl, 'remove' = incl→excl */

  COUNTRIES.forEach(function (c) {
    var opt = document.createElement('option');
    opt.value = c.slug;
    var label = c.gst ? c.name + ' (' + c.rate + '% GST)' : c.name + ' (' + c.rate + '% VAT)';
    opt.textContent = label;
    countryEl.appendChild(opt);
  });

  function taxName(c) { return c && c.gst ? 'GST' : 'VAT'; }

  function selectedCountry() {
    var slug = countryEl.value;
    for (var i = 0; i < COUNTRIES.length; i++) {
      if (COUNTRIES[i].slug === slug) return COUNTRIES[i];
    }
    return null;
  }

  function setStatus(msg, kind) {
    if (!statusEl) return;
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (kind ? ' ' + kind : '');
  }

  function money(n) {
    return '€' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function rateLabel(r) { return (Math.round(r * 1000) / 1000) + '%'; }

  function effectiveRate() {
    if (redOnEl && redOnEl.checked && redEl && parseFloat(redEl.value) > 0) {
      return parseFloat(redEl.value);
    }
    var c = selectedCountry();
    return c ? c.rate : 0;
  }

  function isReduced() {
    return !!(redOnEl && redOnEl.checked && redEl && parseFloat(redEl.value) > 0);
  }

  function updateNote() {
    if (!noteEl) return;
    var c = selectedCountry();
    if (!c) { noteEl.textContent = ''; return; }
    var t = taxName(c);
    noteEl.textContent = c.name + ' standard ' + t + ' rate: ' + rateLabel(c.rate) +
      (isReduced() ? ' — applying reduced rate ' + rateLabel(parseFloat(redEl.value)) + '.' : '.');
  }

  function setMode(m) {
    mode = m;
    tabs.forEach(function (t) {
      t.classList.toggle('is-active', t.getAttribute('data-mode') === m);
    });
    /* highlight primary answer: Gross in add mode, Net in remove mode */
    [vatCard, netCard, grossCard].forEach(function (el) { if (el) el.classList.remove('vr-card--accent'); });
    var accent = mode === 'add' ? grossCard : netCard;
    if (accent) accent.classList.add('vr-card--accent');
    calculate();
  }

  function calculate() {
    resultsEl.hidden = true;
    setStatus('');
    updateNote();

    var amount = parseFloat(amountEl.value);
    var rate = effectiveRate();
    var c = selectedCountry();

    if (isNaN(amount) || amountEl.value.trim() === '' || amount < 0) {
      setStatus('Enter an amount of €0 or more to calculate.', 'is-error');
      return;
    }
    if (!c) {
      setStatus('Pick a country to calculate.', 'is-error');
      return;
    }

    var net, vat, gross, t = taxName(c);
    if (mode === 'add') {
      net = amount;
      vat = net * rate / 100;
      gross = net + vat;
    } else {
      gross = amount;
      net = gross / (1 + rate / 100);
      vat = gross - net;
    }

    vatEl.textContent = money(vat);
    netEl.textContent = money(net);
    grossEl.textContent = money(gross);

    /* swap which card is accented */
    [vatCard, netCard, grossCard].forEach(function (el) { if (el) el.classList.remove('vr-card--accent'); });
    var accent = mode === 'add' ? grossCard : netCard;
    if (accent) accent.classList.add('vr-card--accent');

    resultsEl.hidden = false;
    setStatus('Calculated.', 'is-success');
  }

  function clear() {
    amountEl.value = '';
    if (redOnEl) redOnEl.checked = false;
    if (redEl) { redEl.value = '0'; redEl.disabled = true; }
    resultsEl.hidden = true;
    setStatus('');
    amountEl.focus();
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { setMode(t.getAttribute('data-mode')); });
  });
  if (redOnEl) {
    redOnEl.addEventListener('change', function () {
      if (redEl) redEl.disabled = !redOnEl.checked;
      calculate();
    });
  }
  if (redEl) redEl.disabled = true;

  btn.addEventListener('click', calculate);
  clearBtn.addEventListener('click', clear);
  [amountEl, countryEl, redEl].forEach(function (el) {
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') calculate(); });
    el.addEventListener('change', calculate);
    el.addEventListener('input', calculate);
  });

  /* Programmatic sub-page preset: window.VAT_COUNTRY = '<slug>' */
  if (window.VAT_COUNTRY) {
    for (var i = 0; i < countryEl.options.length; i++) {
      if (countryEl.options[i].value === window.VAT_COUNTRY) {
        countryEl.selectedIndex = i;
        break;
      }
    }
  }
  if (window.VAT_AMOUNT != null) amountEl.value = window.VAT_AMOUNT;
  if (window.VAT_MODE) setMode(window.VAT_MODE);

  calculate();
})();
