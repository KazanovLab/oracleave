/* Oracleave — shared chrome: masthead, navigation, footer, small helpers.
   Every page calls Site.chrome('<page-id>'). */

(function (global) {
  'use strict';

  /* --- The header artwork: a seer's hands around a crystal ball in which a
         polypeptide chain is being cleaved. Pure SVG so it scales crisply. --- */
  var ART = [
    '<svg viewBox="0 0 304 132" xmlns="http://www.w3.org/2000/svg" role="img"',
    '     aria-label="A fortune teller\'s crystal ball magnifying a polypeptide chain at the bond where it is cleaved, the chain folding into an alpha helix on one side and a beta sheet on the other">',
    '  <defs>',
    '    <radialGradient id="ov-glass" cx="34%" cy="26%" r="80%">',
    '    <stop offset="0%"   stop-color="#eef5ff" stop-opacity=".96"/>',
    '    <stop offset="20%"  stop-color="#b3c6f5" stop-opacity=".80"/>',
    '    <stop offset="55%"  stop-color="#5d69bb" stop-opacity=".74"/>',
    '    <stop offset="85%"  stop-color="#2f2d6c" stop-opacity=".90"/>',
    '    <stop offset="100%" stop-color="#191940" stop-opacity=".97"/>',
    '  </radialGradient>',
    '  <radialGradient id="ov-halo" cx="50%" cy="50%" r="50%">',
    '    <stop offset="52%"  stop-color="#8f9bf5" stop-opacity=".30"/>',
    '    <stop offset="100%" stop-color="#8f9bf5" stop-opacity="0"/>',
    '  </radialGradient>',
    '  <radialGradient id="ov-core" cx="50%" cy="50%" r="50%">',
    '    <stop offset="0%"   stop-color="#fff4e2" stop-opacity=".90"/>',
    '    <stop offset="42%"  stop-color="#f2a65a" stop-opacity=".34"/>',
    '    <stop offset="100%" stop-color="#f2a65a" stop-opacity="0"/>',
    '  </radialGradient>',
    '  <linearGradient id="ov-brass" x1="0" y1="0" x2="0.25" y2="1">',
    '    <stop offset="0%"   stop-color="#ffdfaf"/>',
    '    <stop offset="30%"  stop-color="#f2a65a"/>',
    '    <stop offset="68%"  stop-color="#b9712f"/>',
    '    <stop offset="100%" stop-color="#75441a"/>',
    '  </linearGradient>',
    '  <linearGradient id="ov-strand" x1="0" y1="0" x2="0" y2="1">',
    '    <stop offset="0%"   stop-color="#cdd8fb"/>',
    '    <stop offset="100%" stop-color="#7f8ad0"/>',
    '  </linearGradient>',
    '  <linearGradient id="ov-chain" x1="0" y1="0" x2="1" y2="0">',
    '    <stop offset="0%"   stop-color="#d8e2ff"/>',
    '    <stop offset="50%"  stop-color="#ffffff"/>',
    '    <stop offset="100%" stop-color="#d8e2ff"/>',
    '  </linearGradient>',
    '  <filter id="ov-soft" x="-60%" y="-60%" width="220%" height="220%">',
    '    <feGaussianBlur stdDeviation="2.2"/>',
    '  </filter>',
    '  <filter id="ov-glow" x="-90%" y="-90%" width="280%" height="280%">',
    '    <feGaussianBlur stdDeviation="4"/>',
    '  </filter>',
    '  <filter id="ov-mist" x="-70%" y="-70%" width="240%" height="240%">',
    '    <feGaussianBlur stdDeviation="4.5"/>',
    '  </filter>',
    '  <clipPath id="ov-orb"><circle cx="160" cy="52" r="36"/></clipPath>',
    '  </defs>',
    '  <g fill="#cdd3ff">',
    '    <circle cx="30" cy="22" r="1.2" opacity="0.65"/>',
    '    <circle cx="46" cy="34" r="0.9" opacity="0.5"/>',
    '    <circle cx="64" cy="12" r="0.9" opacity="0.45"/>',
    '    <circle cx="240" cy="16" r="1.2" opacity="0.55"/>',
    '    <circle cx="262" cy="28" r="0.9" opacity="0.45"/>',
    '    <circle cx="290" cy="12" r="1" opacity="0.4"/>',
    '    <circle cx="284" cy="80" r="0.9" opacity="0.3"/>',
    '    <circle cx="16" cy="60" r="1" opacity="0.32"/>',
    '    <circle cx="294" cy="104" r="0.9" opacity="0.28"/>',
    '    <circle cx="104" cy="14" r="0.9" opacity="0.38"/>',
    '  </g>',
    '  <g fill="#f8cf96">',
    '    <path d="M52 16c.4 4.4 1.3 5.3 5.7 5.7-4.4.4-5.3 1.3-5.7 5.7-.4-4.4-1.3-5.3-5.7-5.7 4.4-.4 5.3-1.3 5.7-5.7z" opacity=".8"/>',
    '    <path d="M286 66c.3 3.3 1 4 4.3 4.3-3.3.3-4 1-4.3 4.3-.3-3.3-1-4-4.3-4.3 3.3-.3 4-1 4.3-4.3z" opacity=".55"/>',
    '    <path d="M224 10c.25 2.7.8 3.3 3.5 3.5-2.7.25-3.3.8-3.5 3.5-.25-2.7-.8-3.3-3.5-3.5 2.7-.25 3.3-.8 3.5-3.5z" opacity=".5"/>',
    '  </g>',
    '  <g filter="url(#ov-mist)" opacity=".18" fill="none" stroke="#b9c2ff" stroke-width="3" stroke-linecap="round">',
    '    <path d="M112 100c-16 4-26-2-24-9"/><path d="M208 100c16 4 26-2 24-9"/>',
    '  </g>',
    '  <g id="ov-fold">',
    '    <g stroke-linecap="round" fill="none">',
    '      <path d="M25.6 99.6 L25.6 99.6 L26.2 98.7 L26.7 97.2 L27.1 95.4 L27.5 93.3 L27.9 91.0 L28.3 88.8 L28.8 86.7 L29.2 84.8 L29.7 83.4 L30.3 82.5 L30.9 82.1 L31.6 82.3" stroke="#5f69ad" stroke-width="3.2"/>',
    '      <path d="M41.5 97.7 L41.5 97.7 L42.1 96.8 L42.6 95.3 L43.0 93.5 L43.4 91.4 L43.8 89.1 L44.2 86.9 L44.6 84.7 L45.1 82.9 L45.6 81.5 L46.2 80.6 L46.8 80.2 L47.5 80.4" stroke="#5f69ad" stroke-width="3.2"/>',
    '      <path d="M57.4 95.8 L57.4 95.8 L57.9 94.8 L58.4 93.4 L58.9 91.6 L59.3 89.5 L59.7 87.2 L60.1 84.9 L60.5 82.8 L61.0 81.0 L61.5 79.6 L62.0 78.7 L62.7 78.3" stroke="#5f69ad" stroke-width="3.2"/>',
    '      <path d="M73.3 93.8 L73.3 93.8 L73.8 92.9 L74.3 91.5 L74.8 89.7 L75.2 87.6 L75.6 85.3 L76.0 83.0 L76.4 80.9 L76.9 79.1 L77.4 77.7 L77.9 76.7 L78.6 76.4" stroke="#5f69ad" stroke-width="3.2"/>',
    '      <path d="M20.0 92.0 L20.9 94.1 L21.8 96.1 L22.7 97.7 L23.5 99.0 L24.3 99.8 L25.0 100.0 L25.6 99.6" stroke="#c6d1f6" stroke-width="4.6"/>',
    '      <path d="M31.6 82.3 L31.6 82.3 L32.4 83.1 L33.2 84.4 L34.1 86.0 L35.0 88.0 L35.9 90.1 L36.8 92.2 L37.7 94.1 L38.6 95.8 L39.4 97.1 L40.2 97.8 L40.9 98.0 L41.5 97.7" stroke="#c6d1f6" stroke-width="4.6"/>',
    '      <path d="M47.5 80.4 L47.5 80.4 L48.2 81.2 L49.1 82.4 L49.9 84.1 L50.8 86.1 L51.8 88.2 L52.7 90.3 L53.6 92.2 L54.5 93.9 L55.3 95.2 L56.1 95.9 L56.8 96.1 L57.4 95.8" stroke="#c6d1f6" stroke-width="4.6"/>',
    '      <path d="M62.7 78.3 L62.7 78.3 L63.4 78.5 L64.1 79.3 L64.9 80.5 L65.8 82.2 L66.7 84.1 L67.7 86.3 L68.6 88.4 L69.5 90.3 L70.4 92.0 L71.2 93.2 L71.9 94.0 L72.6 94.2 L73.3 93.8" stroke="#c6d1f6" stroke-width="4.6"/>',
    '      <path d="M78.6 76.4 L78.6 76.4 L79.2 76.6 L80.0 77.3 L80.8 78.6 L81.7 80.3 L82.6 82.2 L83.5 84.3" stroke="#c6d1f6" stroke-width="4.6"/>',
    '    </g>',
    '    <path d="M83.5 84.3 C98 90 104 76 126 64" fill="none" stroke="#9aa5db" stroke-width="2.4" stroke-linecap="round"/>',
    '    <path d="M194 40 C198 38.5 203 37 208 36" fill="none" stroke="#9aa5db" stroke-width="2.4" stroke-linecap="round"/>',
    '    <g fill="url(#ov-strand)" stroke="#6f7ac2" stroke-width=".9" stroke-linejoin="round">',
    '      <path d="M208.3 39.6 L260.4 34.7 L260.7 37.9 L272.0 30.0 L259.4 24.3 L259.7 27.5 L207.7 32.4 Z"/>',
    '      <path d="M275.7 54.4 L223.6 59.3 L223.3 56.1 L212.0 64.0 L224.6 69.7 L224.3 66.5 L276.3 61.6 Z"/>',
    '    </g>',
    '    <path d="M272 30 C290 33 292 55 276 58" fill="none" stroke="#9aa5db" stroke-width="2.4" stroke-linecap="round"/>',
    '    <g stroke="#aab4e8" stroke-width=".9" stroke-dasharray="2 2.6" opacity=".55">',
    '      <path d="M222.1 39.7 L226.1 57.7"/>',
    '      <path d="M236.2 38.4 L240.2 56.4"/>',
    '      <path d="M250.2 37.0 L254.2 55.0"/>',
    '    </g>',
    '  </g>',
    '  <circle cx="160" cy="52" r="54" fill="url(#ov-halo)"/>',
    '  <circle cx="160" cy="52" r="36" fill="url(#ov-glass)"/>',
    '  <g clip-path="url(#ov-orb)">',
    '    <g filter="url(#ov-mist)" opacity=".26">',
    '      <path d="M128 72c14-17 36-6 50-23" stroke="#9fb4ff" stroke-width="7" fill="none" stroke-linecap="round"/>',
    '      <path d="M134 30c16 6 30-2 44 8" stroke="#cdd9ff" stroke-width="5" fill="none" stroke-linecap="round"/>',
    '    </g>',
    '    <circle cx="160" cy="52" r="24" fill="url(#ov-core)"/>',
    '    <path d="M126 64 Q133 61.5 139.5 59.5 Q146 57.5 152.5 55.5" fill="none" stroke="url(#ov-chain)" stroke-width="3.8" stroke-linecap="round"/>',
    '    <path d="M167.5 48.5 Q174 46.5 180.5 44.5 Q187 42.5 194 40" fill="none" stroke="url(#ov-chain)" stroke-width="3.8" stroke-linecap="round"/>',
    '    <g stroke="#cfd9ff" stroke-width="1.8" stroke-linecap="round" opacity=".7">',
    '      <path d="M126 64 l-4 5"/>',
    '      <path d="M139.5 59.5 l-2.5 -6"/>',
    '      <path d="M152.5 55.5 l-2 -6"/>',
    '      <path d="M167.5 48.5 l-2 -6"/>',
    '      <path d="M180.5 44.5 l1 -6"/>',
    '      <path d="M194 40 l4 -4"/>',
    '    </g>',
    '    <g fill="#ffdcae" stroke="#fff6ea" stroke-width=".9">',
    '      <circle cx="126" cy="64" r="4.2"/>',
    '      <circle cx="139.5" cy="59.5" r="4.6"/>',
    '      <circle cx="152.5" cy="55.5" r="5"/>',
    '      <circle cx="167.5" cy="48.5" r="5"/>',
    '      <circle cx="180.5" cy="44.5" r="4.6"/>',
    '      <circle cx="194" cy="40" r="4.2"/>',
    '    </g>',
    '    <line x1="160" y1="14" x2="160" y2="92" stroke="#f2a65a" stroke-width="1.4" stroke-dasharray="1 5" stroke-linecap="round" opacity=".7"/>',
    '    <g filter="url(#ov-glow)" opacity=".95"><circle cx="160" cy="52" r="4.5" fill="#ffd9a3"/></g>',
    '    <path d="M160 42.5l1.9 7.6 7.6 1.9-7.6 1.9-1.9 7.6-1.9-7.6-7.6-1.9 7.6-1.9z" fill="#fffaf0"/>',
    '    <g fill="none" stroke="#dbe4ff" stroke-width="1.3" opacity=".26">',
    '      <path d="M133 77a34 34 0 0 0 52 4"/><path d="M140 83a27 27 0 0 0 38 2"/>',
    '    </g>',
    '    <ellipse cx="160" cy="83" rx="18" ry="3.8" fill="#ffd9a3" opacity=".20" filter="url(#ov-soft)"/>',
    '  </g>',
    '  <g filter="url(#ov-soft)">',
    '    <ellipse cx="143" cy="32" rx="12" ry="7.6" fill="#ffffff" opacity=".44" transform="rotate(-32 143 32)"/>',
    '    <ellipse cx="135" cy="44" rx="3.6" ry="2.3" fill="#ffffff" opacity=".30" transform="rotate(-38 135 44)"/>',
    '  </g>',
    '  <path d="M189 32a36 36 0 0 1-8 44" fill="none" stroke="#e7ecff" stroke-width="2.2" opacity=".28" stroke-linecap="round" filter="url(#ov-soft)"/>',
    '  <circle cx="160" cy="52" r="36" fill="none" stroke="#e3e9ff" stroke-width="1" opacity=".42"/>',
    '  <circle cx="160" cy="52" r="36" fill="none" stroke="#0e0f2a" stroke-width="2.2" opacity=".15"/>',
    '  <g transform="translate(30,-2)">',
    '    <ellipse cx="130" cy="129" rx="38" ry="4.5" fill="#0b0c20" opacity=".45" filter="url(#ov-soft)"/>',
    '  <path d="M130 100c-18 0-32-6-32-13 0 9 14 16 32 16s32-7 32-16c0 7-14 13-32 13z"',
    '        fill="#2a1a0c" opacity=".35" filter="url(#ov-soft)"/>',
    '  <path d="M98 87C98 94 112 99 130 99C148 99 162 94 162 87C162 92 148 95 130 95C112 95 98 92 98 87Z"',
    '        fill="url(#ov-brass)"/>',
    '  <path d="M100 89C104 94 115 97 130 97C145 97 156 94 160 89" fill="none"',
    '        stroke="#ffe8c6" stroke-width="1.1" opacity=".45" stroke-linecap="round"/>',
    '  <path d="M121 98c3 5 3 9 2 14h14c-1-5-1-9 2-14z" fill="url(#ov-brass)"/>',
    '  <path d="M124 99c-1.4 5-1.4 8-1 13" fill="none" stroke="#ffe8c6" stroke-width="1.1" opacity=".38"/>',
    '  <ellipse cx="130" cy="110" rx="9.5" ry="5" fill="url(#ov-brass)"/>',
    '  <ellipse cx="127" cy="108.4" rx="4" ry="1.9" fill="#ffeed3" opacity=".55"/>',
    '  <path d="M112 115h36l10 9h-56z" fill="url(#ov-brass)"/>',
    '  <g stroke="#75441a" stroke-width=".7" opacity=".38">',
    '    <path d="M119 116v7M127 116v7M135 116v7M143 116v7"/>',
    '  </g>',
    '  <rect x="96" y="124" width="68" height="6.5" rx="3.2" fill="url(#ov-brass)"/>',
    '  <rect x="96" y="124" width="68" height="1.8" rx=".9" fill="#ffeed3" opacity=".50"/>',
    '  <ellipse cx="130" cy="92" rx="18" ry="3.5" fill="#ffd9a3" opacity=".30" filter="url(#ov-soft)"/>',
    '  </g>',
    '</svg>'
  ].join('\n');

  /* The "in development" emblem: an hourglass with a dashed scission. */
  var GLYPH = [
    '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
    '  <circle cx="32" cy="32" r="30" fill="#f2f2f8" stroke="#d8dae6"/>',
    '  <path d="M22 16h20M22 48h20" stroke="#6c5ce7" stroke-width="3" stroke-linecap="round"/>',
    '  <path d="M24 17c0 8 8 11 8 15s-8 7-8 15M40 17c0 8-8 11-8 15s8 7 8 15"',
    '        fill="none" stroke="#3a3a7a" stroke-width="2.4" stroke-linecap="round"/>',
    '  <path d="M27 44c1.6-4 8.4-4 10 0z" fill="#f2a65a"/>',
    '  <line x1="32" y1="24" x2="32" y2="40" stroke="#f2a65a" stroke-width="2"',
    '        stroke-dasharray="3 3" stroke-linecap="round"/>',
    '</svg>'
  ].join('\n');

  var PAGES = [
    { id: 'home',      href: 'index.html',     label: 'Home' },
    { id: 'proteases', href: 'proteases.html', label: 'Proteases' },
    { label: 'Cleavage sites', children: [
      { id: 'by-protease', href: 'cleavages-by-protease.html', label: 'By protease', soon: true },
      { id: 'by-protein',  href: 'cleavages-by-protein.html',  label: 'By protein',  soon: true },
      { id: 'network',     href: 'network.html',               label: 'Proteolytic network', soon: true }
    ] },
    { label: 'Predict', children: [
      { id: 'seq',       href: 'predict-sequence.html',      label: 'By sequence' },
      { id: 'seqstr',    href: 'predict-seq-structure.html', label: 'By sequence + structure', soon: true },
      { id: 'str',       href: 'predict-structure.html',     label: 'By structure', soon: true },
      { id: 'degradome', href: 'predict-degradome.html',     label: 'Against the degradome' }
    ] },
    { id: 'download', href: 'download.html', label: 'Download', soon: true },
    { id: 'about',    href: 'about.html',    label: 'About' }
  ];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function chrome(active) {
    function leaf(p, inMenu) {
      var cls = [];
      if (inMenu) cls.push('nav-sub');
      if (p.id === active) cls.push('active');
      if (p.soon) cls.push('soon');
      return '<a href="' + p.href + '" class="' + cls.join(' ') + '">' + esc(p.label) + '</a>';
    }

    var caret = '<svg class="caret" viewBox="0 0 10 6" aria-hidden="true">' +
                '<path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" ' +
                'stroke-linecap="round" stroke-linejoin="round"/></svg>';

    var nav = PAGES.map(function (p, i) {
      if (!p.children) return leaf(p, false);
      var here = p.children.some(function (c) { return c.id === active; });
      return '<div class="nav-group' + (here ? ' active' : '') + '">' +
          '<button type="button" class="nav-top" aria-expanded="false" aria-haspopup="true" ' +
            'aria-controls="navmenu' + i + '">' + esc(p.label) + caret + '</button>' +
          '<div class="nav-menu" id="navmenu' + i + '">' +
            p.children.map(function (c) { return leaf(c, true); }).join('') +
          '</div>' +
        '</div>';
    }).join('');

    var html =
      '<header class="masthead"><div class="masthead-inner">' +
        '<div class="masthead-art">' + ART + '</div>' +
        '<div class="brand">' +
          '<div class="brand-name">Oracle<span class="o-cleave">ave</span></div>' +
          '<p class="brand-tag">Protease specificity models, structural susceptibility and ' +
            'cleavage-site prediction for the human degradome.</p>' +
        '</div>' +
      '</div></header>' +
      '<nav class="nav"><div class="nav-inner">' + nav + '</div></nav>';

    document.body.insertAdjacentHTML('afterbegin', html);
    wireMenus();
  }

  /* Hover opens a menu on a pointer; click works for touch and keyboard. */
  function wireMenus() {
    var groups = [].slice.call(document.querySelectorAll('.nav-group'));

    function close(g) {
      g.classList.remove('open');
      g.querySelector('.nav-top').setAttribute('aria-expanded', 'false');
    }
    function closeAll(except) {
      groups.forEach(function (g) { if (g !== except) close(g); });
    }

    groups.forEach(function (g) {
      var btn = g.querySelector('.nav-top');
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = g.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        closeAll(g);
      });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(g); btn.focus(); }
      });
    });

    document.addEventListener('click', function () { closeAll(null); });
  }

  function footer() {
    var html =
      '<footer class="foot"><div class="foot-inner">' +
        '<div><h4>Oracleave</h4>' +
          '<p>A resource for researchers studying proteases and proteolytic processing ' +
          'of the human proteome.</p>' +
          '<p class="foot-by">Developed by <a href="http://kazanovlab.org" ' +
            'target="_blank" rel="noopener">Kazanov Lab</a>.</p></div>' +
        '<div><h4>Methods</h4>' +
          '<p>Matveev E.V., Ponomarev G.V., Kazanov M.D. ' +
          '<em>A Bioinformatics Method for Identification of Human Proteases Active against ' +
          'Viral Envelope Glycoproteins.</em> Mol. Biol. 2024, 58, 346&ndash;352 ' +
          '&mdash; the specificity models.</p>' +
          '<p>Matveev E.V., Safronov V.V., Ponomarev G.V., Kazanov M.D. ' +
          '<em>Predicting Structural Susceptibility of Proteins to Proteolytic Processing.</em> ' +
          'Int. J. Mol. Sci. 2023, 24, 10761 &mdash; the structural method.</p></div>' +
        '<div><h4>Status</h4>' +
          '<p>Version 0.1 &mdash; under active development; the numbering reaches 1.0 when the ' +
          'planned site is complete. Pages marked ' +
          '&ldquo;in development&rdquo; await data or server-side tooling.</p></div>' +
      '</div></footer>';
    document.body.insertAdjacentHTML('beforeend', html);
  }

  /* An "in development" placeholder, optionally listing what the page is waiting on. */
  function inDevelopment(opts) {
    opts = opts || {};
    var reqs = (opts.requires || []).map(function (r) { return '<li>' + r + '</li>'; }).join('');
    return '<div class="indev">' +
      '<div class="glyph">' + GLYPH + '</div>' +
      '<h2>In development</h2>' +
      (opts.what ? '<p>' + opts.what + '</p>' : '') +
      (reqs ? '<div class="req"><b>This page is waiting on</b><ul>' + reqs + '</ul></div>' : '') +
      '</div>';
  }

  /* --- small shared helpers --- */

  function catLetter(code) { return (code || 'U').charAt(0); }

  function typeTag(code, type) {
    return '<span class="tag tag-' + catLetter(code) + '">' + esc(type) + '</span>';
  }

  function meropsUrl(code) {
    return 'https://www.ebi.ac.uk/merops/cgi-bin/pepsum?id=' + encodeURIComponent(code);
  }

  function uniprotUrl(id) {
    return 'https://www.uniprot.org/uniprotkb/' + encodeURIComponent(id) + '/entry';
  }

  function downloadCSV(filename, rows) {
    var body = rows.map(function (r) {
      return r.map(function (v) {
        v = (v === null || v === undefined) ? '' : String(v);
        return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
      }).join(',');
    }).join('\n');
    var blob = new Blob([body], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(global.location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms || 150);
    };
  }

  global.Site = {
    chrome: chrome,
    footer: footer,
    inDevelopment: inDevelopment,
    esc: esc,
    typeTag: typeTag,
    meropsUrl: meropsUrl,
    uniprotUrl: uniprotUrl,
    downloadCSV: downloadCSV,
    param: param,
    debounce: debounce,
    ART: ART
  };
})(window);
