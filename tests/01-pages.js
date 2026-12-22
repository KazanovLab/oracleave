/* Every page loads, builds its chrome, and logs no error. */
const { pages, loadPage, Checks, main } = require('./lib');

async function run() {
  const c = new Checks('pages');
  console.log('01 pages — every page loads cleanly');

  for (const f of pages()) {
    const p = await loadPage(f, '?code=C14.003');
    const d = p.document;
    const navLinks = d.querySelectorAll('.nav a').length;
    const footers = d.querySelectorAll('.foot').length;
    const h1 = d.querySelector('main h1') || d.querySelector('h1');
    const title = h1 ? h1.textContent.trim().slice(0, 44) : '(no h1)';

    c.ok(f.padEnd(28) + ' ' + title,
         navLinks === 11 && footers === 1 && p.errors.length === 0,
         'nav=' + navLinks + ' foot=' + footers +
         (p.errors.length ? ' ' + p.errors.join(' | ') : ''));
    p.close();
  }
  return c;
}

module.exports = run;
if (require.main === module) main(run);
