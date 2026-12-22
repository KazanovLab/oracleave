/* Masthead and the grouped navigation. */
const { loadPage, tick, Checks, main } = require('./lib');

async function run() {
  const c = new Checks('nav');
  console.log('02 nav — masthead, dropdowns, footer');

  const p = await loadPage('predict-sequence.html');
  const w = p.window, d = p.document;

  const top = d.querySelectorAll('.nav-inner > a, .nav-inner > .nav-group').length;
  c.ok('six top-level items, so the menu fits one line', top === 6, top);
  c.ok('two dropdown groups', d.querySelectorAll('.nav-group').length === 2);

  const labels = [...d.querySelectorAll('.nav-inner > a, .nav-top')]
    .map((e) => e.textContent.trim()).join(' | ');
  c.ok('group labels', labels.includes('Cleavage sites') && labels.includes('Predict'), labels);

  const subs = [...d.querySelectorAll('.nav-menu a')].map((e) => e.textContent.trim());
  c.ok('submenu entries', subs.includes('By sequence') && subs.includes('Against the degradome'),
       subs.join(' | '));

  c.ok('the open page is marked in its submenu',
       d.querySelector('.nav-menu a.active').textContent.trim() === 'By sequence');
  c.ok('and its parent group is marked too', d.querySelectorAll('.nav-group.active').length === 1);

  const btn = d.querySelectorAll('.nav-top')[1];
  btn.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  await tick(60);
  c.ok('click opens a menu',
       btn.closest('.nav-group').classList.contains('open') &&
       btn.getAttribute('aria-expanded') === 'true');

  d.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  await tick(60);
  c.ok('clicking elsewhere closes it', !btn.closest('.nav-group').classList.contains('open'));

  c.ok('no explanatory strapline under the title', !d.querySelector('.brand-sub'));
  c.ok('tagline starts with "Protease specificity models"',
       d.querySelector('.brand-tag').textContent.trim().startsWith('Protease specificity models,'));
  c.ok('footer credits the lab', /Developed by Kazanov Lab/.test(p.text()));
  c.ok('lab link', d.querySelector('.foot-by a').href === 'http://kazanovlab.org/',
       d.querySelector('.foot-by a').href);
  c.ok('no page errors', p.errors.length === 0, p.errors.join(' | '));
  p.close();

  const home = await loadPage('index.html');
  c.ok('home has no statistic-tile infographic',
       !home.document.querySelector('.stats, .stat'));
  home.close();

  return c;
}

module.exports = run;
if (require.main === module) main(run);
