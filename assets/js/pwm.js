/* Oracleave — PWM scoring engine and PWM visualisation.
 *
 * Scoring reproduces get_PWM_score.py from the ProteaseSpecificityModels
 * repository: for a cleavage after residue p (1-based) the score is the sum of
 * the matrix values of the six residues occupying the subsites
 *
 *     P3 P2 P1 | P1' P2' P3'      (Schechter & Berger notation)
 *
 * Residues that fall off either terminus contribute nothing, exactly as the
 * reference implementation skips its '-' padding characters. The C-terminal
 * residue has no following bond and therefore no score.
 */

(function (global) {
  'use strict';

  var D = global.PWMDATA;                 // { positions, aas, pwm: { code: [6][20] } }
  var AAIDX = {};
  if (D) D.aas.forEach(function (a, i) { AAIDX[a] = i; });

  var POSITIONS = D ? D.positions : ["P3", "P2", "P1", "P1'", "P2'", "P3'"];
  // Offset of each subsite from residue P1, which is residue p (0-based p-1).
  var OFFSETS = [-2, -1, 0, 1, 2, 3];

  function has(code) { return !!(D && D.pwm[code]); }
  function codes() { return D ? Object.keys(D.pwm).sort() : []; }
  function matrix(code) { return D ? D.pwm[code] : null; }

  /* Strip whitespace/digits and upper-case; anything that is not one of the 20
     standard residues is kept as 'X' so that positions stay in register. */
  function cleanSeq(s) {
    return String(s).toUpperCase().replace(/[^A-Z]/g, '');
  }

  /* Parse FASTA (or a single bare sequence) into [{id, desc, seq}]. */
  function parseFasta(text) {
    var out = [], cur = null;
    String(text).split(/\r?\n/).forEach(function (line) {
      line = line.trim();
      if (!line) return;
      if (line.charAt(0) === '>') {
        var head = line.slice(1).trim();
        var id = head.split(/\s+/)[0] || ('seq' + (out.length + 1));
        // Accept UniProt-style headers: sp|P05067|A4_HUMAN ...
        var m = /^(?:sp|tr)\|([^|]+)\|/.exec(id);
        if (m) id = m[1];
        cur = { id: id, desc: head, seq: '' };
        out.push(cur);
      } else {
        if (!cur) { cur = { id: 'sequence', desc: '', seq: '' }; out.push(cur); }
        cur.seq += cleanSeq(line);
      }
    });
    return out.filter(function (r) { return r.seq.length > 0; });
  }

  /* Score one sequence with one matrix.
     Returns Float64Array of length seq.length; last element is NaN. */
  function score(seq, code) {
    var m = matrix(code);
    var n = seq.length;
    var out = new Float64Array(n);
    if (!m) { out.fill(NaN); return out; }
    for (var p = 1; p <= n - 1; p++) {              // cleavage after residue p
      var s = 0;
      for (var k = 0; k < 6; k++) {
        var i = p - 1 + OFFSETS[k];                 // 0-based index into seq
        if (i < 0 || i >= n) continue;              // beyond a terminus
        var ai = AAIDX[seq.charAt(i)];
        if (ai === undefined) continue;             // non-standard residue
        s += m[k][ai];
      }
      out[p - 1] = Math.round(s * 1e4) / 1e4;
    }
    out[n - 1] = NaN;
    return out;
  }

  /* Highest attainable score for a matrix — used to normalise and to suggest
     a sensible default threshold. */
  function maxScore(code) {
    var m = matrix(code);
    if (!m) return NaN;
    var t = 0;
    for (var k = 0; k < 6; k++) t += Math.max.apply(null, m[k]);
    return t;
  }

  function minScore(code) {
    var m = matrix(code);
    if (!m) return NaN;
    var t = 0;
    for (var k = 0; k < 6; k++) t += Math.min.apply(null, m[k]);
    return t;
  }

  /* Sequence context around a cleavage after residue p (1-based), +/- flank. */
  function context(seq, p, flank) {
    flank = flank || 5;
    var left = seq.slice(Math.max(0, p - flank), p);
    var right = seq.slice(p, p + flank);
    return { left: left, right: right, text: left + '|' + right };
  }

  function contextHTML(seq, p, flank) {
    var c = context(seq, p, flank);
    var lead = c.left.slice(0, -1), p1 = c.left.slice(-1);
    return '<span class="ctx">' + lead + '<span class="p1">' + p1 + '</span>' +
           '<span class="cut">|</span>' + c.right + '</span>';
  }

  /* ---------- Probabilities and information content ----------
     The matrices hold log-odds against a background. Probabilities are
     recovered as p_a = 2^v_a / sum_b 2^v_b, which reproduces the published
     sequence logos (e.g. D at P1 for caspase-3, C14.003). */

  function probabilities(code) {
    var m = matrix(code);
    if (!m) return null;
    return m.map(function (row) {
      var e = row.map(function (v) { return Math.pow(2, v); });
      var s = e.reduce(function (a, b) { return a + b; }, 0);
      return e.map(function (v) { return v / s; });
    });
  }

  function infoContent(probs) {
    // bits: log2(20) - Shannon entropy
    var H = 0;
    probs.forEach(function (p) { if (p > 0) H -= p * Math.log2(p); });
    return Math.max(0, Math.log2(20) - H);
  }

  /* ---------- Heatmap ---------- */

  function heatColor(v, span) {
    var t = Math.max(-1, Math.min(1, v / (span || 1)));   // -1 .. 1
    var r, g, b;
    if (t >= 0) {                                          // white -> red
      r = 255 + t * (194 - 255); g = 255 + t * (58 - 255); b = 255 + t * (78 - 255);
    } else {                                               // white -> blue
      var u = -t;
      r = 255 + u * (44 - 255); g = 255 + u * (111 - 255); b = 255 + u * (181 - 255);
    }
    return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
  }

  function heatmapHTML(code) {
    var m = matrix(code);
    if (!m) return '<p class="hint">No specificity matrix available for this protease.</p>';
    var span = 0;
    m.forEach(function (row) { row.forEach(function (v) { span = Math.max(span, Math.abs(v)); }); });

    var h = '<table class="pwm-heat"><thead><tr><th class="aa"></th>';
    POSITIONS.forEach(function (p) { h += '<th>' + p + '</th>'; });
    h += '</tr></thead><tbody>';
    D.aas.forEach(function (aa, ai) {
      h += '<tr><th class="aa">' + aa + '</th>';
      for (var k = 0; k < 6; k++) {
        var v = m[k][ai];
        var dark = Math.abs(v) / span > 0.62;
        h += '<td style="background:' + heatColor(v, span) + ';color:' +
             (dark ? '#fff' : '#22243a') + '">' + v.toFixed(2) + '</td>';
      }
      h += '</tr>';
    });
    h += '</tbody></table>';
    return h;
  }

  /* ---------- Sequence logo (SVG) ---------- */

  var AA_COLOR = {
    // Chemistry-based colouring, as used by WebLogo
    G: '#8a9a1f', S: '#8a9a1f', T: '#8a9a1f', Y: '#8a9a1f', C: '#8a9a1f',
    N: '#7b3fa0', Q: '#7b3fa0',
    K: '#2b63c4', R: '#2b63c4', H: '#2b63c4',
    D: '#c0392b', E: '#c0392b',
    A: '#2d2f4a', V: '#2d2f4a', L: '#2d2f4a', I: '#2d2f4a', P: '#2d2f4a',
    W: '#2d2f4a', F: '#2d2f4a', M: '#2d2f4a'
  };

  /* The tallest a protein logo column can be: log2(20) bits, not the 2 bits of
     a four-letter DNA alphabet. */
  var MAX_BITS = Math.log2(20);

  /* Pick a round tick step giving at most five intervals up to maxVal. */
  function axisFor(maxVal) {
    var steps = [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2];
    for (var i = 0; i < steps.length; i++) {
      var n = Math.ceil(maxVal / steps[i]);
      if (n <= 5) return { max: n * steps[i], step: steps[i] };
    }
    return { max: Math.ceil(maxVal), step: 1 };
  }

  /* mode: 'bits' (information content, max 4.32) or 'prob' (probability, max 1).
     opts.fit scales the bits axis to this matrix instead of the full 4.32, which
     makes the weakly specific proteases legible; it has no effect in probability
     mode, where every column sums to 1 by construction. */
  function logoSVG(code, mode, opts) {
    var probs = probabilities(code);
    if (!probs) return '';
    mode = mode || 'bits';
    opts = opts || {};

    var colW = 76, padL = 52, padB = 36, padT = 14, plotH = 190;
    var W = padL + colW * 6 + 14, H = padT + plotH + padB;

    var maxY, ticks = [], step, t;
    if (mode === 'bits') {
      if (opts.fit) {
        var axis = axisFor(Math.max(Math.max.apply(null, probs.map(infoContent)), 0.05));
        maxY = axis.max;
        step = axis.step;
      } else {
        maxY = MAX_BITS;
        step = 1;
      }
      for (t = 0; t <= maxY + 1e-9; t += step) ticks.push(Math.round(t * 100) / 100);
    } else {
      maxY = 1;
      ticks = [0, 0.25, 0.5, 0.75, 1];
    }

    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" ' +
            'style="max-width:' + W + 'px;height:auto" preserveAspectRatio="xMinYMid meet" ' +
            'xmlns="http://www.w3.org/2000/svg" font-family="Helvetica, Arial, sans-serif">';

    // axis
    s += '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + plotH) +
         '" stroke="#b9bcd0" stroke-width="1"/>';
    ticks.forEach(function (t) {
      if (t > maxY + 1e-9) return;
      var y = padT + plotH - (t / maxY) * plotH;
      s += '<line x1="' + (padL - 4) + '" y1="' + y + '" x2="' + padL + '" y2="' + y +
           '" stroke="#b9bcd0"/>' +
           '<text x="' + (padL - 7) + '" y="' + (y + 3.5) + '" font-size="10" fill="#6a6d85" ' +
           'text-anchor="end">' + t + '</text>';
    });
    s += '<text x="12" y="' + (padT + plotH / 2) + '" font-size="10.5" fill="#6a6d85" ' +
         'text-anchor="middle" transform="rotate(-90 12 ' + (padT + plotH / 2) + ')">' +
         (mode === 'bits' ? 'bits' : 'probability') + '</text>';

    for (var k = 0; k < 6; k++) {
      var x0 = padL + k * colW;
      var total = mode === 'bits' ? infoContent(probs[k]) : 1;

      // Drop letters too short to read; the cutoff is a fraction of the axis,
      // so it still makes sense once the axis is fitted to the matrix.
      var minShown = 0.004 * maxY;
      var stack = probs[k].map(function (p, ai) { return { aa: D.aas[ai], p: p }; })
                          .filter(function (o) { return o.p * total > minShown; })
                          .sort(function (a, b) { return a.p - b.p; });   // small at top

      var y = padT + plotH;   // build upward from the baseline
      stack.forEach(function (o) {
        var hgt = (o.p * total / maxY) * plotH;
        if (hgt < 0.6) return;
        y -= hgt;
        // A capital glyph is ~0.72 em tall; scale so it exactly fills its slice.
        var sy = hgt / (10 * 0.72), sx = (colW - 12) / (10 * 0.62);
        s += '<g transform="translate(' + (x0 + 6) + ',' + (y + hgt) + ') scale(' +
             sx.toFixed(4) + ',' + sy.toFixed(4) + ')">' +
             '<text x="0" y="0" font-size="10" font-weight="700" ' +
             'fill="' + (AA_COLOR[o.aa] || '#2d2f4a') + '">' + o.aa + '</text></g>';
      });

      s += '<text x="' + (x0 + colW / 2) + '" y="' + (padT + plotH + 16) +
           '" font-size="11.5" font-weight="700" fill="#22243a" text-anchor="middle">' +
           POSITIONS[k] + '</text>';
    }

    // the scissile bond, between P1 and P1'
    var cutX = padL + 3 * colW;
    s += '<line x1="' + cutX + '" y1="' + (padT - 2) + '" x2="' + cutX + '" y2="' + (padT + plotH + 6) +
         '" stroke="#d4803a" stroke-width="1.6" stroke-dasharray="4 3"/>' +
         '<text x="' + cutX + '" y="' + (padT + plotH + 30) + '" font-size="9.5" fill="#d4803a" ' +
         'text-anchor="middle">scissile bond</text>';

    s += '</svg>';
    return s;
  }

  global.PWM = {
    has: has,
    codes: codes,
    matrix: matrix,
    positions: POSITIONS,
    aas: D ? D.aas : [],
    cleanSeq: cleanSeq,
    parseFasta: parseFasta,
    score: score,
    maxScore: maxScore,
    minScore: minScore,
    context: context,
    contextHTML: contextHTML,
    probabilities: probabilities,
    infoContent: infoContent,
    heatmapHTML: heatmapHTML,
    logoSVG: logoSVG,
    MAX_BITS: MAX_BITS
  };
})(window);
