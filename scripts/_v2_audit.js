/* v2 rollout automated checks (Playwright):
   For each URL: light+dark, 360px and 1280px —
   a) contrast <4.5:1 (3:1 for >=24px) among visible text elements
   b) horizontal overflow at 360px
   c) console errors + unexpected external requests
   d) CLS-ish layout shift (PerformanceObserver layout-shift, best effort)
   Usage: node scripts/_v2_audit.js <urllist.txt> [--json out.json]
   urllist: one path per line, e.g. /calculators/loan-calculator/ or full URL.
*/
const { chromium } = require('playwright-core');
const fs = require('fs');

const EXE = process.env.PW_CHROMIUM || require('os').homedir() + '/AppData/Local/ms-playwright/chromium-1148/chrome-win/chrome.exe';
const BASE = 'http://localhost:8765';
const listFile = process.argv[2];
const jsonOut = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
if (!listFile) { console.error('usage: node scripts/_v2_audit.js <urllist.txt> [--json out]'); process.exit(1); }
const urls = fs.readFileSync(listFile, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);

const CHECK_JS = `(() => {
  function lum(c){const m=c&&c.match(/[\\d.]+/g);if(!m||m.length<3)return null;const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(+m[0])+0.7152*f(+m[1])+0.0722*f(+m[2])}
  function parse(c){const m=c&&c.match(/[\\d.]+/g);return m?{r:+m[0],g:+m[1],b:+m[2],a:m.length>3?+m[3]:1}:null}
  function blend(fg,bg){const a=fg.a+bg.a*(1-fg.a);if(a===0)return{r:0,g:0,b:0,a:0};return{r:(fg.r*fg.a+bg.r*bg.a*(1-fg.a))/a,g:(fg.g*fg.a+bg.g*bg.a*(1-fg.a))/a,b:(fg.b*fg.a+bg.b*bg.a*(1-fg.a))/a,a}}
  function bgOf(el){let n=el;const stack=[];while(n&&n.nodeType===1){const p=parse(getComputedStyle(n).backgroundColor);if(p&&p.a>0)stack.push(p);n=n.parentElement}let c={r:255,g:255,b:255,a:1};for(let i=stack.length-1;i>=0;i--)c=blend(stack[i],c);return 'rgb('+Math.round(c.r)+', '+Math.round(c.g)+', '+Math.round(c.b)+')'}
  const out=[];const seen=new Set();
  const els=document.querySelectorAll('body *');
  for(const el of els){
    if(el.closest('script,style,noscript,svg title'))continue;
    const cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)continue;
    const hasText=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    if(!hasText)continue;
    const txt=el.textContent.trim();if(txt.length<2)continue;
    const rect=el.getBoundingClientRect();if(rect.width<2||rect.height<2)continue;
    const L1=lum(cs.color),L2=lum(bgOf(el));if(L1==null||L2==null)continue;
    const fs=parseFloat(cs.fontSize);
    const need=fs>=24?3:4.5;
    const ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
    if(ratio<need){
      const key=el.tagName+'.'+String(el.className&&el.className.baseVal!==undefined?'':el.className).slice(0,30)+'|'+cs.color+'|'+bgOf(el);
      if(seen.has(key))continue;seen.add(key);
      out.push({sel:el.tagName.toLowerCase()+'.'+String(el.className||'').split(' ').slice(0,2).join('.'),text:txt.slice(0,50),color:cs.color,bg:bgOf(el),ratio:+ratio.toFixed(2),size:fs});
      if(out.length>=25)break;
    }
  }
  return {fails:out,scrollW:document.documentElement.scrollWidth,innerW:window.innerWidth,
    cls:window.__cls||0,theme:document.documentElement.getAttribute('data-theme')};
})()`;

(async () => {
  const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
  const results = {};
  for (const u of urls) {
    const url = u.startsWith('http') ? u : BASE + u;
    const rec = { url };
    for (const theme of ['light', 'dark']) {
      for (const w of [360, 1280]) {
        const page = await browser.newPage({ viewport: { width: w, height: 800 } });
        const errors = [], externals = new Set(), reqs = new Set();
        page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
        page.on('pageerror', e => errors.push('PAGEERROR ' + String(e).slice(0, 160)));
        page.on('request', r => { const h = new URL(r.url()).hostname; if (!/localhost|127\.0\.0\.1/.test(h)) externals.add(h); });
        await page.addInitScript(t => { localStorage.setItem('winarty-theme', t); window.__cls = 0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {} }, theme);
        try {
          await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 });
          await page.waitForTimeout(400);
          const r = await page.evaluate(CHECK_JS);
          rec[theme + '@' + w] = r;
        } catch (e) { rec[theme + '@' + w] = { error: String(e).slice(0, 200) }; }
        rec[theme + '@' + w].consoleErrors = errors.slice(0, 5);
        rec[theme + '@' + w].externalHosts = [...externals];
        await page.close();
      }
    }
    results[u] = rec;
    const l36 = rec['light@360'] || {}, d36 = rec['dark@360'] || {};
    console.log(u, '| light360 fails=' + (l36.fails ? l36.fails.length : 'ERR'), 'hscroll=' + (l36.scrollW > l36.innerW), '| dark360 fails=' + (d36.fails ? d36.fails.length : 'ERR'), '| errs=' + JSON.stringify((l36.consoleErrors || []).length + (d36.consoleErrors || []).length));
  }
  await browser.close();
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(results, null, 1));
})();
