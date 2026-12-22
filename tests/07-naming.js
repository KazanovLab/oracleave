/* The site is spelled Oracleave — oracle and cleave overlapping on "cle". */
const fs = require('fs');
const path = require('path');
const { SITE, pages, loadPage, Checks, main } = require('./lib');

async function run() {
  const c = new Checks('naming');
  console.log('07 naming — the site is spelled Oracleave');

  const home = await loadPage('index.html');
  const brand = home.document.querySelector('.brand-name');
  c.ok('masthead reads Oracleave', brand.textContent.trim() === 'Oracleave',
       brand.textContent.trim());
  c.ok('the "ave" completing cleave is highlighted',
       brand.querySelector('.o-cleave').textContent === 'ave',
       brand.querySelector('.o-cleave').textContent);
  c.ok('footer heading uses the name',
       /Oracleave/.test(home.document.querySelector('.foot h4').textContent));
  home.close();

  for (const f of pages()) {
    const p = await loadPage(f);
    // Most pages read "<page> — Oracleave"; the home page leads with the name.
    c.ok(f + ': title carries the site name', /Oracleave/.test(p.document.title),
         p.document.title);
    p.close();
  }

  /* Nothing anywhere should carry the old spelling — including things the DOM
     does not show, such as the names given to exported CSV files. The needle is
     assembled rather than written out, so this file does not match itself. */
  const OLD = 'oracl' + 'eve';
  const oldRe = new RegExp(OLD, 'i');
  const stale = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!/\.(html|js|json|py|md|svg)$/.test(entry.name)) continue;
      const text = fs.readFileSync(full, 'utf8');
      if (oldRe.test(text)) stale.push(path.relative(SITE, full));
    }
  })(SITE);
  c.ok('no file still says "' + OLD + '"', stale.length === 0, stale.join(', '));

  const csvNames = fs.readFileSync(path.join(SITE, 'predict-degradome.html'), 'utf8')
    .match(/'oracleave_[^']*'/g) || [];
  c.ok('exported file names use the new spelling', csvNames.length >= 3,
       csvNames.join(' '));

  return c;
}

module.exports = run;
if (require.main === module) main(run);
