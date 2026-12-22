#!/usr/bin/env python3
"""Generate the Oracleave header artwork.

A crystal ball acts as a magnifier on a polypeptide chain: the chain runs in from
the left as an alpha helix, is magnified inside the glass at the point where it is
cleaved, and leaves to the right folding into a beta sheet.

The helix is sampled from a real helical curve so the coil is geometrically honest,
rather than drawn by eye.
"""
import math
import os

OUT = os.path.dirname(os.path.abspath(__file__))

W, H = 304, 132
CX, CY, R = 160, 52, 36          # the glass

out = []
def add(s, indent=2):
    out.append(" " * indent + s)


# ---------------------------------------------------------------- helix ----
def helix(x0, y0, turns, pitch, amp, tilt=0.0):
    """Sample a helix seen from the side; split into front and back runs.

    A point of the helix is (axis position, amp*sin t), and cos t tells us whether
    that part of the coil is in front of the axis or behind it. Drawing the two
    sets of runs in different weights is what makes a coil read as a coil.
    """
    pts, N = [], 24 * turns
    for i in range(N + 1):
        t = 2 * math.pi * turns * i / N
        ax = pitch * t / (2 * math.pi)
        ay = amp * math.sin(t)
        x = x0 + ax * math.cos(tilt) - ay * math.sin(tilt)
        y = y0 + ax * math.sin(tilt) + ay * math.cos(tilt)
        pts.append((x, y, math.cos(t)))

    runs, cur, sign = [], [], None
    for (x, y, c) in pts:
        s = c >= 0
        if sign is None:
            sign = s
        if s != sign:
            cur.append((x, y))            # overlap by one point: no gaps
            runs.append((sign, cur))
            cur, sign = [(cur[-1])], s
        cur.append((x, y))
    runs.append((sign, cur))
    return runs, pts


def path_of(points):
    return "M" + " L".join("%.1f %.1f" % p for p in points)


HX0, HY0, TURNS, PITCH, AMP, TILT = 20, 92, 4, 16.0, 8.5, -0.12
runs, hpts = helix(HX0, HY0, TURNS, PITCH, AMP, TILT)
helix_end = hpts[-1][0], hpts[-1][1]


# ------------------------------------------------------------ beta sheet ---
def arrow(sx, sy, ex, ey, body=3.6, head=6.8, headlen=12.0):
    """A cartoon beta strand: a flat band ending in an arrowhead."""
    dx, dy = ex - sx, ey - sy
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    px, py = -uy, ux                      # unit normal
    bx, by = ex - ux * headlen, ey - uy * headlen   # where the head starts
    p = [(sx + px * body, sy + py * body),
         (bx + px * body, by + py * body),
         (bx + px * head, by + py * head),
         (ex, ey),
         (bx - px * head, by - py * head),
         (bx - px * body, by - py * body),
         (sx - px * body, sy - py * body)]
    return "M" + " L".join("%.1f %.1f" % q for q in p) + " Z"


S1 = (208, 36, 272, 30)
S2 = (276, 58, 212, 64)


# ------------------------------------------------------------------ SVG ----
add('<svg viewBox="0 0 %d %d" xmlns="http://www.w3.org/2000/svg" role="img"' % (W, H), 0)
add('     aria-label="A fortune teller\'s crystal ball magnifying a polypeptide chain at the '
    'bond where it is cleaved, the chain folding into an alpha helix on one side and a beta '
    'sheet on the other">', 0)

