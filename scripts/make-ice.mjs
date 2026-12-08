// Draws the ice texture for the page background: src/assets/ice.svg (ice-texture in theme.css).
// Run with: node scripts/make-ice.mjs
//
// The tile is soft cloudy patches (SVG noise) plus a few hundred skate marks: thin curved
// strokes pointing every which way, like a sheet that has been skated on. The tile repeats,
// so every mark is drawn nine times (shifted by a tile each way) and the edges line up.
// The random numbers come from a fixed seed, so running it again gives the same picture;
// change SEED for a different one.

import { writeFileSync } from 'node:fs';

const TILE = 600; // px; the tile repeats across the page
const MARKS = 260;
const SEED = 7;

// Small seeded random number generator (mulberry32)
let state = SEED;
function random() {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (min, max) => min + random() * (max - min);
const round = (n) => Math.round(n * 10) / 10;

const marks = [];
for (let i = 0; i < MARKS; i++) {
  const x = between(0, TILE);
  const y = between(0, TILE);
  const angle = between(0, Math.PI * 2);
  // Mostly short marks, a few long sweeping ones
  const length = random() < 0.85 ? between(25, 140) : between(160, 340);
  // Skates carve arcs: bend the mark sideways by up to a quarter of its length
  const bend = between(-0.25, 0.25) * length;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const x2 = x + dx * length;
  const y2 = y + dy * length;
  const cx = x + (dx * length) / 2 - dy * bend;
  const cy = y + (dy * length) / 2 + dx * bend;
  // Most marks are white (fresh cuts catch the light); some are a faint blue-grey (older, filled in)
  const white = random() < 0.8;
  const stroke = white ? '#fff' : '#8fa6bd';
  const opacity = white ? between(0.35, 0.9) : between(0.12, 0.3);
  const width = between(0.4, 1.6);
  marks.push(
    `<path d="M${round(x)} ${round(y)}Q${round(cx)} ${round(cy)} ${round(x2)} ${round(y2)}" stroke="${stroke}" stroke-opacity="${round(opacity * 100) / 100}" stroke-width="${round(width)}"/>`,
  );
}

const copies = [];
for (const ox of [-TILE, 0, TILE]) {
  for (const oy of [-TILE, 0, TILE]) {
    copies.push(`<use href="#marks" x="${ox}" y="${oy}"/>`);
  }
}

const svg = `<!-- Ice texture for the page background. Made by scripts/make-ice.mjs; edit that and run it again rather than editing this file. -->
<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${TILE}" viewBox="0 0 ${TILE} ${TILE}">
<defs>
<filter id="cloud" x="0" y="0" width="100%" height="100%">
<feTurbulence type="fractalNoise" baseFrequency="0.005" numOctaves="4" seed="4" stitchTiles="stitch"/>
<feColorMatrix values="0 0 0 0 0.62 0 0 0 0 0.74 0 0 0 0 0.86 1.6 0 0 0 -0.75"/>
</filter>
<g id="marks" fill="none" stroke-linecap="round">
${marks.join('\n')}
</g>
</defs>
<rect width="100%" height="100%" filter="url(#cloud)"/>
${copies.join('\n')}
</svg>
`;

writeFileSync(new URL('../src/assets/ice.svg', import.meta.url), svg);
console.log(`Wrote src/assets/ice.svg (${MARKS} marks, ${(svg.length / 1024).toFixed(1)} KB)`);
