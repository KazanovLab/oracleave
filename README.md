# Oracleave — Version 0.1

A static website for researchers working on proteases and proteolytic processing of the human
proteome. The name joins *oracle* (prediction) with *cleave* (proteolytic scission).

The version number stays below 1.0 while parts of the planned site are still placeholders; it
becomes 1.0 once every page in the plan works.

## Running it

Open `index.html` in a browser. There is no build step and no server: all data is shipped as
JavaScript files and every prediction is computed in the browser, so the site works from
`file://`, from a USB stick, or from any static host (GitHub Pages, S3, nginx).

## What is implemented

| Page | File | Status |
|---|---|---|
| Home | `index.html` | working |
| List of human proteases | `proteases.html` | working (962 entries, filter + sort + CSV) |
| Protease details | `protease.html?code=S01.151` | working (PWM heat map + sequence logo) |
| Predict by sequence | `predict-sequence.html` | working |
| Predict against the degradome | `predict-degradome.html` | working (169 models, heat map export) |
| About / status | `about.html` | working |
| Cleavage sites by protease | `cleavages-by-protease.html` | in development |
| Cleavage sites by protein | `cleavages-by-protein.html` | in development |
| Proteolytic network | `network.html` | in development |
| Predict by sequence + structure | `predict-seq-structure.html` | in development |
| Predict by structure | `predict-structure.html` | in development |
| Download | `download.html` | in development |

Each placeholder page lists exactly what it is waiting on.

## Data still needed

* Protease subcellular localization (protease → compartment table).
* Protease tissue expression (protease → tissue table with values).
* Human proteome sequences, plus a structure (PDB or AlphaFold) per protein.
* Cleavage-site predictions across the whole proteome for all 169 models.
* A calling threshold per protease, turning a score into a called site.
* Experimentally verified cleavage sites, to mark predictions as confirmed.

The structural-susceptibility pages additionally need a compute back end: the published method
requires DSSP, Clustal Omega and UCSF Chimera, which cannot run in a browser.

## Tests

```
cd tests && npm install && npm test
```

111 checks: every page loads without a JavaScript error, the navigation and footer are correct,
the protease list filters and sorts, both predictors run end to end, the citations, the spelling of the name and the version
strings are right, and the scoring engine is compared value by value with the reference Python
implementation. See `tests/README.md`.

## Bumping the version

The version string appears in four places: the heading of this file, `index.html` (the opening
paragraph and the scope note), `about.html` (&ldquo;What runs today&rdquo;) and the footer in
`assets/js/site.js`. Grep for the current number.

## Layout

```
index.html, *.html        pages
assets/css/style.css      all styling
assets/js/site.js         masthead, grouped navigation, footer, header artwork (SVG), helpers
assets/js/pwm.js          PWM scoring engine, heat map, sequence logo
assets/js/example.js      the demo sequence (P05067), copied from the upstream example
assets/img/favicon.svg    favicon
data/proteases.js         962 MEROPS human peptidases (window.PROTEASES)
data/pwms.js              169 position weight matrices (window.PWMDATA)
tools/                    data and artwork generators (Python, no dependencies)
tests/                    jsdom test suites (development only, not published)
```

Data is served as `.js` rather than `.json` deliberately: browsers block `fetch()` of local
files over `file://`, so a `<script>` tag is what lets the site run without a server.

## Regenerating the data

`data/proteases.js` and `data/pwms.js` are generated from `ProteaseSpecificityModels-main/`
by `tools/build_data.py`:

```
python3 tools/build_data.py
```

It reads `annotations/HomoSapiens_MEROPS_proteases.tsv` and `PWMs/*_PWM.txt` from the upstream
repository and writes both files.

## Regenerating the header artwork

The masthead illustration is an SVG built by `tools/gen_header_art.py`: a crystal ball acting as
a magnifier on a polypeptide chain, which arrives from the left as an alpha helix, is shown
magnified at the bond where it is cleaved, and leaves to the right folding into a beta sheet.
The helix is sampled from a real helical curve — front and back runs of the coil are separated
by the sign of cos(t) and drawn in different weights — rather than drawn by eye.

```
python3 tools/gen_header_art.py
```

It writes the SVG and a ready-to-paste JavaScript array; paste the array over the `var ART = [`
block in `assets/js/site.js`.

## Scoring, and how it was verified

For a cleavage after residue *p* the PWM score is the sum of six matrix values, for the residues
at P3 P2 P1 | P1' P2' P3'. Subsites beyond a terminus contribute nothing; the C-terminal residue
has no following bond and so no score.

The browser implementation was checked against the reference `get_PWM_score.py` on the upstream
example protein P05067: all 129,961 scores across all 169 matrices agree exactly.

As a biological sanity check, scoring P05067 against the whole degradome ranks caspase-3 first,
with its best site at position 739, `VVEVD|AAVTP` — the known caspase cleavage site in APP.

## Credits

Developed by [Kazanov Lab](http://kazanovlab.org).

* Protease catalogue and specificity data: [MEROPS](https://www.ebi.ac.uk/merops/).
* Specificity models: [KazanovLab/ProteaseSpecificityModels](https://github.com/KazanovLab/ProteaseSpecificityModels) —
  Matveev E.V., Ponomarev G.V., Kazanov M.D., *A Bioinformatics Method for Identification of Human
  Proteases Active against Viral Envelope Glycoproteins: A Case Study on the SARS-CoV-2 Spike
  Protein*, Mol. Biol. 2024, 58, 346–352, [doi:10.1134/S0026893324020122](https://doi.org/10.1134/S0026893324020122).
* Structural method: [KazanovLab/ProteolysisStructuralPrediction](https://github.com/KazanovLab/ProteolysisStructuralPrediction) —
  Matveev E.V., Safronov V.V., Ponomarev G.V., Kazanov M.D., *Predicting Structural Susceptibility
  of Proteins to Proteolytic Processing*, Int. J. Mol. Sci. 2023, 24, 10761,
  [doi:10.3390/ijms241310761](https://doi.org/10.3390/ijms241310761).
