/* Tool idea miner: HN Algolia + StackExchange + Google Suggest -> _mine_results.json */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'data', '_mine_results.json');
const results = { hn: [], se: [], suggest: {} };

async function getJSON(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'winarty-research/1.0' } });
  if (!r.ok) throw new Error(r.status + ' ' + url);
  return r.json();
}

/* ---------- 1. Hacker News Algolia ---------- */
const HN_QUERIES = [
  '"I wish there was a tool"',
  '"is there a website that"',
  '"is there a tool that"',
  '"how do I automate"',
  '"frustrating to"',
  '"I have to manually"',
  '"spreadsheets are painful"',
  '"there has to be a better way"',
];
const TWO_YEARS_AGO = Math.floor(Date.now() / 1000) - 2 * 365 * 24 * 3600;

async function mineHN() {
  for (const q of HN_QUERIES) {
    for (const tag of ['comment', 'story']) {
      try {
        const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q)}&tags=${tag}&numericFilters=created_at_i>${TWO_YEARS_AGO}&hitsPerPage=15`;
        const data = await getJSON(url);
        for (const h of data.hits || []) {
          const text = (h.comment_text || h.title || h.story_text || '').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
          if (text.length < 40) continue;
          results.hn.push({
            query: q, type: tag,
            date: h.created_at,
            points: h.points || 0,
            title: h.title || '',
            url: h.url || `https://news.ycombinable.com/item?id=${h.objectID}`,
            text: text.slice(0, 400),
          });
        }
      } catch (e) { console.log('HN fail', q, tag, e.message); }
    }
    await new Promise(r => setTimeout(r, 300));
  }
  console.log('HN hits:', results.hn.length);
}

/* ---------- 2. StackExchange ---------- */
const SE_QUERIES = [
  { site: 'stackoverflow', q: 'pdf', tags: 'pdf' },
  { site: 'stackoverflow', q: 'image convert batch', tags: 'image-processing' },
  { site: 'superuser', q: 'convert file format', tags: 'file-conversion' },
  { site: 'webapps', q: 'spreadsheet formula', tags: 'google-sheets|excel' },
  { site: 'quant', q: 'crypto portfolio', tags: 'cryptocurrency' },
];

async function mineSE() {
  for (const { site, q, tags } of SE_QUERIES) {
    try {
      const url = `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=votes&site=${site}&q=${encodeURIComponent(q)}&tagged=${tags}&pagesize=20&filter=withbody`;
      const data = await getJSON(url);
      for (const item of data.items || []) {
        results.se.push({
          site, q,
          title: item.title,
          views: item.view_count,
          answers: item.answer_count,
          accepted: !!item.accepted_answer_id,
          score: item.score,
          tags: (item.tags || []).join(','),
          url: item.link,
          body: (item.body || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300),
        });
      }
      await new Promise(r => setTimeout(r, 400)); // SE rate limit
    } catch (e) { console.log('SE fail', site, q, e.message); }
  }
  console.log('SE questions:', results.se.length);
}

/* ---------- 3. Google Suggest ---------- */
const PREFIXES = [
  'how to convert', 'how to calculate', 'free online',
  'convert pdf to', 'compress pdf', 'image converter',
  'crypto calculator', 'percentage calculator',
  'merge pdf', 'ocr online', 'json formatter',
  'base64', 'word counter', 'unit converter',
  'qr code', 'password generator',
];

async function mineSuggest() {
  for (const p of PREFIXES) {
    try {
      const url = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(p)}`;
      const data = await getJSON(url);
      results.suggest[p] = (data[1] || []).slice(0, 10);
      await new Promise(r => setTimeout(r, 150));
    } catch (e) { console.log('Suggest fail', p, e.message); }
  }
  console.log('Suggest prefixes done');
}

(async () => {
  await mineHN();
  await mineSE();
  await mineSuggest();
  fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
  console.log('Written to', OUT);
})();
