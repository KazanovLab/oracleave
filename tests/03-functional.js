/* The interactive pages: filtering, the PWM views, and both predictors. */
const { loadPage, tick, Checks, main } = require('./lib');

async function run() {
  const c = new Checks('functional');
  console.log('03 functional — tables, PWM views, predictions');

  /* ---- protease list ---- */
  {
    const p = await loadPage('proteases.html');
    const w = p.window, d = p.document;
    const all = d.querySelectorAll('#tbl tbody tr').length;
    c.ok('list: all proteases rendered', all === 962, all);

    const setInput = (id, v) => {
      d.getElementById(id).value = v;
      d.getElementById(id).dispatchEvent(new w.Event('input', { bubbles: true }));
    };

    setInput('fpwm', '1');
    await tick(250);
    const withPWM = d.querySelectorAll('#tbl tbody tr').length;
    c.ok('list: "has PWM" filter leaves 169', withPWM === 169, withPWM);

    setInput('q', 'caspase');
    await tick(250);
    const caspases = d.querySelectorAll('#tbl tbody tr').length;
    c.ok('list: search narrows further', caspases > 0 && caspases < 169, caspases);

    d.querySelector('th[data-k="name"]').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await tick(120);
    c.ok('list: sorting keeps the same rows',
         d.querySelectorAll('#tbl tbody tr').length === caspases);
    c.ok('list: no page errors', p.errors.length === 0, p.errors.join(' | '));
    p.close();
  }

  /* ---- protease detail ---- */
  {
    const p = await loadPage('protease.html', '?code=C14.003');
    const d = p.document;
    c.ok('detail: title names the protease', d.title.includes('C14.003'), d.title);
    const cells = d.querySelectorAll('.pwm-heat td').length;
    c.ok('detail: heat map is 20 residues x 6 subsites', cells === 120, cells);
    c.ok('detail: logo drawn', d.querySelector('#logo svg') !== null);
    const letters = [...d.querySelectorAll('#logo svg text')].map((t) => t.textContent);
    c.ok('detail: caspase-3 logo contains D', letters.includes('D'),
         letters.filter((x) => x.length === 1).join(''));
    c.ok('detail: no page errors', p.errors.length === 0, p.errors.join(' | '));
    p.close();
  }

  /* The logo axis: probability by default, and the bits axis can be fitted.
     A protein logo runs to log2(20) = 4.32 bits, not the 2 bits of a DNA logo. */
  {
    const p = await loadPage('protease.html', '?code=M10.003');
    const w = p.window, d = p.document;
    const topTick = () => {
      const labels = [...d.querySelectorAll('#logo svg text')]
        .filter((t) => t.getAttribute('text-anchor') === 'end')
        .map((t) => parseFloat(t.textContent));
      return Math.max(...labels);
    };
    const pick = (value) => {
      const r = d.querySelector('input[name=lmode][value="' + value + '"]');
      r.checked = true;
      r.dispatchEvent(new w.Event('change', { bubbles: true }));
    };

    const fit = d.getElementById('lfit');

    c.ok('logo: probability is the default view',
         d.querySelector('input[name=lmode]:checked').value === 'prob');
    c.ok('logo: probability axis runs to 1', topTick() === 1, topTick());
    c.ok('logo: fitting is disabled in probability mode', fit.disabled);
    c.ok('logo: fitting is ticked by default', fit.checked);

    pick('bits');
    await tick(80);
    c.ok('logo: fitting becomes available in bits mode', !fit.disabled);
    const fitted = topTick();
    c.ok('logo: bits axis starts fitted to a weakly specific protease',
         fitted < 4, 'fitted to ' + fitted);
    c.ok('logo: hint warns the fitted axis is not comparable',
         /axis is fitted to this matrix/i.test(p.text()));

    fit.checked = false;
    fit.dispatchEvent(new w.Event('change', { bubbles: true }));
    await tick(80);
    c.ok('logo: unticking restores the full axis, which reaches 4, not 2',
         topTick() === 4, 'full ' + topTick() + ', fitted was ' + fitted);
    c.ok('logo: hint names the log2(20) ceiling', /4\.32 bits/.test(p.text()));
    c.ok('logo: no page errors', p.errors.length === 0, p.errors.join(' | '));
    p.close();
  }
  {
    const p = await loadPage('protease.html', '?code=NOPE.999');
    c.ok('detail: unknown code handled', p.text().includes('Protease not found'));
    p.close();
  }

  /* ---- predict by sequence ---- */
  {
    const p = await loadPage('predict-sequence.html', '?code=C14.003');
    const w = p.window, d = p.document;
    c.ok('sequence: protease preselected from the URL',
         d.getElementById('protease').value === 'C14.003', d.getElementById('protease').value);
    c.ok('sequence: 169 models offered',
         d.querySelectorAll('#protease option').length === 169);

    d.getElementById('example').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await tick(250);
    c.ok('sequence: example loaded', d.getElementById('seq').value.length > 700);

    d.getElementById('thr').value = '8';
    d.getElementById('run').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await tick(320);
    const rows = d.querySelectorAll('#rows tr').length;
    c.ok('sequence: results rendered', rows > 0, rows + ' site(s) scoring above 8');

    const context = d.querySelector('#rows tr td:nth-child(3)').textContent;
    c.ok('sequence: caspase-3 top site cuts after D', /D\|/.test(context), context);
    c.ok('sequence: sequence view drawn', d.querySelector('#seqview .seqbox') !== null);

    const trs = d.querySelectorAll('#rows tr');
    if (trs[1]) trs[1].dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await tick(120);
    c.ok('sequence: selecting a row highlights exactly one site',
         d.querySelectorAll('#seqview .site-cur').length === 1);
    c.ok('sequence: no page errors', p.errors.length === 0, p.errors.join(' | '));
    p.close();
  }

  /* ---- predict against the degradome ---- */
  {
    const p = await loadPage('predict-degradome.html');
    const w = p.window, d = p.document;
    d.getElementById('example').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await tick(220);
    d.getElementById('thr').value = '10';
    d.getElementById('run').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await tick(1600);

    const proteases = d.querySelectorAll('#prows tr').length;
    c.ok('degradome: proteases listed', proteases > 0, proteases + ' above score 10');
    c.ok('degradome: sites listed', d.querySelectorAll('#srows tr').length > 0);
    c.ok('degradome: sequence view drawn', d.querySelector('#seqview .seqbox') !== null);

    const top = d.querySelector('#prows tr td:nth-child(2)');
    c.ok('degradome: caspase-3 ranks first on APP',
         /caspase-3/.test(top.textContent), top.textContent.trim().slice(0, 40));

    d.getElementById('heat').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await tick(450);
    c.ok('degradome: heat map drawn', d.querySelector('#heatwrap svg') !== null,
         d.querySelectorAll('#heatwrap svg rect').length + ' cells');
    c.ok('degradome: no page errors', p.errors.length === 0, p.errors.join(' | '));
    p.close();
  }

  return c;
}

module.exports = run;
if (require.main === module) main(run);
