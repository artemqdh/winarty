/* Winarty tool-idea miner — Google Suggest + Reddit pain points.
   Run: node _idea_miner.js */
'use strict';

const SEEDS = [
  'how to convert',
  'pdf to',
  'image to',
  'crypto calculator',
  'calculate my',
  'generator for',
];

const REDDIT_QUERIES = [
  { sub: 'SaaS', q: 'I wish there was a tool' },
  { sub: 'SaaS', q: 'I need a tool that' },
  { sub: 'Entrepreneur', q: 'I wish there was a tool' },
  { sub: 'Entrepreneur', q: 'I need a tool that' },
];

const UA = { 'User-Agent': 'winarty-idea-miner/1.0 (research; contact: site owner)' };

async function googleSuggest(seed) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(seed)}`;
  try {
    const res = await fetch(url, { headers: UA });
    const data = await res.json();
    return (data[1] || []).slice(0, 10);
  } catch (e) {
    return [`ERROR: ${e.message}`];
  }
}

async function redditSearch(sub, q) {
  const url = `https://www.reddit.com/r/${sub}/search.json?q=${encodeURIComponent(q)}&restrict_sr=1&sort=relevance&limit=10&t=year`;
  try {
    const res = await fetch(url, { headers: UA });
    if (!res.ok) return [`HTTP ${res.status}`];
    const data = await res.json();
    return (data.data?.children || []).map((c) => {
      const p = c.data;
      const self = p.selftext ? p.selftext.slice(0, 220).replace(/\s+/g, ' ') : '';
      return `[${p.score}pts] ${p.title}${self ? ' — ' + self : ''}`;
    });
  } catch (e) {
    return [`ERROR: ${e.message}`];
  }
}

/* Fallback: Hacker News Algolia — "is there a tool / I wish" pain points */
async function hnSearch(q) {
  const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q)}&tags=story&hitsPerPage=10`;
  try {
    const res = await fetch(url, { headers: UA });
    const data = await res.json();
    return (data.hits || []).map((h) =>
      `[${h.points ?? 0}pts] ${h.title} — ${String(h.url || 'news.ycombinator.com/item?id=' + h.objectID)}`
    );
  } catch (e) {
    return [`ERROR: ${e.message}`];
  }
}

(async () => {
  console.log('========== GOOGLE AUTOCOMPLETE ==========');
  for (const seed of SEEDS) {
    console.log(`\n--- "${seed}" ---`);
    const sug = await googleSuggest(seed);
    sug.forEach((s, i) => console.log(`  ${i + 1}. ${s}`));
  }

  console.log('\n\n========== REDDIT PAIN POINTS ==========');
  const seen = new Set();
  let redditOk = false;
  for (const { sub, q } of REDDIT_QUERIES) {
    console.log(`\n--- r/${sub}: "${q}" ---`);
    const posts = await redditSearch(sub, q);
    if (posts[0] && !posts[0].startsWith('HTTP') && !posts[0].startsWith('ERROR')) redditOk = true;
    posts.forEach((p) => {
      const key = p.slice(0, 80);
      if (!seen.has(key)) { seen.add(key); console.log('  • ' + p); }
    });
  }

  if (!redditOk) {
    console.log('\n(Reddit JSON blocked from this network — falling back to Hacker News Algolia)\n');
    const hnQueries = ['I wish there was a tool', 'is there a tool that', 'tool to convert', 'PDF tool', 'image converter'];
    for (const q of hnQueries) {
      console.log(`--- HN: "${q}" ---`);
      const posts = await hnSearch(q);
      posts.forEach((p) => console.log('  • ' + p));
    }
  }
})();
