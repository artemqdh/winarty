/* Generates the 10 programmatic time-zone pair pages for calculators/time-zone-converter/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'time-zone-converter');

// offset hours from UTC
const OFF = { EST: -5, PST: -8, CST: -6, MST: -7, GMT: 0, UTC: 0, CET: 1, IST: 5.5, JST: 9, AEST: 10 };

function toMinutes(h) { return Math.round(h * 60); }
function toH(m) { return m / 60; }

// convert "H:MM AM/PM" in `from` zone to label in `to` zone; returns {label, dayShift}
function convertTime(timeStr, from, to) {
  const m = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/);
  let h = parseInt(m[1], 10) % 12;
  if (m[3] === 'PM') h += 12;
  let mins = h * 60 + parseInt(m[2], 10);
  const delta = toMinutes(OFF[to] - OFF[from]);
  mins = (mins + delta + 1440) % 1440;
  const dayShift = Math.floor((mins + delta < 0 ? -1 : 0)); // compute properly below
  // recompute shift: total minutes since midnight of source day
  const src = h * 60 + parseInt(m[2], 10);
  const tot = src + delta;
  const day = tot < 0 ? -1 : tot >= 1440 ? 1 : 0;
  const hh = Math.floor(((tot % 1440) + 1440) % 1440 / 60);
  const mm = ((tot % 1440) + 1440) % 1440 % 60;
  const ap = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return { label: `${h12}:${String(mm).padStart(2, '0')} ${ap}`, day };
}

const TIMES = ['12:00 AM', '6:00 AM', '9:00 AM', '12:00 PM', '3:00 PM', '6:00 PM', '9:00 PM', '11:30 PM'];

function buildTable(from, to) {
  const rows = TIMES.map((t) => {
    const r = convertTime(t, from, to);
    const dayNote = r.day === 1 ? ' <span class="day-note">(+1 day)</span>' : r.day === -1 ? ' <span class="day-note">(−1 day)</span>' : '';
    return `          <tr><td>${t} ${from}</td><td>${r.label} ${to}${dayNote}</td></tr>`;
  }).join('\n');
  return `        <table class="conv-table">
          <thead><tr><th>${from} time</th><th>${to} time</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table>`;
}

const PAIRS = [
  {
    slug: 'est-to-gmt', from: 'EST', to: 'GMT',
    nameFrom: 'Eastern Standard Time', nameTo: 'Greenwich Mean Time',
    diff: '+5 hours', diffDesc: '5 hours ahead',
    places: 'the US Eastern Seaboard and parts of Canada',
    placesTo: 'the United Kingdom, Portugal, Iceland and West Africa',
    p1: 'EST (UTC−5) is the standard-time offset used along the US Eastern Seaboard — New York, Washington DC, Atlanta and Toronto — during the winter months. GMT (UTC+0) is the baseline time zone anchored at the Royal Observatory in Greenwich, London, and it is still the reference point for world timekeeping. Because GMT sits exactly on the prime meridian, converting from EST to GMT is the simplest mental math in international scheduling: just add five hours.',
    p2: 'In practice this means a 9:00 AM meeting in New York falls at 2:00 PM in London under standard time. Keep in mind that both regions observe daylight saving on different schedules — the US switches on the second Sunday of March while the UK switches on the last Sunday of March — so for a few weeks each spring the real-world gap between New York and London is four hours, not five. This converter uses fixed standard offsets, so check the date before booking anything critical.',
    faq: [
      ['What is the time difference between EST and GMT?', 'EST is UTC−5 and GMT is UTC+0, so GMT is 5 hours ahead of EST. For example, 9:00 AM EST equals 2:00 PM GMT.'],
      ['Does EST change for daylight saving time?', 'Yes — in summer the Eastern US moves to EDT (UTC−4), which narrows the gap to GMT to 4 hours. This page uses the fixed EST (UTC−5) offset year-round.'],
      ['How do I quickly convert EST to GMT in my head?', 'Add 5 hours to the EST time. 8:00 AM becomes 1:00 PM, noon becomes 5:00 PM, and 6:00 PM becomes 11:00 PM GMT.']
    ]
  },
  {
    slug: 'pst-to-est', from: 'PST', to: 'EST',
    nameFrom: 'Pacific Standard Time', nameTo: 'Eastern Standard Time',
    diff: '+3 hours', diffDesc: '3 hours ahead',
    places: 'the US West Coast — Los Angeles, San Francisco, Seattle',
    placesTo: 'the US East Coast — New York, Boston, Miami, Atlanta',
    p1: 'PST (UTC−8) covers the US Pacific coast, while EST (UTC−5) covers the Eastern Seaboard. The three-hour gap between them is the single most common domestic time conversion in the United States — it determines when West Coast teams join East Coast calls, when TV shows air live on both coasts, and when businesses schedule cross-country meetings.',
    p2: 'Converting PST to EST always means adding 3 hours: 9:00 AM in Los Angeles is noon in New York. The catch is that both zones observe daylight saving, but they switch on the same dates (second Sunday of March, first Sunday of November), so the 3-hour gap stays constant year-round. The labels just change — PST/EST in winter become PDT/EDT in summer at the same offset.',
    faq: [
      ['What time is EST when it is 9 AM PST?', 'It is 12:00 PM (noon) EST. PST is UTC−8 and EST is UTC−5, a fixed 3-hour difference.'],
      ['Is the PST to EST difference always 3 hours?', 'Yes — both zones change for daylight saving on the same US dates, so the gap stays exactly 3 hours all year. Only the abbreviations change (PDT/EDT in summer).'],
      ['What is a good overlap time for PST and EST teams?', 'Late morning to early afternoon PST (roughly 12:00–2:00 PM) lands at 3:00–5:00 PM EST — workable for both coasts without early-morning or late-evening strain.']
    ]
  },
  {
    slug: 'utc-to-cet', from: 'UTC', to: 'CET',
    nameFrom: 'Coordinated Universal Time', nameTo: 'Central European Time',
    diff: '+1 hour', diffDesc: '1 hour ahead',
    places: 'the global reference meridian at Greenwich',
    placesTo: 'most of continental Europe — Paris, Berlin, Rome, Madrid, Warsaw',
    p1: 'UTC is the world\'s time standard — it replaced GMT as the formal reference for civil timekeeping and is what every other zone is measured against. CET (UTC+1) is the standard-time offset for Central Europe, covering capitals like Paris, Berlin, Madrid and Rome during the winter half of the year.',
    p2: 'Converting UTC to CET simply means adding one hour: 12:00 UTC is 1:00 PM in Berlin. But Europe switches to CEST (UTC+2) for daylight saving from late March to late October, so during summer the real gap is two hours. Because UTC never observes DST, it is the safest zone to anchor international schedules — servers, aviation timetables and astronomy all speak UTC.',
    faq: [
      ['How many hours is CET ahead of UTC?', 'One hour during standard time (winter). In summer, CEST (UTC+2) makes it two hours ahead.'],
      ['What is 12:00 UTC in CET?', 'It is 1:00 PM CET (or 2:00 PM CEST in summer).'],
      ['Why do people use UTC instead of GMT?', 'UTC is the modern atomic-clock-based standard with leap-second handling; GMT is the older solar-based zone. For practical conversion purposes they share the same UTC+0 offset.']
    ]
  },
  {
    slug: 'est-to-pst', from: 'EST', to: 'PST',
    nameFrom: 'Eastern Standard Time', nameTo: 'Pacific Standard Time',
    diff: '−3 hours', diffDesc: '3 hours behind',
    places: 'the US Eastern Seaboard',
    placesTo: 'the US West Coast — Los Angeles, San Francisco, Seattle',
    p1: 'This is the reverse of the classic US cross-country question: if it is 9:00 AM in New York, what time is it in Los Angeles? EST (UTC−5) runs 3 hours ahead of PST (UTC−8), so the answer is 6:00 AM — which is why so many West Coast workers start early for East Coast meetings.',
    p2: 'The 3-hour gap is rock-solid because both coasts switch to daylight saving on identical dates. In summer the labels become EDT and PDT but the offset difference is unchanged. When you convert EST to PST, just subtract 3 hours — and if the result lands before midnight, the date shifts back one day, which is exactly what this tool shows you.',
    faq: [
      ['What time is PST when it is noon EST?', 'It is 9:00 AM PST. Subtract 3 hours from the Eastern time.'],
      ['Does EST to PST change during daylight saving?', 'No — both US zones spring forward and fall back together, so the 3-hour difference is constant year-round.'],
      ['What is 6 PM EST in PST?', 'It is 3:00 PM PST — a common end-of-day handoff time for East Coast to West Coast workflows.']
    ]
  },
  {
    slug: 'gmt-to-est', from: 'GMT', to: 'EST',
    nameFrom: 'Greenwich Mean Time', nameTo: 'Eastern Standard Time',
    diff: '−5 hours', diffDesc: '5 hours behind',
    places: 'the United Kingdom, Portugal and Iceland',
    placesTo: 'the US Eastern Seaboard — New York, Washington DC, Toronto',
    p1: 'GMT (UTC+0) is five hours ahead of EST (UTC−5), so converting GMT to EST means subtracting five hours. The famous "London is 5 hours ahead of New York" rule of thumb — a 9:00 AM London start is a 4:00 AM New York start, which is why transatlantic calls cluster in London-afternoon/New York-morning slots.',
    p2: 'This fixed 5-hour gap only holds under standard time. The UK moves to BST (UTC+1) roughly two weeks before the US moves to EDT (UTC−4), creating a brief window each March where the gap is actually 4 hours — and another in October when it briefly becomes 5 again from a different direction. Plan recurring UK–US meetings around the 12:00–5:00 PM London window for the most reliable overlap.',
    faq: [
      ['What is GMT in EST?', 'Subtract 5 hours: 12:00 PM GMT is 7:00 AM EST, and 6:00 PM GMT is 1:00 PM EST.'],
      ['Is GMT the same as UTC?', 'For conversion purposes, yes — both are UTC+0. UTC is the formal modern standard; GMT is the older name still used in the UK.'],
      ['Why is the London–New York gap sometimes 4 hours?', 'The US and UK change clocks on different dates, so for a few weeks in March and October the offset difference shifts by an hour.']
    ]
  },
  {
    slug: 'cet-to-est', from: 'CET', to: 'EST',
    nameFrom: 'Central European Time', nameTo: 'Eastern Standard Time',
    diff: '−6 hours', diffDesc: '6 hours behind',
    places: 'central and western Europe — Paris, Berlin, Madrid',
    placesTo: 'the US Eastern Seaboard — New York, Washington DC, Toronto',
    p1: 'CET (UTC+1) is six hours ahead of EST (UTC−5) during standard time, making Europe-to-US-East-Coast the widest commonly used transatlantic gap after the Pacific routes. A 9:00 AM business day in Berlin corresponds to 3:00 AM in New York — which is why European companies scheduling US calls usually target late-afternoon European time.',
    p2: 'Both zones observe daylight saving, but on different schedules: the EU switches on the last Sundays of March and October, while the US switches on different dates. That produces two awkward weeks each year when the gap is 5 hours instead of 6 (and briefly 7 hours in autumn). For planning purposes, the practical overlap is roughly 2:00–6:00 PM CET, which lands at 8:00 AM–12:00 PM EST.',
    faq: [
      ['What is CET in EST?', 'CET is 6 hours ahead of EST in winter: 12:00 PM CET is 6:00 AM EST.'],
      ['Is the CET to EST difference always 6 hours?', 'Almost — it is 6 hours for most of the year, but shifts to 5 hours for a few weeks around the mismatched daylight-saving change dates.'],
      ['What is a good meeting time between CET and EST?', 'Around 3:00–5:00 PM CET (9:00–11:00 AM EST) gives both sides reasonable working hours.']
    ]
  },
  {
    slug: 'ist-to-est', from: 'IST', to: 'EST',
    nameFrom: 'India Standard Time', nameTo: 'Eastern Standard Time',
    diff: '−10.5 hours', diffDesc: '10 hours 30 minutes behind',
    places: 'India and Sri Lanka',
    placesTo: 'the US Eastern Seaboard — New York, Washington DC, Toronto',
    p1: 'IST (UTC+5:30) is one of only a handful of zones offset by 30 minutes, which makes India–US conversions feel unusual: EST (UTC−5) is exactly 10 hours and 30 minutes behind IST. The half hour means no US time maps neatly onto a round IST hour — 9:00 AM EST is actually 7:30 PM IST, not 7:00 or 8:00 PM.',
    p2: 'India does not observe daylight saving, but the US does, so the gap is 10.5 hours in winter and 9.5 hours in summer (when EDT applies). The workable overlap for India–US East Coast teams is roughly 7:00–10:30 PM IST, landing at 8:30 AM–12:00 PM EST — late evenings in India, mid-mornings in America. This converter handles the :30 offset exactly, so you never have to do the half-hour math yourself.',
    faq: [
      ['What is the time difference between IST and EST?', '10 hours 30 minutes — IST is UTC+5:30 and EST is UTC−5. For example, 9:00 AM EST is 7:30 PM IST.'],
      ['Does the IST to EST difference change in summer?', 'Yes — when the US observes daylight saving (EDT, UTC−4), the gap narrows to 9 hours 30 minutes. India itself never changes.'],
      ['Is IST the same in Israel and Ireland?', 'No — Ireland uses IST for summer time (UTC+1) and Israel uses IST year-round (UTC+2). This converter uses India Standard Time (UTC+5:30).']
    ]
  },
  {
    slug: 'jst-to-est', from: 'JST', to: 'EST',
    nameFrom: 'Japan Standard Time', nameTo: 'Eastern Standard Time',
    diff: '−14 hours', diffDesc: '14 hours behind (crosses the date line)',
    places: 'Japan — Tokyo, Osaka, Sapporo',
    placesTo: 'the US Eastern Seaboard — New York, Washington DC, Toronto',
    p1: 'JST (UTC+9) is the second time zone east of the international date line, and EST (UTC−5) sits on the opposite side of the Pacific — a 14-hour gap that is the largest between any two major business hubs on Earth. Because the difference exceeds 12 hours, converting JST to EST almost always crosses midnight: 9:00 AM in Tokyo is 7:00 PM the *previous* day in New York.',
    p2: 'Japan famously does not observe daylight saving, which makes JST beautifully stable — but the US does, so the real gap fluctuates between 13 and 14 hours through the year. The narrow but reliable overlap for Japan–US East Coast collaboration is roughly 10:00 PM–1:00 AM JST, landing at 8:00–11:00 AM EST. When the date flips, always double-check which day you are actually scheduling.',
    faq: [
      ['What is JST in EST?', 'Subtract 14 hours: 9:00 AM JST is 7:00 PM EST the previous day.'],
      ['Why does JST to EST cross to the previous day?', 'The zones are 14 hours apart — more than half a day — so almost every conversion wraps past midnight.'],
      ['Does Japan observe daylight saving time?', 'No — Japan has not observed DST since 1951, so JST stays at UTC+9 year-round. Only the US side of the pair changes.']
    ]
  },
  {
    slug: 'aest-to-est', from: 'AEST', to: 'EST',
    nameFrom: 'Australian Eastern Standard Time', nameTo: 'Eastern Standard Time',
    diff: '−15 hours', diffDesc: '15 hours behind (crosses the date line)',
    places: 'eastern Australia — Sydney, Melbourne, Brisbane',
    placesTo: 'the US Eastern Seaboard — New York, Washington DC, Toronto',
    p1: 'AEST (UTC+10) anchors Sydney and Melbourne, while EST (UTC−5) anchors New York — a 15-hour gap, the largest between two major English-speaking business centers. Converting AEST to EST is almost guaranteed to land on the previous calendar day: 9:00 AM in Sydney is 6:00 PM the day before in New York.',
    p2: 'Australia\'s eastern states switch to AEDT (UTC+11) for daylight saving from early October to early April — during which the gap to EST widens to 16 hours — while the US gap also breathes with EDT. The practical overlap window is brutal but real: roughly 7:00–10:00 AM AEST corresponds to 4:00–7:00 PM EST the prior day. Most Australia–US teams instead stagger handoffs via email rather than live calls.',
    faq: [
      ['What is AEST in EST?', 'Subtract 15 hours: 9:00 AM AEST is 6:00 PM EST the previous day.'],
      ['Is the AEST to EST difference always 15 hours?', 'It is 15 hours under standard time on both sides, but ranges from 14 to 16 hours when either region observes daylight saving.'],
      ['Does Australia observe daylight saving?', 'Yes — New South Wales, Victoria and the ACT switch to AEDT (UTC+11) roughly October–April. Queensland and Western Australia do not.']
    ]
  },
  {
    slug: 'mst-to-est', from: 'MST', to: 'EST',
    nameFrom: 'Mountain Standard Time', nameTo: 'Eastern Standard Time',
    diff: '+2 hours', diffDesc: '2 hours ahead',
    places: 'the US Mountain region — Denver, Phoenix, Salt Lake City',
    placesTo: 'the US Eastern Seaboard — New York, Washington DC, Boston',
    p1: 'MST (UTC−7) sits between the Pacific and Central zones, and EST (UTC−5) is just 2 hours ahead of it. Denver-to-New York is the shortest long-distance conversion in US business — 9:00 AM in Denver is 11:00 AM in New York, making Mountain-to-Eastern scheduling almost trivial.',
    p2: 'Like all US zone pairs, the 2-hour gap holds steady because both regions observe daylight saving on identical dates — MST becomes MDT and EST becomes EDT together each March and November. One wrinkle: Arizona (most of the Phoenix metro area) does not observe daylight saving, so for part of the year Arizona effectively runs on MST-equivalent offsets year-round while the rest of the Mountain zone shifts.',
    faq: [
      ['What time is EST when it is 9 AM MST?', 'It is 11:00 AM EST — MST is 2 hours behind EST.'],
      ['Is the MST to EST difference always 2 hours?', 'Yes for the standard US schedule — both zones change clocks together, keeping the gap at exactly 2 hours year-round.'],
      ['Does Arizona follow MST year-round?', 'Effectively yes — most of Arizona does not observe daylight saving, so Phoenix stays on UTC−7 even when the rest of the Mountain zone moves to MDT (UTC−6) in summer.']
    ]
  }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

for (const p of PAIRS) {
  const url = `https://winarty.com/calculators/time-zone-converter/${p.slug}/`;
  const title = `Free ${p.from} to ${p.to} Time Converter - Exact Conversion | Winarty`;
  const desc = `Convert ${p.from} to ${p.to} instantly. See the exact time difference (${p.diffDesc}), a conversion table, and daylight saving notes. Free, private, no sign-up.`;
  const h1 = `${p.from} to ${p.to} Converter`;
  const subtitle = `Convert ${p.nameFrom} (${p.from}) to ${p.nameTo} (${p.to}) — pick a date and time, get the exact result instantly.`;
  const table = buildTable(p.from, p.to);
  const faqJson = p.faq.map(([q, a]) => ({
    '@type': 'Question', name: q,
    acceptedAnswer: { '@type': 'Answer', text: a }
  }));

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <link rel="dns-prefetch" href="//cmp.uniconsent.com" />
  <link rel="preconnect" href="https://cmp.uniconsent.com" crossorigin />
  <script src="https://cmp.uniconsent.com/v2/cmp.js" data-license="7d3658e738"></script>

  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-DYTTBC0GEW"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-DYTTBC0GEW');
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <link rel="icon" type="image/png" href="../../../favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="../../../favicon.svg" />
  <link rel="shortcut icon" href="../../../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../../../apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="../../../site.webmanifest" />
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}">
      <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Winarty ${p.from} to ${p.to} Time Converter",
    "url": "${url}",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Any",
    "description": "${esc(desc)}",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": ${JSON.stringify(faqJson)}
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://winarty.com/" },
      { "@type": "ListItem", "position": 2, "name": "Calculators", "item": "https://winarty.com/calculators/" },
      { "@type": "ListItem", "position": 3, "name": "Time Zone Converter", "item": "https://winarty.com/calculators/time-zone-converter/" },
      { "@type": "ListItem", "position": 4, "name": "${p.from} to ${p.to}", "item": "${url}" }
    ]
  }
  </script>
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../../../styles.css">
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</head>
<body>

  <div class="page">

    <!-- ===== Header ===== -->
    <header class="site-header">
      <a class="brand" href="../../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>${p.from} to ${p.to}</small>
        </span>
      </a>
      <div class="header-right">
        <a class="back-link" href="../../index.html">&larr; Calculators</a>
      </div>
    </header>

    <main>

      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../../../index.html">Home</a>
        <span class="sep">/</span>
        <a href="../../index.html">Calculators</a>
        <span class="sep">/</span>
        <a href="../index.html">Time Zone Converter</a>
        <span class="sep">/</span>
        <span class="current">${p.from} to ${p.to}</span>
      </nav>

      <h1 class="page-title">${h1}</h1>
      <p class="page-subtitle">${esc(subtitle)}</p>

      <!-- ===== Converter ===== -->
      <section class="card tool-card" aria-label="${h1}">

        <div class="tz-grid">
          <div>
            <label class="result-label" for="dt-input">Date &amp; Time</label>
            <input id="dt-input" class="text-input" type="datetime-local" aria-label="Date and time to convert" />
          </div>
          <div>
            <label class="result-label" for="from-zone">From Time Zone</label>
            <select id="from-zone" class="text-input" aria-label="From time zone"></select>
          </div>
          <div>
            <label class="result-label" for="to-zone">To Time Zone</label>
            <select id="to-zone" class="text-input" aria-label="To time zone"></select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="convert-btn" class="btn btn-primary" type="button">Convert Time</button>
          <button id="swap-btn" class="btn btn-secondary" type="button">⇄ Swap Zones</button>
        </div>

        <div id="tz-result" class="tz-result" hidden>
          <div class="tz-result-main">
            <span id="res-from"></span>
            <span class="tz-result-arrow">→</span>
            <span id="res-to"></span>
          </div>
          <div class="tz-result-sub" id="res-sub"></div>
        </div>

        <p class="tool-status" id="status" role="status"></p>
      </section>

      <!-- ===== Conversion table ===== -->
      <section class="card market-card" aria-label="${p.from} to ${p.to} conversion table">
        <h2>${p.from} to ${p.to} conversion table</h2>
        <p class="conv-table-note">The ${p.to} time is ${p.diffDesc} of ${p.from}. Times marked with a day note cross midnight.</p>
${table}
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About ${p.from} to ${p.to} conversion">
        <h2>Understanding ${p.from} and ${p.to}</h2>
        <p>${p.p1}</p>
        <p>${p.p2}</p>
      </section>

      <!-- ===== FAQ ===== -->
      <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
${p.faq.map(([q, a]) => `        <h3>${esc(q)}</h3>\n        <p>${esc(a)}</p>`).join('\n')}
      </section>

      <!-- ===== AD BANNER BOTTOM ===== -->
      <div style="display: flex; justify-content: center; margin: 30px 0;">
          <script type="text/plain" class="winarty-ad" data-ad-src="https://bauval.org/22/b76668dfa47f54dfa134580d5c51658d" data-ad-options="{
              'key' : 'b76668dfa47f54dfa134580d5c51658d',
              'format' : 'iframe',
              'height' : 250,
              'width' : 300,
              'params' : {}
            }"></script>
      </div>

    </main>
  </div>

  <!-- ===== Related tools ===== -->
    <nav class="related-tools" aria-label="Related tools and back to home">
    <p><a href="../../../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <ul>
      <li><a href="../index.html">Time Zone Converter</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
      <li><a href="../../age-calculator/index.html">Age Calculator</a></li>
      <li><a href="../../compound-interest-calculator/index.html">Compound Interest Calculator</a></li>
    </ul>
  </nav>

    <footer class="site-footer">
    <div class="footer-grid">
      <div class="footer-col footer-brand">
        <strong>Winarty</strong>
        <p>Free browser tools &amp; games — private, fast, and no sign-up required.</p>
      </div>
      <div class="footer-col">
        <h4>Categories</h4>
        <a href="../../../games/index.html">Games</a>
        <a href="../../../developer-tools/index.html">Developer Tools</a>
        <a href="../../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../../text-tools/index.html">Text Tools</a>
        <a href="../../index.html">Calculators</a>
      </div>
      <div class="footer-col">
        <h4>Resources</h4>
        <a href="../../../blog/index.html">Blog</a>
        <a href="../../../resources/index.html">Free Tools Directory</a>
      </div>      <div class="footer-col">
        <h4>Company</h4>
        <a href="../../../about/index.html">About Us</a>
        <a href="../../../faq/index.html">Help Center &amp; FAQ</a>
        <a href="../../../changelog/index.html">Changelog</a>
      </div>


      <div class="footer-col">
           <h4>Legal</h4>
        <a href="../../../privacy-policy/index.html">Privacy Policy</a>
        <a href="../../../terms-of-service/index.html">Terms of Service</a>
        <a href="../../../about/index.html">About</a>
        <a href="../../../contact/index.html">Contact</a>
        <a href="#" class="cookie-settings" onclick="if(window.__unicapi){window.__unicapi('openunic');}return false;">Cookie Settings</a>
      </div>
    </div>
    <p class="footer-copy">&copy; 2026 Winarty — free browser tools &middot; your data never leaves your device</p>
  </footer>

  <script>window.TZ_FROM = '${p.from}'; window.TZ_TO = '${p.to}';</script>
  <script src="../script.js"></script>
  <script>
  (function () {
    document.getElementById('convert-btn').click();
  })();
  </script>
<script>
/* Winarty ad consent gate - third-party ad scripts load only after marketing consent */
(function () {
  var slots = document.querySelectorAll('script.winarty-ad[data-ad-src]');
  if (!slots.length) return;
  var loaded = false;
  function consented(s) {
    return !!(s && (s.UNIC_EP_4 || s.UNIC_P_1 || s.UNIC_P_2 || s.UNIC_P_3 || s.UNIC_P_4));
  }
  function loadAds() {
    if (loaded) return;
    loaded = true;
    slots.forEach(function (el) {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      if (el.dataset.adOptions) {
        try { window.atOptions = eval('(' + el.dataset.adOptions + ')'); } catch (e) {}
      }
      var s = document.createElement('script');
      s.src = el.dataset.adSrc;
      if (el.parentNode) { el.parentNode.insertBefore(s, el); el.parentNode.removeChild(el); }
      else { document.body.appendChild(s); }
    });
  }
  function gate(s) { if (consented(s)) loadAds(); }
  if (window.unicReady && window.unicUpdate) {
    unicReady(gate);
    unicUpdate(gate);
  }
})();
</script>
</body>
</html>
`;

  const dir = path.join(BASE, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', p.slug);
}
console.log('done:', PAIRS.length, 'pages');
