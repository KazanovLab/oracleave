/* The browser scoring engine against the reference Python implementation.
 *
 * Compares every PWM score the site computes for the upstream example protein
 * (P05067) with the values in the reference output CSV: 169 matrices, one score
 * per peptide bond. They are expected to agree exactly.
 */
const fs = require('fs');
const path = require('path');
const { SITE, UPSTREAM, Checks, main } = require('./lib');

function loadEngine() {
  // The site's scripts attach themselves to window; give them one.
  global.window = global;
  eval(fs.readFileSync(path.join(SITE, 'data', 'pwms.js'), 'utf8'));
  eval(fs.readFileSync(path.join(SITE, 'assets', 'js', 'pwm.js'), 'utf8'));
  return global.PWM;
}

async function run() {
  const c = new Checks('scoring');
  console.log('06 scoring — against the reference implementation');

  const fasta = path.join(UPSTREAM, 'example', 'P05067.fasta');
  const expected = path.join(UPSTREAM, 'example', 'P05067_result.csv');

  if (!fs.existsSync(fasta) || !fs.existsSync(expected)) {
    c.skip('comparison with the reference output',
           'ProteaseSpecificityModels-main not found beside the site folder');
    return c;
  }

  const PWM = loadEngine();
  const seq = PWM.parseFasta(fs.readFileSync(fasta, 'utf8'))[0].seq;
  c.ok('example protein read', seq.length === 770, seq.length + ' residues');

  const lines = fs.readFileSync(expected, 'utf8').trim().split('\n');
  let matrices = 0, compared = 0, maxDiff = 0;
  const problems = [];

  for (let i = 1; i < lines.length; i++) {
    const field = lines[i].split(',');
    const code = field[0];
    if (!PWM.has(code)) { problems.push('no matrix for ' + code); continue; }

    const mine = PWM.score(seq, code);
    matrices++;

    for (let j = 2; j < field.length; j++) {
      const ref = field[j].trim();
      const got = mine[j - 2];
      if (ref === '' || ref.toLowerCase() === 'nan') {
        // the C-terminal residue has no following bond
        if (!isNaN(got)) problems.push(code + ' column ' + j + ': expected no score, got ' + got);
        continue;
      }
      const diff = Math.abs(parseFloat(ref) - got);
      if (isNaN(diff)) { problems.push(code + ' column ' + j + ': ref=' + ref + ' got=' + got); continue; }
      if (diff > maxDiff) maxDiff = diff;
      compared++;
    }
  }

  c.ok('all 169 matrices compared', matrices === 169, matrices);
  c.ok('every score compared', compared === 129961, compared + ' values');
  c.ok('scores agree exactly', maxDiff === 0, 'max |difference| = ' + maxDiff);
  c.ok('no mismatched cells', problems.length === 0, problems.slice(0, 5).join(' | '));

  // A biological spot check, independent of the reference file.
  const scores = PWM.score(seq, 'C14.003');
  let best = -Infinity, bestPos = 0;
  for (let i = 0; i < scores.length; i++) {
    if (scores[i] > best) { best = scores[i]; bestPos = i + 1; }
  }
  c.ok('caspase-3 best site on APP is the known D739',
       bestPos === 739, 'position ' + bestPos + ', context ' + PWM.context(seq, bestPos, 5).text);

  return c;
}

module.exports = run;
if (require.main === module) main(run);
