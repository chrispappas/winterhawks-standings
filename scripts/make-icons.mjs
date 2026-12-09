// Draws the tab and home-screen icons from the header logo.
// Run with: npm run icons (after changing sites/wpghockey/public/logo.svg)
//
// Uses sharp, which is already installed with Wrangler (no extra package).
//
// - icon-*.png ("any" in the manifest): the puck alone on a transparent background, for computers and
//   anywhere the icon isn't cropped to a shape.
// - icon-maskable-*.png ("maskable"): the puck on navy that fills the whole square. Android crops it to a
//   circle (or its own shape), so the navy fills the shape edge to edge instead of the icon sitting shrunk on
//   a white circle. The puck stays inside the middle 80% circle, which every Android shape keeps.
// - apple-touch-icon.png: iPhones and iPads don't allow transparency (they'd fill it with black), so it's the
//   puck on navy; iOS rounds the corners itself.
// - favicon-32.png: a plain puck, larger, with no lettering or leaf: they turn to mush at that size.

import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const DIR = 'sites/wpghockey/public';
const NAVY = '#295882'; // brand navy (--brand-navy in theme.css)
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

const logo = readFileSync(`${DIR}/logo.svg`, 'utf8');
// The logo without the white "WPG HKY" (fill #fff) and the red leaf (fill #df262a)
const plainPuck = logo.replace(/<path fill="#(fff|df262a)"[^>]*\/>/g, '');
if (plainPuck === logo) throw new Error('Could not find the lettering and leaf in logo.svg');

// puck = the puck's width as a share of the icon's width
const ICONS = [
  { file: 'favicon-32.png', size: 32, puck: 0.94, svg: plainPuck, background: NAVY },
  { file: 'apple-touch-icon.png', size: 180, puck: 0.74, svg: logo, background: NAVY },
  { file: 'icon-192.png', size: 192, puck: 0.96, svg: logo, background: CLEAR },
  { file: 'icon-512.png', size: 512, puck: 0.96, svg: logo, background: CLEAR },
  { file: 'icon-maskable-192.png', size: 192, puck: 0.68, svg: logo, background: NAVY },
  { file: 'icon-maskable-512.png', size: 512, puck: 0.68, svg: logo, background: NAVY },
];

for (const { file, size, puck, svg, background } of ICONS) {
  const image = await sharp(Buffer.from(svg), { density: 1200 })
    .resize({ width: Math.round(size * puck) })
    .png()
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: image, gravity: 'centre' }])
    .png({ compressionLevel: 9, palette: true })
    .toFile(`${DIR}/${file}`);
  console.log(`${file} (${size}×${size})`);
}
