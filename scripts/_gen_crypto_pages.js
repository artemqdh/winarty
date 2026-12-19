/* Winarty programmatic SEO generator — 40 crypto-converter landing pages.
   Run: node _gen_crypto_pages.js */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'crypto-converter');
const SITE = 'https://winarty.com';
const TODAY = '2026-12-08';

/* ---------- Coin metadata (approx USD reference prices + blurbs) ---------- */
const COINS = {
  btc:  { code: 'BTC',  name: 'Bitcoin',    usd: 97000,   ath: 126000, blurb: 'the first and largest cryptocurrency, launched in 2009 on a decentralized blockchain with a hard-capped supply of 21 million coins. It is widely used as a store of value and a settlement layer, and its price is quoted around the clock on global exchanges' },
  eth:  { code: 'ETH',  name: 'Ethereum',   usd: 3600,    ath: 4900,   blurb: 'a decentralized smart-contract platform whose native token, Ether, powers transactions and applications across thousands of decentralized apps' },
  sol:  { code: 'SOL',  name: 'Solana',     usd: 195,     ath: 294,    blurb: 'a high-performance blockchain known for fast, low-cost transactions, widely used for DeFi, NFTs, and consumer apps' },
  xrp:  { code: 'XRP',  name: 'XRP',        usd: 2.4,     ath: 3.40,   blurb: 'a digital payment token designed for fast, low-cost cross-border transfers and widely adopted by financial institutions' },
  ada:  { code: 'ADA',  name: 'Cardano',    usd: 0.95,    ath: 3.10,   blurb: 'a proof-of-stake blockchain focused on security, scalability, and sustainability, with ADA powering the network' },
  doge: { code: 'DOGE', name: 'Dogecoin',   usd: 0.33,    ath: 0.73,   blurb: 'a meme-inspired cryptocurrency launched in 2013 that maintained a loyal community and real-world payment usage' },
  bnb:  { code: 'BNB',  name: 'BNB',        usd: 660,     ath: 690,    blurb: 'the native token of the BNB Chain ecosystem, used for transaction fees, staking, and payments across Binance and partner services' },
  ltc:  { code: 'LTC',  name: 'Litecoin',   usd: 108,     ath: 410,    blurb: 'one of the earliest Bitcoin alternatives, often called the "silver to Bitcoin\'s gold", with faster block times' },
  matic:{ code: 'MATIC',name: 'MATIC',      usd: 0.55,    ath: 2.90,   blurb: 'the native token of the Polygon network, which scales Ethereum with fast, low-cost transactions' },
  dot:  { code: 'DOT',  name: 'Polkadot',   usd: 7.0,     ath: 55,     blurb: 'a multi-chain network that lets blockchains transfer data and assets securely, with DOT used for governance and staking' },
  avax: { code: 'AVAX', name: 'Avalanche',  usd: 38,      ath: 144,    blurb: 'a fast, eco-friendly smart-contract platform where AVAX secures the network and pays transaction fees' },
  link: { code: 'LINK', name: 'Chainlink',  usd: 22,      ath: 52,     blurb: 'a decentralized oracle network connecting smart contracts to real-world data, with LINK as the network\'s native token' },
  uni:  { code: 'UNI',  name: 'Uniswap',    usd: 13,      ath: 44,     blurb: 'the governance token of Uniswap, one of the most widely used decentralized exchanges in crypto' },
  atom: { code: 'ATOM', name: 'Cosmos',     usd: 8,       ath: 44,     blurb: 'the native token of the Cosmos Hub, used for staking, governance, and securing the "Internet of Blockchains"' },
  xlm:  { code: 'XLM',  name: 'Stellar',    usd: 0.42,    ath: 1.30,   blurb: 'a payments-focused blockchain where XLM facilitates fast, low-cost remittances and asset transfers' },
  trx:  { code: 'TRX',  name: 'Tron',       usd: 0.33,    ath: 0.30,   blurb: 'a blockchain platform focused on decentralized content and applications, with TRX powering transactions and staking' },
  near: { code: 'NEAR', name: 'Near',       usd: 5.2,     ath: 20.4,   blurb: 'a sharded, developer-friendly layer-1 blockchain where NEAR is used for staking and transaction fees' },
  shib: { code: 'SHIB', name: 'Shiba Inu',  usd: 0.00002, ath: 0.000086, blurb: 'an Ethereum-based meme token that gained massive community adoption and is often called the "Dogecoin killer"' },
  pepe: { code: 'PEPE', name: 'Pepe',       usd: 0.000012, ath: 0.00003, blurb: 'a deflationary meme token on Ethereum that became one of the most actively traded meme coins' },
  ton:  { code: 'TON',  name: 'Toncoin',    usd: 5.2,     ath: 8.0,    blurb: 'the native token of The Open Network, originally created by Telegram, powering fast, low-fee transactions' },
  apt:  { code: 'APT',  name: 'Aptos',      usd: 9,       ath: 19,     blurb: 'a high-performance layer-1 blockchain where APT is used for staking, governance, and transaction fees' },
};

