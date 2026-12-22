#!/usr/bin/env node
/* Run every Oracleave test suite. Exits non-zero if anything fails. */

const suites = [
  './01-pages',
  './02-nav',
  './03-functional',
  './04-citations',
  './05-version',
  './06-scoring',
  './07-naming'
];

(async () => {
  let passed = 0, failed = 0, skipped = 0;
  const summary = [];

  for (const name of suites) {
    const c = await require(name)();
    passed += c.passed;
    failed += c.failed;
    skipped += c.skipped;
    summary.push({ title: c.title, passed: c.passed, failed: c.failed, skipped: c.skipped });
    console.log('');
  }

  console.log('─'.repeat(56));
  for (const s of summary) {
    console.log('  ' + (s.failed ? 'FAIL' : 'ok  ') + '  ' + s.title.padEnd(14) +
                s.passed + ' passed' +
                (s.failed ? ', ' + s.failed + ' failed' : '') +
                (s.skipped ? ', ' + s.skipped + ' skipped' : ''));
  }
  console.log('─'.repeat(56));
  console.log(failed
    ? '\n' + failed + ' check(s) FAILED (' + passed + ' passed)'
    : '\nall ' + passed + ' checks passed' + (skipped ? ', ' + skipped + ' skipped' : ''));

  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
