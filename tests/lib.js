/* Shared helpers for the Oracleave test suites.
 *
 * The site is static and runs from file://, so the tests load each page into
 * jsdom with scripts enabled and then drive it the way a visitor would.
 */

const fs = require('fs');
const path = require('path');

let JSDOM, VirtualConsole;
try {
  ({ JSDOM, VirtualConsole } = require('jsdom'));
} catch (e) {
  console.error('jsdom is not installed. Run:  cd ' + path.join(__dirname) + ' && npm install');
  process.exit(2);
}

/** The site root: the directory above tests/. */
const SITE = path.resolve(__dirname, '..');

/** The upstream reference repository, if it sits beside the site folder. */
const UPSTREAM = path.resolve(SITE, '..', 'ProteaseSpecificityModels-main');

/** Every HTML page of the site, in alphabetical order. */
function pages() {
  return fs.readdirSync(SITE).filter((f) => f.endsWith('.html')).sort();
}

/**
 * Load one page into jsdom and wait for its scripts to settle.
 * Returns the window, the document, and anything the page logged as an error.
 */
function loadPage(file, query, settleMs) {
  const errors = [];
  const vc = new VirtualConsole()
    .on('jsdomError', (e) => errors.push('jsdomError: ' + e.message))
    .on('error', (e) => errors.push('error: ' + e));

  const dom = new JSDOM(fs.readFileSync(path.join(SITE, file), 'utf8'), {
    url: 'file://' + path.join(SITE, file) + (query || ''),
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    virtualConsole: vc
  });

  return new Promise((resolve) => {
    dom.window.addEventListener('load', () => {
      setTimeout(() => {
        resolve({
          dom: dom,
          window: dom.window,
          document: dom.window.document,
          errors: errors,
          text: function () {
            return dom.window.document.body.textContent.replace(/\s+/g, ' ');
          },
          close: function () { dom.window.close(); }
        });
      }, settleMs === undefined ? 180 : settleMs);
    });
  });
}

/** Give the page time to react to an event. */
function tick(ms) {
  return new Promise((r) => setTimeout(r, ms === undefined ? 150 : ms));
}

/** A recorder for one suite's checks. */
function Checks(title) {
  this.title = title;
  this.passed = 0;
  this.failed = 0;
  this.skipped = 0;
}

Checks.prototype.ok = function (name, condition, detail) {
  const line = detail === undefined ? name : name + '  [' + detail + ']';
  if (condition) {
    this.passed++;
    console.log('  ok    ' + line);
  } else {
    this.failed++;
    console.log('  FAIL  ' + line);
  }
  return !!condition;
};

Checks.prototype.skip = function (name, why) {
  this.skipped++;
  console.log('  skip  ' + name + (why ? '  (' + why + ')' : ''));
};

/** Run a suite on its own: `node tests/03-functional.js`. */
function main(run) {
  run()
    .then((c) => {
      console.log('\n' + c.passed + ' passed, ' + c.failed + ' failed' +
                  (c.skipped ? ', ' + c.skipped + ' skipped' : ''));
      process.exit(c.failed ? 1 : 0);
    })
    .catch((e) => { console.error(e); process.exit(2); });
}

module.exports = { SITE, UPSTREAM, pages, loadPage, tick, Checks, main };
