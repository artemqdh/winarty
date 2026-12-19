/* Generates the 15 programmatic fiat currency pair pages for calculators/fiat-currency-converter/ */
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', 'calculators', 'fiat-currency-converter');

// Approximate mid-market rates per 1 USD (static table values only — live tool uses API)
const PER_USD = { USD: 1, EUR: 0.92, GBP: 0.79, JPY: 149, CAD: 1.36, AUD: 1.52, CHF: 0.80, CNY: 7.10, INR: 83.5, BRL: 5.40, RUB: 80, KRW: 1350, MXN: 17.1 };
const NAMES = { USD: 'US Dollar', EUR: 'Euro', GBP: 'British Pound', JPY: 'Japanese Yen', CAD: 'Canadian Dollar', AUD: 'Australian Dollar', CHF: 'Swiss Franc', CNY: 'Chinese Yuan', INR: 'Indian Rupee', BRL: 'Brazilian Real', RUB: 'Russian Ruble', KRW: 'South Korean Won', MXN: 'Mexican Peso' };

function pairRate(from, to) { return PER_USD[to] / PER_USD[from]; }
function fmt(n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

const AMOUNTS = [1, 10, 25, 50, 100, 500, 1000];
function buildTable(from, to) {
  const rate = pairRate(from, to);
  const rows = AMOUNTS.map((a) => `          <tr><td>${fmt(a)} ${from}</td><td>${fmt(a * rate)} ${to}</td></tr>`).join('\n');
  return `        <p class="conv-table-note">Approximate mid-market rate: <strong>1 ${from} ≈ ${fmt(rate)} ${to}</strong>. Live rates update daily and may differ.</p>
        <table class="conv-table">
          <thead><tr><th>${from} amount</th><th>≈ ${to} amount</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table>`;
}

const PAIRS = [
  {
    slug: 'usd-to-eur', from: 'USD', to: 'EUR',
    p1: 'The EUR/USD exchange rate is the most traded currency pair on Earth, accounting for roughly a quarter of all foreign exchange volume. When the pair reads below 1.00 — as it has for most of the 2020s — one US dollar buys less than one euro, reflecting the euro\'s status as the world\'s second reserve currency and the deep liquidity of European capital markets. Every move in this rate ripples through global trade, corporate earnings and travel budgets worldwide.',
    p2: 'For US consumers and businesses, a stronger dollar (lower EUR/USD) makes European imports, travel and tuition cheaper, while a weaker dollar boosts American exports and makes US assets more attractive to foreign buyers. The European Central Bank\'s interest rate decisions versus the Federal Reserve\'s are the two biggest drivers of day-to-day swings in this pair.',
    faq: [
      ['What is the current USD to EUR exchange rate?', 'It fluctuates daily around the mid-0.90s range in recent years. This page shows a static approximate table — use the live converter above for today\'s exact rate.'],
      ['Is it better to exchange USD to EUR now or wait?', 'Timing markets is speculative — the rate depends on interest rate differentials, inflation and economic data. For travel money, compare rates across providers rather than trying to predict the market.'],
      ['Why does the EUR/USD rate matter globally?', 'It is the benchmark for a huge share of world trade invoiced in dollars or euros, and moves in it affect everything from airline fuel costs to multinational earnings reports.']
    ]
  },
  {
    slug: 'eur-to-usd', from: 'EUR', to: 'USD',
    p1: 'Converting euros to dollars is the inverse of the world\'s most watched exchange rate. EUR/USD typically trades around 1.05–1.10, meaning one euro buys just over a dollar — a relationship that has held for two decades apart from brief dips below parity during the 2022 energy crisis. Because both currencies are reserve currencies, this pair is remarkably liquid and moves in small, well-telegraphed increments.',
    p2: 'The rate is driven primarily by the interest rate gap between the European Central Bank and the Federal Reserve, plus relative growth expectations for the eurozone and US economies. For Europeans traveling to the US or investing in dollar assets, a higher EUR/USD rate means more purchasing power — every cent of euro appreciation translates directly into cheaper dollars.',
    faq: [
      ['How much is 1 EUR in USD?', 'Approximately 1.05–1.10 USD in recent years — check the live converter for today\'s exact rate.'],
      ['What makes the EUR/USD rate go up or down?', 'Central bank interest rates, inflation differentials, GDP growth and risk sentiment — capital flows toward whichever currency offers better returns.'],
      ['Is EUR stronger than USD?', 'It depends on the period — the euro has traded both above and below parity with the dollar. Historically they are close rivals as the world\'s two reserve currencies.']
    ]
  },
  {
    slug: 'gbp-to-usd', from: 'GBP', to: 'USD',
    p1: 'The British pound sterling is one of the oldest currencies still in use and has historically traded as the strongest of the major world currencies. GBP/USD has ranged roughly between 1.20 and 1.45 in recent years, with the pound\'s value tied to UK interest rates, inflation and the City of London\'s outsized role in global finance. Sterling makes up about 5–6% of global foreign exchange reserves.',
    p2: 'For anyone converting pounds to dollars — travelers to the US, British exporters, or investors — the rate directly sets purchasing power. A pound above $1.30 makes American goods and holidays noticeably cheaper for UK residents, while a fall toward $1.20 does the opposite. Brexit-era volatility has given way to a more range-bound market, but UK political events still move this pair quickly.',
    faq: [
      ['How much is 1 GBP in USD?', 'Approximately $1.25–1.35 in recent years. Use the live converter for the current rate.'],
      ['Why is the pound called sterling?', 'Sterling silver was the original backing for England\'s coinage — "pounds sterling" literally means pounds of sterling silver.'],
      ['Is GBP a safe currency to hold?', 'The pound is a major reserve currency backed by the Bank of England, but like all fiat currencies it fluctuates with UK economic conditions and interest rates.']
    ]
  },
  {
    slug: 'usd-to-jpy', from: 'USD', to: 'JPY',
    p1: 'USD/JPY is the second most traded currency pair in the world and the benchmark for the Japanese yen, which has been a safe-haven currency for over a century. The pair typically trades in the 140–160 range in recent years — a historically weak yen driven by the Bank of Japan\'s ultra-loose monetary policy, which kept interest rates near zero long after other central banks hiked.',
    p2: 'The yen\'s value matters enormously to global trade: Japan is the world\'s fourth-largest economy and a top exporter of cars, electronics and precision machinery. A weaker yen makes Japanese exports cheaper abroad but raises import costs at home. For USD holders, yen weakness means dollars buy more yen — which is why Japan remains one of the most popular travel destinations per dollar spent.',
    faq: [
      ['How much is 1 USD in JPY?', 'Roughly 145–155 yen in recent years. The exact rate changes daily — the live converter has today\'s figure.'],
      ['Why is the yen so weak?', 'The Bank of Japan maintained negative/near-zero interest rates for years while the Fed hiked aggressively, widening the rate gap that drives USD/JPY.'],
      ['Is Japan cheap for US travelers right now?', 'A weak yen makes Japan significantly cheaper for dollar holders — hotels, restaurants and transit all stretch further than they did a decade ago.']
    ]
  },
  {
    slug: 'usd-to-cad', from: 'USD', to: 'CAD',
    p1: 'The Canadian dollar is often called a "petro-currency" because Canada\'s economy is deeply tied to oil exports — when crude prices rise, USD/CAD tends to fall (fewer dollars needed per Canadian dollar). The pair typically trades between 1.30 and 1.40, meaning the loonie has traded below parity with the greenback for most of the last decade.',
    p2: 'Beyond oil, the Bank of Canada\'s rate decisions relative to the Fed drive most day-to-day movement. Canada and the US share the world\'s largest bilateral trading relationship, so the two economies move in near-lockstep — CAD rarely diverges far from USD for long. For travelers, the near-1:1 ratio makes mental math easy: a $100 USD purchase is roughly C$135.',
    faq: [
      ['How much is 1 USD in CAD?', 'Approximately C$1.35–1.40 in recent years. Check the live converter for the current rate.'],
      ['Why does oil affect the Canadian dollar?', 'Canada is a top-10 oil producer; higher crude prices boost export revenue and the currency, while falling oil drags CAD lower.'],
      ['Is the Canadian dollar safe to hold?', 'Yes — Canada has AAA credit ratings, stable banks and a resource-rich economy, making CAD one of the most stable major currencies.']
    ]
  },
  {
    slug: 'usd-to-aud', from: 'USD', to: 'AUD',
    p1: 'The Australian dollar, nicknamed the "Aussie" or "loonie\'s cousin," trades around 0.60–0.70 USD — meaning one Australian dollar is worth about 65 US cents. AUD is a classic commodity currency: iron ore, coal and gold exports to China dominate its value, so the pair often moves with Chinese industrial demand and global risk sentiment more than with US or Australian domestic news.',
    p2: 'Australia\'s high interest rates relative to the US have historically supported the currency, attracting carry-trade investors seeking yield. For travelers, USD weakness against AUD makes Australia expensive; USD strength stretches a budget further. The RBA\'s rate decisions and iron ore prices are the two numbers to watch for anyone holding or converting AUD.',
    faq: [
      ['How much is 1 USD in AUD?', 'Approximately A$1.45–1.65 in recent years. The live converter shows today\'s rate.'],
      ['Why is the Australian dollar called a commodity currency?', 'Mining (iron ore, coal, gold) and agricultural exports dominate the economy, so AUD moves with global commodity prices — especially Chinese demand.'],
      ['Is AUD a good currency to hold?', 'It offers higher interest rates than USD/JPY/CHF but more volatility. Economists view it as a liquid, well-regulated commodity currency with moderate risk.']
    ]
  },
  {
    slug: 'usd-to-chf', from: 'USD', to: 'CHF',
    p1: 'The Swiss franc is the world\'s premier safe-haven currency — when global markets panic, investors flock to CHF and the pair USD/CHF falls. It typically trades in the 0.80–0.95 range, meaning one Swiss franc buys roughly 85 US cents. Switzerland\'s political neutrality, strong rule of law and huge gold reserves underpin the franc\'s reputation.',
    p2: 'The Swiss National Bank has a history of intervening to prevent excessive franc strength, since an expensive CHF hurts Swiss exports. For USD holders, a weak franc means dollars buy more francs — making Switzerland slightly cheaper for travelers. CHF is also a popular reserve currency for central banks and a favorite for wealth preservation in uncertain times.',
    faq: [
      ['How much is 1 USD in CHF?', 'Approximately CHF 1.10–1.25 in recent years. Check the live converter for today\'s rate.'],
      ['Why is the Swiss franc a safe haven?', 'Political neutrality, strong institutions, low debt and massive gold reserves make CHF the currency investors buy when risk rises.'],
      ['Is Switzerland expensive for US travelers?', 'Yes — a strong franc makes Switzerland one of the world\'s priciest destinations, though the strong USD helps offset it somewhat.']
    ]
  },
  {
    slug: 'usd-to-cny', from: 'USD', to: 'CNY',
    p1: 'The Chinese yuan (also called the renminbi) trades around 7.0–7.3 per US dollar — a rate the People\'s Bank of China manages within a daily trading band rather than leaving fully free. CNY is the world\'s most-used emerging-market currency in trade invoicing and is gradually internationalizing, but capital controls keep it from floating freely like major currencies.',
    p2: 'A weaker yuan makes Chinese exports cheaper and can draw complaints from trading partners; a stronger yuan does the reverse. For businesses and travelers, the managed nature means CNY moves in predictable, policy-driven steps rather than sharp market swings. China remains the world\'s second-largest economy, so USD/CNY is watched closely as a barometer of global trade health.',
    faq: [
      ['How much is 1 USD in CNY?', 'Approximately ¥7.0–7.3 in recent years. The live converter has the current rate.'],
      ['Is the yuan freely convertible?', 'Not fully — China maintains capital controls, though the yuan is increasingly usable for trade settlement and is part of the IMF\'s SDR basket.'],
      ['Why does China manage its currency?', 'A managed yuan gives policymakers stability for trade and investment while still allowing gradual market-driven movement within a controlled band.']
    ]
  },
  {
    slug: 'usd-to-inr', from: 'USD', to: 'INR',
    p1: 'The Indian rupee trades around ₹83–88 per US dollar and is one of the world\'s most closely watched emerging-market currencies. INR\'s value reflects India\'s growth story — the world\'s most populous country and fastest-growing major economy — balanced against persistent trade deficits and the Reserve Bank of India\'s active management of the currency.',
    p2: 'A weaker rupee makes Indian exports (IT services, textiles, pharmaceuticals) more competitive globally and boosts remittances from the Indian diaspora, but raises the cost of imports like oil and electronics. For travelers and businesses, INR offers some of the best purchasing power among major currencies — a weak rupee makes India dramatically cheaper for dollar holders.',
    faq: [
      ['How much is 1 USD in INR?', 'Approximately ₹83–88 in recent years. Check the live converter for today\'s rate.'],
      ['Why is the rupee weak against the dollar?', 'India runs a trade deficit (imports exceed exports), and the RBI manages the currency to balance growth against inflation — gradual depreciation is a deliberate policy choice.'],
      ['Is India cheap for US travelers?', 'Very — the weak rupee makes India one of the most affordable major destinations, with excellent value on food, transport and accommodation.']
    ]
  },
  {
    slug: 'eur-to-gbp', from: 'EUR', to: 'GBP',
    p1: 'EUR/GBP is the most traded European currency pair after the majors, reflecting the deep economic integration between the eurozone and the United Kingdom. The pound has historically traded above the euro — EUR/GBP typically sits around 0.80–0.88, meaning one euro buys about 85 pence. The relationship is driven by relative interest rates and growth between the two economies.',
    p2: 'Post-Brexit, the pair became more volatile as trade frictions and regulatory divergence introduced new uncertainty. For travelers, the rate determines whether a euro buys more or less than a pound — and since both are strong currencies, small percentage moves translate into meaningful cost differences for cross-Channel trips between London and Paris, Amsterdam or Berlin.',
    faq: [
      ['How much is 1 EUR in GBP?', 'Approximately £0.80–0.88 in recent years. The live converter shows the current rate.'],
      ['Is the pound stronger than the euro?', 'Usually yes — GBP has historically traded above EUR, though the gap narrows when UK economic uncertainty rises.'],
      ['Did Brexit affect EUR/GBP?', 'Yes — sterling weakened sharply after the 2016 referendum and the pair has remained more volatile than before, reflecting ongoing trade and regulatory uncertainty.']
    ]
  },
  {
    slug: 'gbp-to-eur', from: 'GBP', to: 'EUR',
    p1: 'GBP/EUR is the mirror image of EUR/GBP — converting pounds to euros. The pound has generally been the stronger of the two currencies, so one pound typically buys more than one euro (roughly €1.10–1.25). This makes the UK an expensive destination for eurozone visitors and British holidaymakers to Spain or Italy comparatively affordable.',
    p2: 'The rate responds to the Bank of England\'s rate decisions versus the European Central Bank\'s, plus UK-specific factors like inflation and growth. For anyone moving money between London and the continent — students, expats, businesses — even a few pence of movement matters at scale. The pair\'s tight trading range makes it one of the most predictable major conversions.',
    faq: [
      ['How much is 1 GBP in EUR?', 'Approximately €1.10–1.25 in recent years. Use the live converter for today\'s rate.'],
      ['Is the pound stronger than the euro?', 'Generally yes — GBP has traded above EUR for most of the modern era, though the premium fluctuates with relative economic performance.'],
      ['What affects the GBP to EUR rate?', 'Bank of England vs ECB interest rates, UK inflation and growth data, and broader eurozone risk sentiment.']
    ]
  },
  {
    slug: 'usd-to-brl', from: 'USD', to: 'BRL',
    p1: 'The Brazilian real is Latin America\'s largest economy currency and one of the world\'s most volatile majors — USD/BRL has ranged from under 4 to over 6 in recent years, driven by Brazil\'s commodity exports (soy, iron ore, oil), the Selic interest rate (one of the highest among major economies), and political cycles.',
    p2: 'Brazil\'s high interest rates attract foreign capital, supporting the real during stable periods, but fiscal concerns and election cycles trigger sharp sell-offs. For travelers, a weak real makes Brazil incredibly affordable — US dollars stretch remarkably far on food, beaches and culture. For investors, BRL offers high yields but with real risk of currency depreciation.',
    faq: [
      ['How much is 1 USD in BRL?', 'Approximately R$5.0–6.0 in recent years — it moves more than most majors. The live converter has the current rate.'],
      ['Why is the Brazilian real so volatile?', 'Commodity dependence, high interest rates that attract then repel capital, fiscal policy uncertainty and political cycles all contribute to sharp swings.'],
      ['Is Brazil cheap for US travelers?', 'Very — a weak real makes Brazil one of the best-value destinations, with strong purchasing power for dollars across food, lodging and activities.']
    ]
  },
  {
    slug: 'usd-to-rub', from: 'USD', to: 'RUB',
    p1: 'The Russian ruble is one of the world\'s most politically sensitive currencies. After the 2022 invasion of Ukraine and subsequent sanctions, USD/RUB spiked dramatically — the ruble briefly became the world\'s best-performing currency as capital controls trapped money inside Russia — before settling into a managed range around 75–100 per dollar.',
    p2: 'Russia\'s central bank now actively manages the ruble with capital controls and mandatory conversion rules, making it less freely tradeable than other majors. Oil and gas exports remain the currency\'s backbone, but sanctions have complicated that revenue. For practical purposes, RUB is difficult to buy or sell outside Russia, and its rate reflects policy as much as markets.',
    faq: [
      ['How much is 1 USD in RUB?', 'Approximately ₽75–100 in recent years, though the rate is heavily influenced by capital controls and policy.'],
      ['Why did the ruble surge in 2022?', 'Capital controls prevented Russians from moving money abroad, while sanctions trapped foreign reserves — creating artificial demand for rubles.'],
      ['Can I easily exchange USD for rubles?', 'It is difficult — sanctions and capital controls limit access to ruble markets outside Russia. Most exchange happens through specialized channels or crypto workarounds.']
    ]
  },
  {
    slug: 'usd-to-krw', from: 'USD', to: 'KRW',
    p1: 'The South Korean won is Asia\'s third most-traded currency and a bellwether for the global semiconductor cycle. USD/KRW typically trades in the 1,200–1,400 range — a weaker won boosts Korea\'s export competitiveness (Samsung, Hyundai, SK Hynix) but raises import costs for energy and food.',
    p2: 'Korea\'s export-driven economy makes KRW highly sensitive to global trade news, chip demand and the Bank of Korea\'s rate decisions. Unlike Japan, Korea does not use the yen\'s safe-haven status — KRW is more of a growth/risk currency that falls when global markets get nervous. For travelers, a weak won makes Seoul and Korea generally very affordable.',
    faq: [
      ['How much is 1 USD in KRW?', 'Approximately ₩1,200–1,400 in recent years. The live converter shows today\'s exact rate.'],
      ['Why is the won weak against the dollar?', 'Korea\'s export-dependent economy benefits from a competitive currency, and the won tends to weaken when global risk appetite falls.'],
      ['Is Korea cheap for US travelers?', 'Yes — a weak won makes South Korea very affordable, especially compared to Japan. Seoul offers excellent value for food, transport and accommodation.']
    ]
  },
  {
    slug: 'usd-to-mxn', from: 'USD', to: 'MXN',
    p1: 'The Mexican peso has become one of the strongest emerging-market currencies of the 2020s, with USD/MXN trading in the 17–20 range after decades of trading above 20. The peso\'s strength reflects nearshoring — US companies relocating manufacturing to Mexico — plus high Banxico interest rates and record remittances from Mexicans working abroad.',
    p2: 'A strong peso makes imports cheaper for Mexican consumers but hurts export competitiveness slightly. For travelers, USD weakness against MXN means Mexico is more expensive than it was — though still very affordable by US standards. For investors, MXN offers high yields but with emerging-market risk and dependence on US economic health.',
    faq: [
      ['How much is 1 USD in MXN?', 'Approximately $17–20 Mexican pesos in recent years — it has strengthened significantly this decade.'],
      ['Why is the peso so strong?', 'Nearshoring investment, high Banxico rates attracting carry-trade capital, and record remittances have all supported the currency.'],
      ['Is Mexico cheap for US travelers?', 'Still very affordable — even a strong peso keeps Mexico well below US prices for food, hotels and activities, though less of a bargain than in prior years.']
    ]
  }
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

for (const p of PAIRS) {
  const url = `https://winarty.com/calculators/fiat-currency-converter/${p.slug}/`;
  const title = `Free ${p.from} to ${p.to} Currency Converter - Live Rate | Winarty`;
  const desc = `Convert ${p.from} to ${p.to} instantly with live exchange rates. See a static rate table plus the real-time converter. Free, private, no sign-up.`;
  const h1 = `${p.from} to ${p.to} Converter`;
  const subtitle = `Convert ${NAMES[p.from]} (${p.from}) to ${NAMES[p.to]} (${p.to}) — live mid-market rates updated daily.`;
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
    "name": "Winarty ${p.from} to ${p.to} Currency Converter",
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
      { "@type": "ListItem", "position": 3, "name": "Fiat Currency Converter", "item": "https://winarty.com/calculators/fiat-currency-converter/" },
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
        <a href="../index.html">Fiat Currency Converter</a>
        <span class="sep">/</span>
        <span class="current">${p.from} to ${p.to}</span>
      </nav>

      <h1 class="page-title">${h1}</h1>
      <p class="page-subtitle">${esc(subtitle)}</p>

      <!-- ===== Converter ===== -->
      <section class="card tool-card" aria-label="${h1}">

        <div class="tz-grid">
          <div>
            <label class="result-label" for="amount-input">Amount</label>
            <input id="amount-input" class="text-input fx-amount" type="number" min="0" step="any" value="100" aria-label="Amount to convert" />
          </div>
          <div>
            <label class="result-label" for="from-cur">From Currency</label>
            <select id="from-cur" class="text-input" aria-label="From currency"></select>
          </div>
          <div>
            <label class="result-label" for="to-cur">To Currency</label>
            <select id="to-cur" class="text-input" aria-label="To currency"></select>
          </div>
        </div>

        <div class="tool-actions" style="margin-top:16px;">
          <button id="convert-btn" class="btn btn-primary" type="button">Convert</button>
          <button id="swap-btn" class="btn btn-secondary" type="button">⇄ Swap Currencies</button>
        </div>

        <div id="fx-result" class="tz-result" hidden>
          <div class="tz-result-main">
            <span id="res-amount"></span>
            <span class="tz-result-arrow">=</span>
            <span id="res-to"></span>
          </div>
          <div class="tz-result-sub" id="res-sub"></div>
        </div>

        <div id="manual-rate-row" class="manual-rate-row" hidden>
          <label for="manual-rate">Live rates unavailable — enter the exchange rate manually (1 <span id="manual-from"></span> = ? <span id="manual-to"></span>):</label>
          <input id="manual-rate" class="text-input" type="number" min="0" step="any" placeholder="e.g. 0.92" aria-label="Manual exchange rate" />
        </div>

        <p class="fx-rate-note" id="rate-note"></p>
        <p class="tool-status" id="status" role="status"></p>
      </section>

      <!-- ===== Static rate table ===== -->
      <section class="card market-card" aria-label="${p.from} to ${p.to} rate table">
        <h2>${p.from} to ${p.to} exchange rate table</h2>
${table}
      </section>

      <!-- ===== SEO content ===== -->
      <section class="card market-card" aria-label="About ${p.from} to ${p.to} exchange rate">
        <h2>Understanding the ${p.from}/${p.to} exchange rate</h2>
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
      <li><a href="../index.html">Fiat Currency Converter</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
      <li><a href="../../time-zone-converter/index.html">Time Zone Converter</a></li>
      <li><a href="../../discount-calculator/index.html">Discount Calculator</a></li>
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

  <script>window.FX_FROM = '${p.from}'; window.FX_TO = '${p.to}';</script>
  <script src="../script.js"></script>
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