add('<defs>')
add('''  <radialGradient id="ov-glass" cx="34%" cy="26%" r="80%">
    <stop offset="0%"   stop-color="#eef5ff" stop-opacity=".96"/>
    <stop offset="20%"  stop-color="#b3c6f5" stop-opacity=".80"/>
    <stop offset="55%"  stop-color="#5d69bb" stop-opacity=".74"/>
    <stop offset="85%"  stop-color="#2f2d6c" stop-opacity=".90"/>
    <stop offset="100%" stop-color="#191940" stop-opacity=".97"/>
  </radialGradient>
  <radialGradient id="ov-halo" cx="50%" cy="50%" r="50%">
    <stop offset="52%"  stop-color="#8f9bf5" stop-opacity=".30"/>
    <stop offset="100%" stop-color="#8f9bf5" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="ov-core" cx="50%" cy="50%" r="50%">
    <stop offset="0%"   stop-color="#fff4e2" stop-opacity=".90"/>
    <stop offset="42%"  stop-color="#f2a65a" stop-opacity=".34"/>
    <stop offset="100%" stop-color="#f2a65a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="ov-brass" x1="0" y1="0" x2="0.25" y2="1">
    <stop offset="0%"   stop-color="#ffdfaf"/>
    <stop offset="30%"  stop-color="#f2a65a"/>
    <stop offset="68%"  stop-color="#b9712f"/>
    <stop offset="100%" stop-color="#75441a"/>
  </linearGradient>
  <linearGradient id="ov-strand" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%"   stop-color="#cdd8fb"/>
    <stop offset="100%" stop-color="#7f8ad0"/>
  </linearGradient>
  <linearGradient id="ov-chain" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%"   stop-color="#d8e2ff"/>
    <stop offset="50%"  stop-color="#ffffff"/>
    <stop offset="100%" stop-color="#d8e2ff"/>
  </linearGradient>
  <filter id="ov-soft" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation="2.2"/>
  </filter>
  <filter id="ov-glow" x="-90%" y="-90%" width="280%" height="280%">
    <feGaussianBlur stdDeviation="4"/>
  </filter>
  <filter id="ov-mist" x="-70%" y="-70%" width="240%" height="240%">
    <feGaussianBlur stdDeviation="4.5"/>
  </filter>
  <clipPath id="ov-orb"><circle cx="ORBX" cy="ORBY" r="ORBR"/></clipPath>'''
    .replace("ORBX", str(CX)).replace("ORBY", str(CY)).replace("ORBR", str(R)))
add('</defs>')

# ---- sky ----
add('<g fill="#cdd3ff">')
for (x, y, r, o) in [(30, 22, 1.2, .65), (46, 34, .9, .5), (64, 12, .9, .45),
                     (240, 16, 1.2, .55), (262, 28, .9, .45), (290, 12, 1, .4),
                     (284, 80, .9, .3), (16, 60, 1, .32), (294, 104, .9, .28),
                     (104, 14, .9, .38)]:
    add('  <circle cx="%g" cy="%g" r="%g" opacity="%s"/>' % (x, y, r, o))
add('</g>')
add('<g fill="#f8cf96">')
add('  <path d="M52 16c.4 4.4 1.3 5.3 5.7 5.7-4.4.4-5.3 1.3-5.7 5.7-.4-4.4-1.3-5.3-5.7-5.7'
    ' 4.4-.4 5.3-1.3 5.7-5.7z" opacity=".8"/>')
add('  <path d="M286 66c.3 3.3 1 4 4.3 4.3-3.3.3-4 1-4.3 4.3-.3-3.3-1-4-4.3-4.3 3.3-.3 4-1 4.3-4.3z"'
    ' opacity=".55"/>')
add('  <path d="M224 10c.25 2.7.8 3.3 3.5 3.5-2.7.25-3.3.8-3.5 3.5-.25-2.7-.8-3.3-3.5-3.5'
    ' 2.7-.25 3.3-.8 3.5-3.5z" opacity=".5"/>')
add('</g>')

# ---- mist ----
add('<g filter="url(#ov-mist)" opacity=".18" fill="none" stroke="#b9c2ff" stroke-width="3"'
    ' stroke-linecap="round">')
add('  <path d="M112 100c-16 4-26-2-24-9"/><path d="M208 100c16 4 26-2 24-9"/>')
add('</g>')

# ---- the chain outside the glass ----
add('<g id="ov-fold">')

# alpha helix, left
add('  <g stroke-linecap="round" fill="none">')
for front, pts in runs:
    if front:
        continue
    add('    <path d="%s" stroke="#5f69ad" stroke-width="3.2"/>' % path_of(pts))
for front, pts in runs:
    if not front:
        continue
    add('    <path d="%s" stroke="#c6d1f6" stroke-width="4.6"/>' % path_of(pts))
add('  </g>')

# loop from the helix into the glass
add('  <path d="M%.1f %.1f C98 90 104 76 126 64" fill="none" stroke="#9aa5db"'
    ' stroke-width="2.4" stroke-linecap="round"/>' % helix_end)

