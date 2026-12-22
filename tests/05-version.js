/* The site calls itself 0.1 everywhere, and never 1. */
const { loadPage, pages, Checks, main } = require('./lib');

async function run() {
  const c = new Checks('version');
  console.log('05 version — the site is 0.1, not 1');

  for (const f of pages()) {
    const p = await loadPage(f);
    const t = p.text();
    c.ok(f + ': no stale "Version 1"', !/Version\s*1(\.0)?\b/.test(t),
         (t.match(/Version\s*\S+/g) || ['none']).join(' | '));
    p.close();
  }

  const home = await loadPage('index.html');
  const t = home.text();
  c.ok('home states 0.1 twice, plus once in the footer',
       (t.match(/Version\s*0\.1/g) || []).length === 3);
  c.ok('footer explains when the number reaches 1.0',
       /Version 0\.1 — under active development; the numbering reaches 1\.0/.test(t));
  home.close();

  return c;
}

module.exports = run;
if (require.main === module) main(run);
