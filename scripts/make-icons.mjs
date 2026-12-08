// Draws the tab and home-screen icons from the header logo: the puck centred on a navy square.
// Run with: npm run icons (after changing sites/wpghockey/public/logo.svg)
//
// Uses sharp, which is already installed with Wrangler (no extra package). The puck is about
// 74% of the icon's width, and larger in the 32px tab icon so it still reads at that size.

import sharp from 'sharp';

const DIR = 'sites/wpghockey/public';
const NAVY = '#295882'; // brand navy (--brand-navy in theme.css)

const ICONS = [
  { file: 'favicon-32.png', size: 32, puck: 0.96 },
  { file: 'apple-touch-icon.png', size: 180, puck: 0.74 },
  { file: 'icon-192.png', size: 192, puck: 0.74 },
  { file: 'icon-512.png', size: 512, puck: 0.74 },
];

for (const { file, size, puck } of ICONS) {
  const logo = await sharp(`${DIR}/logo.svg`, { density: 1200 })
    .resize({ width: Math.round(size * puck) })
    .png()
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: NAVY } })
    .composite([{ input: logo, gravity: 'centre' }])
    .png({ compressionLevel: 9, palette: true })
    .toFile(`${DIR}/${file}`);
  console.log(`${file} (${size}×${size})`);
}