# loop out of the glass into the sheet
add('  <path d="M194 40 C198 38.5 203 37 208 36" fill="none" stroke="#9aa5db"'
    ' stroke-width="2.4" stroke-linecap="round"/>')

# beta sheet, right
add('  <g fill="url(#ov-strand)" stroke="#6f7ac2" stroke-width=".9" stroke-linejoin="round">')
add('    <path d="%s"/>' % arrow(*S1))
add('    <path d="%s"/>' % arrow(*S2))
add('  </g>')
# the hairpin joining the two strands
add('  <path d="M272 30 C290 33 292 55 276 58" fill="none" stroke="#9aa5db"'
    ' stroke-width="2.4" stroke-linecap="round"/>')
# hydrogen bonds between the strands
add('  <g stroke="#aab4e8" stroke-width=".9" stroke-dasharray="2 2.6" opacity=".55">')
for f in (0.22, 0.44, 0.66):
    x1 = S1[0] + (S1[2] - S1[0]) * f
    y1 = S1[1] + (S1[3] - S1[1]) * f + 5
    x2 = S2[0] + (S2[2] - S2[0]) * (1 - f)
    y2 = S2[1] + (S2[3] - S2[1]) * (1 - f) - 5
    add('    <path d="M%.1f %.1f L%.1f %.1f"/>' % (x1, y1, x2, y2))
add('  </g>')
add('</g>')

# ---- the glass ----
add('<circle cx="%d" cy="%d" r="54" fill="url(#ov-halo)"/>' % (CX, CY))
add('<circle cx="%d" cy="%d" r="%d" fill="url(#ov-glass)"/>' % (CX, CY, R))

add('<g clip-path="url(#ov-orb)">')
add('  <g filter="url(#ov-mist)" opacity=".26">')
add('    <path d="M128 72c14-17 36-6 50-23" stroke="#9fb4ff" stroke-width="7" fill="none"'
    ' stroke-linecap="round"/>')
add('    <path d="M134 30c16 6 30-2 44 8" stroke="#cdd9ff" stroke-width="5" fill="none"'
    ' stroke-linecap="round"/>')
add('  </g>')
add('  <circle cx="%d" cy="%d" r="24" fill="url(#ov-core)"/>' % (CX, CY))

# the magnified chain: three residues each side of the scissile bond
add('  <path d="M126 64 Q133 61.5 139.5 59.5 Q146 57.5 152.5 55.5" fill="none"'
    ' stroke="url(#ov-chain)" stroke-width="3.8" stroke-linecap="round"/>')
add('  <path d="M167.5 48.5 Q174 46.5 180.5 44.5 Q187 42.5 194 40" fill="none"'
    ' stroke="url(#ov-chain)" stroke-width="3.8" stroke-linecap="round"/>')
add('  <g stroke="#cfd9ff" stroke-width="1.8" stroke-linecap="round" opacity=".7">')
for (x, y, dx, dy) in [(126, 64, -4, 5), (139.5, 59.5, -2.5, -6), (152.5, 55.5, -2, -6),
                       (167.5, 48.5, -2, -6), (180.5, 44.5, 1, -6), (194, 40, 4, -4)]:
    add('    <path d="M%g %g l%g %g"/>' % (x, y, dx, dy))
add('  </g>')
add('  <g fill="#ffdcae" stroke="#fff6ea" stroke-width=".9">')
for (x, y, r) in [(126, 64, 4.2), (139.5, 59.5, 4.6), (152.5, 55.5, 5.0),
                  (167.5, 48.5, 5.0), (180.5, 44.5, 4.6), (194, 40, 4.2)]:
    add('    <circle cx="%g" cy="%g" r="%g"/>' % (x, y, r))
add('  </g>')

# the scissile bond
add('  <line x1="160" y1="14" x2="160" y2="92" stroke="#f2a65a" stroke-width="1.4"'
    ' stroke-dasharray="1 5" stroke-linecap="round" opacity=".7"/>')
add('  <g filter="url(#ov-glow)" opacity=".95"><circle cx="160" cy="52" r="4.5"'
    ' fill="#ffd9a3"/></g>')
add('  <path d="M160 42.5l1.9 7.6 7.6 1.9-7.6 1.9-1.9 7.6-1.9-7.6-7.6-1.9 7.6-1.9z"'
    ' fill="#fffaf0"/>')

