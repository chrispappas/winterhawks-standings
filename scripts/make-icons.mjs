// Draws the tab and home-screen icons from the header logo: the puck centred on a navy square.
// Run with: npm run icons (after changing sites/wpghockey/public/logo.svg)
//
// Uses sharp, which is already installed with Wrangler (no extra package). The puck is about
// 74% of the icon's width. The 32px tab icon is a plain puck, larger, with no lettering or leaf:
// they turn to mush at that size.

import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const DIR = 'sites/wpghockey/public';
const NAVY = '#295882'; // brand navy (--brand-navy in theme.css)

const logo = readFileSync(`${DIR}/logo.svg`, 'utf8');
// The logo without the white "WPG HKY" (fill #fff) and the red leaf (fill #df262a)
const plainPuck = logo.replace(/<path fill="#(fff|df262a)"[^>]*\/>/g, '');
if (plainPuck === logo) throw new Error('Could not find the lettering and leaf in logo.svg');

const ICONS = [
  { file: 'favicon-32.png', size: 32, puck: 0.94, svg: plainPuck },
  { file: 'apple-touch-icon.png', size: 180, puck: 0.74, svg: logo },
  { file: 'icon-192.png', size: 192, puck: 0.74, svg: logo },
  { file: 'icon-512.png', size: 512, puck: 0.74, svg: logo },
];

for (const { file, size, puck, svg } of ICONS) {
  const image = await sharp(Buffer.from(svg), { density: 1200 })
    .resize({ width: Math.round(size * puck) })
    .png()
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: NAVY } })
    .composite([{ input: image, gravity: 'centre' }])
    .png({ compressionLevel: 9, palette: true })
    .toFile(`${DIR}/${file}`);
  console.log(`${file} (${size}×${size})`);
}
