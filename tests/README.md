# Tests

The site is static, so the tests load each page into [jsdom](https://github.com/jsdom/jsdom)
with its scripts running and then drive it the way a visitor would: typing in filters, clicking
rows, pressing Run. Nothing is mocked; the pages under test are the ones that ship.

## Running them

```
cd tests
npm install        # once — pulls in jsdom
npm test           # or: node run.js
```

`run.js` prints every check, then a per-suite summary, and exits non-zero if anything failed, so
it works in a pre-commit hook or CI. A single suite can be run on its own:

```
node tests/03-functional.js
```

## The suites

| File | What it covers |
|---|---|
| `01-pages.js` | Every page loads, builds its masthead, navigation and footer, and logs no error. |
| `02-nav.js` | Six top-level menu items, the two dropdowns, active-page marking, open and close by click, the tagline, the lab credit. |
| `03-functional.js` | Protease list filtering and sorting; the PWM heat map and logo; both predictors end to end, including the degradome heat map. |
| `04-citations.js` | Both method papers are cited, the DOI links resolve through doi.org, and no "to be added on publication" placeholder survives. |
| `05-version.js` | The site says 0.1 everywhere and never 1. |
| `06-scoring.js` | The scoring engine against the reference Python implementation. |
| `07-naming.js` | The site is spelled Oracleave everywhere, including exported file names. |

`lib.js` holds the shared helpers: `loadPage`, `tick`, and the `Checks` recorder.

## What 06-scoring actually checks

It loads `data/pwms.js` and `assets/js/pwm.js` the way a browser would, scores the upstream
example protein P05067 with all 169 matrices, and compares every value with
`ProteaseSpecificityModels-main/example/P05067_result.csv` — 129,961 scores, expected to agree
exactly. It also spot-checks the biology independently of that file: caspase-3's best site on APP
must come out at position 739, `VVEVD|AAVTP`, the known caspase cleavage site.

The suite looks for the upstream repository beside the site folder, at
`../ProteaseSpecificityModels-main`. If it is not there the comparison is reported as skipped
rather than failed, and the rest still runs.

## Adding a check

Suites are plain async functions that take no arguments, build a `Checks`, call `c.ok(name,
condition, detail)` and return it. Register a new file in the `suites` list in `run.js`. Keep the
name a statement of what should be true, so a failure reads as a sentence.

## A note on paths

Everything resolves from `__dirname`, so the site folder can be renamed or moved without
touching the tests. `node_modules` here is about 16 MB; it is development-only and never part of
what gets published.