# caustics
add('  <g fill="none" stroke="#dbe4ff" stroke-width="1.3" opacity=".26">')
add('    <path d="M133 77a34 34 0 0 0 52 4"/><path d="M140 83a27 27 0 0 0 38 2"/>')
add('  </g>')
add('  <ellipse cx="160" cy="83" rx="18" ry="3.8" fill="#ffd9a3" opacity=".20"'
    ' filter="url(#ov-soft)"/>')
add('</g>')

# highlights and rim
add('<g filter="url(#ov-soft)">')
add('  <ellipse cx="143" cy="32" rx="12" ry="7.6" fill="#ffffff" opacity=".44"'
    ' transform="rotate(-32 143 32)"/>')
add('  <ellipse cx="135" cy="44" rx="3.6" ry="2.3" fill="#ffffff" opacity=".30"'
    ' transform="rotate(-38 135 44)"/>')
add('</g>')
add('<path d="M189 32a36 36 0 0 1-8 44" fill="none" stroke="#e7ecff" stroke-width="2.2"'
    ' opacity=".28" stroke-linecap="round" filter="url(#ov-soft)"/>')
add('<circle cx="%d" cy="%d" r="%d" fill="none" stroke="#e3e9ff" stroke-width="1"'
    ' opacity=".42"/>' % (CX, CY, R))
add('<circle cx="%d" cy="%d" r="%d" fill="none" stroke="#0e0f2a" stroke-width="2.2"'
    ' opacity=".15"/>' % (CX, CY, R))

# ---- the stand ----
add('<g transform="translate(30,-2)">')
add('''  <ellipse cx="130" cy="129" rx="38" ry="4.5" fill="#0b0c20" opacity=".45" filter="url(#ov-soft)"/>
  <path d="M130 100c-18 0-32-6-32-13 0 9 14 16 32 16s32-7 32-16c0 7-14 13-32 13z"
        fill="#2a1a0c" opacity=".35" filter="url(#ov-soft)"/>
  <path d="M98 87C98 94 112 99 130 99C148 99 162 94 162 87C162 92 148 95 130 95C112 95 98 92 98 87Z"
        fill="url(#ov-brass)"/>
  <path d="M100 89C104 94 115 97 130 97C145 97 156 94 160 89" fill="none"
        stroke="#ffe8c6" stroke-width="1.1" opacity=".45" stroke-linecap="round"/>
  <path d="M121 98c3 5 3 9 2 14h14c-1-5-1-9 2-14z" fill="url(#ov-brass)"/>
  <path d="M124 99c-1.4 5-1.4 8-1 13" fill="none" stroke="#ffe8c6" stroke-width="1.1" opacity=".38"/>
  <ellipse cx="130" cy="110" rx="9.5" ry="5" fill="url(#ov-brass)"/>
  <ellipse cx="127" cy="108.4" rx="4" ry="1.9" fill="#ffeed3" opacity=".55"/>
  <path d="M112 115h36l10 9h-56z" fill="url(#ov-brass)"/>
  <g stroke="#75441a" stroke-width=".7" opacity=".38">
    <path d="M119 116v7M127 116v7M135 116v7M143 116v7"/>
  </g>
  <rect x="96" y="124" width="68" height="6.5" rx="3.2" fill="url(#ov-brass)"/>
  <rect x="96" y="124" width="68" height="1.8" rx=".9" fill="#ffeed3" opacity=".50"/>
  <ellipse cx="130" cy="92" rx="18" ry="3.5" fill="#ffd9a3" opacity=".30" filter="url(#ov-soft)"/>''')
add('</g>')

add('</svg>', 0)

svg = "\n".join(out)
open(os.path.join(OUT, "header-art.svg"), "w").write(svg)

# emit the JS array used by site.js
js = ["  var ART = ["]
for line in svg.split("\n"):
    js.append("    '" + line.replace("\\", "\\\\").replace("'", "\\'") + "',")
js[-1] = js[-1][:-1]            # no trailing comma
js.append("  ].join('\\n');")
open(os.path.join(OUT, "header-art.js"), "w").write("\n".join(js) + "\n")
print("wrote", os.path.join(OUT, "header-art.svg"), "and header-art.js —",
      len(out), "lines,", len(svg), "chars")