const FIAT = {
  usd: { code: 'USD', name: 'US Dollar',        namePl: 'US Dollars',        sym: '$', perUsd: 1 },
  eur: { code: 'EUR', name: 'Euro',             namePl: 'Euros',             sym: '€', perUsd: 0.9227 },
  gbp: { code: 'GBP', name: 'British Pound',    namePl: 'British Pounds',    sym: '£', perUsd: 0.79 },
  jpy: { code: 'JPY', name: 'Japanese Yen',     namePl: 'Japanese Yen',      sym: '¥', perUsd: 149.5 },
};

const ALL = { ...COINS, ...FIAT };
const isFiat = (k) => !!FIAT[k];
const usdPrice = (k) => isFiat(k) ? 1 / FIAT[k].perUsd : COINS[k].usd;

/* rate: how many `to` units per 1 `from` unit */
function rate(from, to) {
  if (from === to) return 1;
  const usd = usdPrice(from);
  return isFiat(to) ? usd * FIAT[to].perUsd : usd / COINS[to].usd;
}

/* ---------- formatting ---------- */
const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function fmtRate(v) {
  if (!isFinite(v) || v == null) return '—';
  if (v >= 1000) return v.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (v >= 1)    return v.toLocaleString('en-US', { maximumFractionDigits: 4 });
  if (v >= 0.01) return v.toLocaleString('en-US', { maximumFractionDigits: 6 });
  return v.toExponential(4);
}
/* value in target units -> display string WITHOUT currency code */
function fmtVal(v, to) {
  if (isFiat(to)) {
    const abs = Math.abs(v);
    if (abs !== 0 && abs < 0.01) {
      return FIAT[to].sym + v.toLocaleString('en-US', { maximumFractionDigits: 8 });
    }
    return FIAT[to].sym + nf2.format(v);
  }
  return fmtRate(v);
}
/* fiat value for the conv table (code-first "USD 97,000.00" style) */
function fmtFiatTable(v) {
  const abs = Math.abs(v);
  if (abs !== 0 && abs < 0.01) {
    return v.toLocaleString('en-US', { maximumFractionDigits: 8 });
  }
  return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
/* "1 BTC ≈ $97,000 USD" style */
function pairStr(from, to) {
  const v = rate(from, to);
  return `1 ${ALL[from].code} ≈ ${fmtVal(v, to)} ${ALL[to].code}`;
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

/* ---------- the 40 pairs ---------- */
const PAIRS = [];
['btc', 'sol', 'xrp', 'ada', 'doge', 'bnb', 'ltc'].forEach((c) => PAIRS.push({ from: c, to: 'eur' }));
['btc', 'eth', 'sol', 'xrp', 'ada', 'doge', 'bnb', 'ltc'].forEach((c) => PAIRS.push({ from: c, to: 'gbp' }));
['btc', 'eth', 'sol', 'xrp', 'ada', 'doge'].forEach((c) => PAIRS.push({ from: c, to: 'jpy' }));
[['eth', 'btc'], ['sol', 'eth'], ['btc', 'sol'], ['doge', 'shib'], ['ada', 'eth'], ['bnb', 'sol']].forEach(([f, t]) => PAIRS.push({ from: f, to: t }));
['matic', 'dot', 'avax', 'link', 'uni', 'atom', 'xlm', 'trx', 'near', 'shib', 'pepe', 'ton', 'apt'].forEach((c) => PAIRS.push({ from: c, to: 'usd' }));

if (PAIRS.length !== 40) { console.error('Expected 40 pairs, got ' + PAIRS.length); process.exit(1); }

/* ---------- related links: prefer same target, then same source ---------- */
function relatedFor(pair) {
  const others = PAIRS.filter((p) => !(p.from === pair.from && p.to === pair.to));
  const sameTo = others.filter((p) => p.to === pair.to);
  const sameFrom = others.filter((p) => p.from === pair.from && p.to !== pair.to);
  const rest = others.filter((p) => p.to !== pair.to && p.from !== pair.from);
  return [...sameTo, ...sameFrom, ...rest].slice(0, 6);
}

/* ---------- page template ---------- */
function pageHtml(pair, idx, allPairs) {
  const slug = `${pair.from}-to-${pair.to}`;
  const url = `${SITE}/crypto-converter/${slug}/`;
  const F = ALL[pair.from], T = ALL[pair.to];
  const fIsCoin = !isFiat(pair.from), tIsCoin = !isFiat(pair.to);
  const fName = F.name, tName = isFiat(pair.to) ? FIAT[pair.to].namePl : ALL[pair.to].name;
  const tNameSing = isFiat(pair.to) ? FIAT[pair.to].name : ALL[pair.to].name;
  const rel = relatedFor(pair);
  const relLinks = rel.map((p) =>
    `      <li><a href="../${p.from}-to-${p.to}/index.html">${ALL[p.from].code} to ${ALL[p.to].code} Converter</a></li>`
  ).join('\n');

  const r = rate(pair.from, pair.to);
  const refPair = pairStr(pair.from, pair.to);
  const tenUsd = usdPrice(pair.from) * 10;
  const tenVal = isFiat(pair.to) ? tenUsd * FIAT[pair.to].perUsd : tenUsd / COINS[pair.to].usd;
  const tenStr = `${fmtVal(tenVal, pair.to)} ${ALL[pair.to].code}`;
  const athVal = isFiat(pair.to) ? COINS[pair.from].ath * FIAT[pair.to].perUsd : COINS[pair.from].ath / COINS[pair.to].usd;
  const athStr = `${fmtVal(athVal, pair.to)} ${ALL[pair.to].code}`;

  const title = `${F.code} to ${T.code} Converter - Live ${fName} Price in ${tName} | Winarty`;
  const desc = `Convert ${fName} (${F.code}) to ${tNameSing} (${T.code}) with our live exchange rate calculator. Get real-time ${F.code} prices and accurate conversions instantly.`;
  const h1 = `${fName} to ${tNameSing} Converter`;
  const intro = `Use our live ${F.code} to ${T.code} converter to track the real-time price of ${fName} against the ${tNameSing}. Enter any amount of ${fName} to instantly see its current value in ${tNameSing} with up-to-date market rates.`;

  /* guide table 1: 0.1..50 */
  const guideRows = [0.1, 0.5, 1, 5, 10, 50].map((a) => {
    const v = a * r;
    return `          <tr><td>${a} ${F.code}</td><td>≈ ${fmtVal(v, pair.to)} ${T.code}</td></tr>`;
  }).join('\n');
  /* conv table 2: 1..500 */
  const convRows = [1, 5, 10, 50, 100, 500].map((a) => {
    const v = a * r;
    const num = isFiat(pair.to) ? fmtFiatTable(v) : fmtRate(v);
    return `            <tr><td>${a} ${F.code}</td><td>≈ ${T.code} ${num}</td></tr>`;
  }).join('\n');

  /* related-tools second list: rotate through all pairs */
  const toolLinks = allPairs.filter((_, i) => i % Math.ceil(allPairs.length / 8) === idx % Math.ceil(allPairs.length / 8)).slice(0, 8)
    .map((p) => `      <li><a href="../${p.from}-to-${p.to}/index.html">${ALL[p.from].code} → ${ALL[p.to].code}</a></li>`).join('\n');

  const faqQ1 = `How much is 1 ${F.code} in ${T.code}?`;
  const faqA1 = `At current rates, 1 ${F.code} is approximately ${fmtVal(r, pair.to)} ${T.code}. Use the live converter on this page for the exact real-time ${F.code}/${T.code} rate.`;
  const faqQ2 = `What is the all-time high for ${F.code} in ${T.code}?`;
  const faqA2 = `${fName} has historically traded at a high of roughly ${athStr} ${T.code} equivalent. The current rate is typically well below that peak, but the market can move quickly — always check the live converter for today's price.`;

  return `<!DOCTYPE html>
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
  <link rel="icon" type="image/png" href="../../favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="../../favicon.svg" />
  <link rel="shortcut icon" href="../../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../../apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="Winarty" />
  <link rel="manifest" href="../../site.webmanifest" />
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}" />
      <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Winarty — Crypto, Metals & Fiat Currency Converter",
    "url": "https://winarty.com/crypto-converter/",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Any",
    "description": "Convert crypto, gold, silver, and fiat currencies with live rates. Simple, fast, free.",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  }
  </script>
<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "${esc(faqQ1)}",
        "acceptedAnswer": { "@type": "Answer", "text": "${esc(faqA1)}" }
      },
      {
        "@type": "Question",
        "name": "${esc(faqQ2)}",
        "acceptedAnswer": { "@type": "Answer", "text": "${esc(faqA2)}" }
      }
    ]
  }
  </script>
  <link rel="stylesheet" href="styles.css" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="../../styles.css">
  </head>
<body data-def-from="${pair.from}" data-def-to="${pair.to}">

  <!-- ===== Top ad ===== -->
  <div class="ad-top">
    <script type="text/plain" class="winarty-ad" data-ad-src="https://bauval.org/22/6e97d46b63932238c45d3b770b4f2ea1" data-ad-options="{
        'key' : '6e97d46b63932238c45d3b770b4f2ea1',
        'format' : 'iframe',
        'height' : 90,
        'width' : 728,
        'params' : {}
      }"></script>
  </div>

  <div class="page">

    <!-- ===== Header ===== -->
    <header class="site-header">
      <a class="brand" href="../../index.html">
        <span class="brand-mark">W</span>
        <span class="brand-text">
          <strong>Winarty</strong>
          <small>Currency Converter</small>
        </span>
      </a>
      <div class="header-right">
        <span class="live-badge"><span class="live-dot"></span>Live rates</span>
        <a class="back-link" href="../../index.html">&larr; Winarty</a>
      </div>
    </header>

    <main>

      <h1 class="page-title">${esc(h1)}</h1>

      <p class="intro-text">${esc(intro)}</p>

      <!-- ===== Converter ===== -->
      <section class="card converter-card" aria-label="Currency converter">

        <!-- You pay -->
        <div class="field">
          <label class="field-label" for="amount-input">You pay</label>
          <div class="field-box">
            <input id="amount-input" type="number" min="0" step="any" value="10"
                   inputmode="decimal" autocomplete="off" placeholder="0.00" />
            <select id="from-select" aria-label="Currency you pay with"></select>
          </div>
        </div>

        <!-- Swap -->
        <button id="swap-btn" class="swap-btn" type="button" aria-label="Swap currencies" title="Swap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"/></svg>
        </button>

        <!-- You get -->
        <div class="field">
          <label class="field-label" for="to-select-static">You get</label>
          <div class="field-box field-box--result">
            <div id="result-output" class="result-value">—</div>
            <select id="to-select" aria-label="Currency you receive"></select>
          </div>
        </div>

        <!-- Rate -->
        <div class="rate-line">
          <span>1 <b id="rate-from-code">${F.code}</b> = <b id="rate-value" class="rate-value">—</b> <b id="rate-to-code">${T.code}</b></span>
          <span id="rate-timestamp" class="rate-time">loading rates…</span>
        </div>

        <!-- Quick pairs -->
        <div class="quick-pairs">
          <span class="quick-label">Popular:</span>
          <button type="button" class="quick-chip" data-from="btc" data-to="usd">BTC → USD</button>
          <button type="button" class="quick-chip" data-from="eth" data-to="eur">ETH → EUR</button>
          <button type="button" class="quick-chip" data-from="xau" data-to="usd">Gold → USD</button>
          <button type="button" class="quick-chip" data-from="sol" data-to="usd">SOL → USD</button>
          <button type="button" class="quick-chip" data-from="usd" data-to="btc">USD → BTC</button>
        </div>
      </section>

      <!-- ===== Market overview ===== -->
      <section class="card market-card" aria-label="Market overview">
        <h2>Market overview</h2>
        <div id="ticker-grid" class="ticker-grid"></div>
      </section>


      <!-- ===== Static guide & conversion table (SEO fallback) ===== -->
      <section class="card market-card guide-card" aria-label="${esc(fName)} to ${esc(tNameSing)} conversion guide">
        <h2>${esc(fName)} (${F.code}) to ${esc(tNameSing)} — conversion guide</h2>
        <p>${esc(fName)} is ${esc(fIsCoin ? COINS[pair.from].blurb : '')}. Converting ${esc(fName)} to ${esc(tNameSing)} is straightforward: multiply the amount of ${esc(F.code)} you hold by the current ${F.code}/${T.code} exchange rate. For example, at a reference rate of ${esc(refPair)}, holding 10 ${F.code} would be worth about ${esc(tenStr)}. The converter above fetches live rates from major exchanges and updates automatically, so the figure you see is always current.</p>
        <p>Because cryptocurrency prices move constantly, the rate you get can differ between exchanges by a small margin. Rates also vary slightly depending on network fees, spread, and the liquidity of the trading pair. For the most accurate result, use the live converter on this page rather than static tables or cached prices.</p>

        <h3>Popular ${esc(F.code)} amounts in ${esc(T.code)}</h3>
        <table class="conv-table">
          <thead>
            <tr><th>Amount (${F.code})</th><th>Approx. value (${T.code})</th></tr>
          </thead>
          <tbody>
${guideRows}
          </tbody>
        </table>
        <p class="fine-print">Indicative values based on a reference rate of ${esc(refPair)}. Crypto prices change every second — always confirm the live rate above before trading.</p>

        <h3>How to convert ${esc(fName)} to ${esc(tNameSing)}</h3>
        <ol>
          <li>Enter the amount of ${esc(fName)} you want to convert in the "You pay" field.</li>
          <li>Select ${F.code} as the "from" currency and ${T.code} as the "to" currency.</li>
          <li>The converter instantly shows the equivalent value using the latest market rate.</li>
        </ol>
      </section>

      
      <!-- ===== Static SEO content: conversion table & rate guide ===== -->
      <section class="card market-card guide-card" aria-label="${F.code} to ${T.code} conversion table">
        <h2>${F.code} to ${T.code} Conversion Table</h2>
        <p>Quick-reference values for common ${F.code} amounts converted to ${T.code} at the current reference rate of ${esc(refPair)}.</p>
        <table class="conv-table">
          <thead>
            <tr><th>Amount (${F.code})</th><th>Approx. value (${T.code})</th></tr>
          </thead>
          <tbody>
${convRows}
          </tbody>
        </table>
        <p class="fine-print">Indicative values based on a reference rate of ${esc(refPair)}. Crypto prices change every second — always confirm the live rate above before trading.</p>

        <h2>About the ${F.code} to ${T.code} Exchange Rate</h2>
        <p>The exchange rate between ${esc(fName)} (${F.code}) and the ${esc(tNameSing)} (${T.code}) fluctuates constantly based on market demand, trading volume, liquidity, and global economic factors. Because ${esc(fName)} trades 24/7 on decentralized and centralized exchanges, its price can move several percent in a single day.</p>
        <p>Use our live converter above to get the most accurate real-time ${F.code}/${T.code} rate, and check back often — even small rate differences matter when converting larger amounts.</p>
      </section>

      <!-- ===== FAQ ===== -->
            <section class="card market-card faq-card" aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        <h3>${esc(faqQ1)}</h3>
        <p>${esc(faqA1)}</p>
        <h3>${esc(faqQ2)}</h3>
        <p>${esc(faqA2)}</p>
      </section>

      
      <!-- ===== Explore other conversions ===== -->
      <section class="card market-card" aria-label="Explore other crypto conversions">
        <h2>Explore Other Crypto Conversions</h2>
        <ul class="related-list">
${relLinks}
        </ul>
      </section>

<p class="fine-print">Rates are indicative and may differ from exchange rates. Not financial advice.</p>

    </main>
  </div>

  <!-- ===== Bottom ad ===== -->
  <div class="ad-bottom" style="display:flex;justify-content:center;min-height:250px;">
    <script type="text/plain" class="winarty-ad" data-ad-src="https://bauval.org" data-ad-options="{
        'key' : 'b76668dfa47f54dfa134580d5c51658d',
        'format' : 'iframe',
        'height' : 250,
        'width' : 300,
        'params' : {}
      }"></script>
  </div>

    <!-- ===== Related tools ===== -->
    <nav class="related-tools" aria-label="Related tools and back to home">
    <p><a href="../../index.html">&larr; Back to Winarty home</a></p>
    <h2>More free tools &amp; games</h2>
    <h3 style="font-size:0.95rem;color:#94a3b8;margin:10px 0 6px;">Other crypto converters</h3>
    <ul>
${toolLinks}
    </ul>
    <ul>
      <li><a href="../../index.html">All currency converters</a></li>
      <li><a href="../../crypto-profit-calculator/index.html">Crypto Profit Calculator</a></li>
      <li><a href="../../crypto-dca-calculator/index.html">DCA Calculator</a></li>
      <li><a href="../../crypto-mining-calculator/index.html">Mining Calculator</a></li>
      <li><a href="../../unit-converter/index.html">Unit Converter</a></li>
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
        <a href="../../games/index.html">Games</a>
        <a href="../../developer-tools/index.html">Developer Tools</a>
        <a href="../../file-tools/index.html">File &amp; PDF Tools</a>
        <a href="../../text-tools/index.html">Text Tools</a>
        <a href="../../calculators/index.html">Calculators</a>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <a href="../../privacy-policy/index.html">Privacy Policy</a>
        <a href="../../terms-of-service/index.html">Terms of Service</a>
        <a href="../../about/index.html">About</a>
        <a href="../../contact/index.html">Contact</a>
        <a href="#" class="cookie-settings" onclick="if(window.__unicapi){window.__unicapi('openunic');}return false;">Cookie Settings</a>
      </div>
    </div>
    <p class="footer-copy">&copy; 2026 Winarty — free browser tools &middot; your data never leaves your device</p>
  </footer>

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
}

/* ---------- generate ---------- */
let written = 0;
PAIRS.forEach((pair, i) => {
  const slug = `${pair.from}-to-${pair.to}`;
  const dir = path.join(OUT_DIR, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), pageHtml(pair, i, PAIRS), 'utf8');
  written++;
});
console.log(`Generated ${written} crypto pages`);

/* ---------- inject default pair into the 9 untouched original pages ---------- */
const EXISTING = ['ada-to-usd', 'bnb-to-usd', 'btc-to-usd', 'doge-to-usd', 'eth-to-eur', 'eth-to-usd', 'ltc-to-usd', 'sol-to-usd', 'xrp-to-usd'];
let patched = 0;
EXISTING.forEach((slug) => {
  const [f, t] = slug.split('-to-');
  const fp = path.join(OUT_DIR, slug, 'index.html');
  if (!fs.existsSync(fp)) return;
  let html = fs.readFileSync(fp, 'utf8');
  if (html.includes('data-def-from')) return;
  html = html.replace('<body>', `<body data-def-from="${f}" data-def-to="${t}">`);
  fs.writeFileSync(fp, html, 'utf8');
  patched++;
});
console.log(`Patched ${patched} existing pages with default pairs`);

/* ---------- rewrite popular-links grid on crypto-converter/index.html ---------- */
const allSlugs = fs.readdirSync(OUT_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .filter((s) => s.includes('-to-'))
  .sort();
const idxPath = path.join(OUT_DIR, 'index.html');
let idx = fs.readFileSync(idxPath, 'utf8');
const links = allSlugs.map((s) => {
  const [f, t] = s.split('-to-');
  const fc = (COINS[f] || FIAT[f]).code, tc = (COINS[t] || FIAT[t]).code;
  return `          <a href="${s}/index.html" class="popular-link">${fc} to ${tc}</a>`;
}).join('\n');
idx = idx.replace(
  /<div class="popular-links">[\s\S]*?<\/div>/,
  `<div class="popular-links">\n${links}\n        </div>`
);
idx = idx.replace('Popular Crypto Conversions', 'All Crypto Converters');
fs.writeFileSync(idxPath, idx, 'utf8');
console.log(`Index grid now links ${allSlugs.length} converter pages`);

/* ---------- sitemap ---------- */
const sitemapPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(sitemapPath, 'utf8');
const existing = new Set([...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const newEntries = allSlugs
  .map((s) => `  <url>\n    <loc>${SITE}/crypto-converter/${s}/</loc>\n    <lastmod>${TODAY}</lastmod>\n  </url>`)
  .filter((e) => !existing.has(e.match(/<loc>([^<]+)<\/loc>/)[1]));
if (newEntries.length) {
  sm = sm.replace('</urlset>', newEntries.join('\n') + '\n</urlset>');
  fs.writeFileSync(sitemapPath, sm, 'utf8');
}
console.log(`Sitemap: added ${newEntries.length} URLs`);
