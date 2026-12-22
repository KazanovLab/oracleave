/* The two method papers are cited, and no placeholder text survives. */
const { loadPage, pages, Checks, main } = require('./lib');

const DOI = '10.1134/S0026893324020122';

async function run() {
  const c = new Checks('citations');
  console.log('04 citations — the two method papers');

  for (const f of ['about.html', 'predict-sequence.html', 'predict-degradome.html']) {
    const p = await loadPage(f);
    const links = [...p.document.querySelectorAll('a')].filter((a) => a.href.includes(DOI));
    c.ok(f + ': links the specificity-models paper', links.length > 0, links.length + ' link(s)');
    c.ok(f + ': link goes through doi.org',
         links.every((a) => a.href.startsWith('https://doi.org/')));
    p.close();
  }

  const about = await loadPage('about.html');
  const t = about.text();
  c.ok('about: authors as published',
       t.includes('Matveev, E.V.; Ponomarev, G.V.; Kazanov, M.D.'));
  c.ok('about: volume and pages', t.includes('Mol. Biol. 2024, 58, 346–352'));
  c.ok('about: both papers labelled by what they cover',
       t.includes('If you use the specificity models') &&
       t.includes('If you use the structural susceptibility method'));
  c.ok('about: structural paper still cited',
       t.includes('Int. J. Mol. Sci. 2023, 24, 10761'));
  about.close();

  const net = await loadPage('network.html');
  const f = net.text();
  c.ok('footer cites both papers',
       /Mol\. Biol\. 2024, 58, 346–352/.test(f) && /Int\. J\. Mol\. Sci\. 2023, 24, 10761/.test(f));
  net.close();

  for (const page of pages()) {
    const p = await loadPage(page);
    c.ok(page + ': no "to be added / to be submitted" placeholder',
         !/to be added on publication|to be submitted/i.test(p.text()));
    p.close();
  }

  return c;
}

module.exports = run;
if (require.main === module) main(run);
