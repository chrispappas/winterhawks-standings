// Draws the diamond knurling on the edge of the logo puck and puts it in both logo files:
// sites/wpghockey/logo-inkscape.svg (the Inkscape source) and sites/wpghockey/public/logo.svg.
// Run with: node scripts/make-knurling.mjs   (then `npm run icons` to rebuild the PNG icons)
//
// Knurling is two sets of slanted grooves going round the puck in opposite directions, so they
// cross in little diamonds. Each groove is a line that wraps around the side at 45 degrees. We
// work out where it lands on the drawing: a point on the side at angle `a` round the puck and
// `h` down from the top face is at x = centre + width * cos(a), y = centre + depth * sin(a) + h.
// Only the front half (a from 0 to 180 degrees) can be seen. Lines bunch up towards the left and
// right ends by themselves, the way they do on a real puck seen at an angle.
//
// The script replaces the element with id="knurling" in each file (adding it after the puck
// rim the first time), so it is safe to run again after changing the numbers below.

import { readFileSync, writeFileSync } from 'node:fs';

// The puck as drawn in the logo files (inside their puck group, before its transform)
const CX = 116.68124; // centre of the top face
const CY = 66.939584;
const RX = 39.6875; // half-width of the top face
const RY = 22.489584; // half-depth of the top face (it's tilted away from us)
const SIDE = 16.404166; // height of the edge

// The pattern
const GROOVES = 100; // grooves in each direction, all the way round
const TOP_LIP = 1.6; // smooth band left above and below the knurling
const BOTTOM_LIP = 1.6;
const STROKE = 0.24;
const COLOUR = '#5a5758'; // lighter than the black rim, like the ridges catching light
const STEPS = 6; // points per groove: they are only slightly curved, so a few are enough

const round = (n) => Math.round(n * 100) / 100; // 2 decimals keeps the file small
const point = (a, h) => [round(CX + RX * Math.cos(a)), round(CY + RY * Math.sin(a) + h)];

// Turning 1 unit down the edge moves 1 unit round it, so the grooves sit at 45 degrees
const twist = 1 / RX;
const top = TOP_LIP;
const bottom = SIDE - BOTTOM_LIP;
const spacing = (Math.PI * 2) / GROOVES;

const segments = [];
for (const direction of [1, -1]) {
  // Start some grooves off the visible half so ones slanting in from the sides are included
  const extra = Math.ceil(((bottom - top) * twist) / spacing);
  for (let i = -extra; i <= GROOVES / 2 + extra; i++) {
    const start = i * spacing + (direction === 1 ? 0 : spacing / 2);
    let current = [];
    for (let s = 0; s <= STEPS; s++) {
      const h = top + ((bottom - top) * s) / STEPS;
      const a = start + direction * (h - top) * twist;
      if (a >= 0 && a <= Math.PI) {
        current.push(point(a, h));
      } else if (current.length) {
        segments.push(current);
        current = [];
      }
    }
    if (current.length > 1) segments.push(current);
  }
}

// Each groove starts at its first point ("M x y") and then gives each next point as a short step
// from the one before ("l dx dy"), which takes fewer characters than full positions
const pair = ([x, y]) => `${x} ${y}`.replace(/(^| )(-?)0\./g, '$1$2.');
const d = segments
  .filter((pts) => pts.length > 1)
  .map((pts) => {
    const steps = pts.slice(1).map(([x, y], i) => pair([round(x - pts[i][0]), round(y - pts[i][1])]));
    return `M${pair(pts[0])}l${steps.join(' ')}`;
  })
  .join('');

// Fade the grooves towards the left and right ends, where the edge turns away from the light
const element =
  `<g id="knurling" inkscape:label="knurling (made by scripts/make-knurling.mjs)">` +
  `<defs><linearGradient id="knurl-fade" gradientUnits="userSpaceOnUse" x1="${round(CX - RX)}" x2="${round(CX + RX)}" y1="0" y2="0">` +
  `<stop offset="0" stop-color="${COLOUR}" stop-opacity="0.25"/>` +
  `<stop offset="0.4" stop-color="${COLOUR}" stop-opacity="1"/>` +
  `<stop offset="0.6" stop-color="${COLOUR}" stop-opacity="1"/>` +
  `<stop offset="1" stop-color="${COLOUR}" stop-opacity="0.25"/>` +
  `</linearGradient></defs>` +
  `<path fill="none" stroke="url(#knurl-fade)" stroke-width="${STROKE}" stroke-linecap="round" d="${d}"/></g>`;

function update(file, rimPattern, withInkscapeLabel) {
  let svg = readFileSync(file, 'utf8');
  const piece = withInkscapeLabel ? element : element.replace(/ inkscape:label="[^"]*"/, '');
  const existing = /<g id="knurling"[\s\S]*?<\/path><\/g>|<g id="knurling"[\s\S]*?\/><\/g>/;
  if (existing.test(svg)) {
    svg = svg.replace(existing, piece);
  } else {
    const rim = svg.match(rimPattern);
    if (!rim) throw new Error(`Couldn't find the puck rim in ${file}`);
    svg = svg.replace(rim[0], rim[0] + piece);
  }
  writeFileSync(file, svg);
  console.log(`Updated ${file}`);
}

update('sites/wpghockey/logo-inkscape.svg', /<path[^>]*inkscape:label="puck rim"\s*\/>/, true);
update('sites/wpghockey/public/logo.svg', /<path d="M76\.994 66\.94[^"]*"\/>/, false);
