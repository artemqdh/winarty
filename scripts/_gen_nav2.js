/* Adds the Categories dropdown to the 5 top-nav pages (index, about, contact,
   privacy-policy, terms-of-service) inside their existing .nav-links menu. */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const HUBS = [
  ['developer-tools', 'Developer Tools'],
  ['file-tools', 'File & PDF Tools'],
  ['crypto-tools', 'Crypto Tools'],
  ['text-tools', 'Text & Writing Tools'],
  ['calculators', 'Calculators'],
  ['design-tools', 'Design Tools'],
  ['productivity', 'Productivity'],
  ['games', 'Games']
];

const PAGES = ['index.html', 'about/index.html', 'contact/index.html',
  'privacy-policy/index.html', 'terms-of-service/index.html'];

for (const rel of PAGES) {
  const file = path.join(ROOT, rel);
  let html = fs.readFileSync(file, 'utf8');
  const dir = path.dirname(rel) === '.' ? '' : path.dirname(rel);
  const depth = dir ? dir.split('/').length : 0;
  const prefix = depth === 0 ? './' : '../'.repeat(depth);

  const ulRe = /(<ul class="nav-links" id="primary-menu">)([\s\S]*?)(<\/ul>)/;
  const m = html.match(ulRe);
  if (!m) { console.log('NO MATCH', rel); continue; }

  /* keep any nav-cta li */
  const cta = (m[2].match(/<li><a class="nav-cta"[\s\S]*?<\/a><\/li>/) || [''])[0];

  const menuLinks = HUBS.map(([slug, label]) =>
    `                <a href="${prefix}${slug}/index.html">${label}</a>`
  ).join('\n');

  const newUl = m[1] + `
                <li class="gh-drop">
                    <button type="button" class="gh-dropbtn" aria-haspopup="true" aria-expanded="false">Categories <span class="gh-caret">▾</span></button>
                    <div class="gh-menu">
${menuLinks}
                    </div>
                </li>
${cta ? '                ' + cta + '\n' : ''}            ` + m[3];

  html = html.replace(ulRe, newUl);

  /* add dropdown toggle script right after the closing </nav> of top-nav */
  const script = `
        <script>
        document.querySelectorAll('#primary-menu .gh-drop').forEach(function(d){
            var btn=d.querySelector('.gh-dropbtn');
            btn.addEventListener('click',function(e){
                e.stopPropagation();
                var o=d.classList.toggle('is-open');
                btn.setAttribute('aria-expanded',String(o));
            });
        });
        document.addEventListener('click',function(e){
            document.querySelectorAll('#primary-menu .gh-drop.is-open').forEach(function(d){
                if(!d.contains(e.target)) d.classList.remove('is-open');
            });
        });
        </script>`;
  if (!html.includes("#primary-menu .gh-drop")) {
    html = html.replace('</nav>', '</nav>' + script, 1);
  }

  fs.writeFileSync(file, html);
  console.log('patched', rel);
}
