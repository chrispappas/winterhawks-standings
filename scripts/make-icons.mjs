// Draws the tab and home-screen icons from the header logo, and the 1200×630 link-preview image (share.png)
// shown when someone shares the site on Facebook, X, WhatsApp etc.
// Run with: npm run icons (after changing sites/wpghockey/public/logo.svg or the site config's `share` text)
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
// - favicon-32.png: the puck without its leaf or lettering (they'd turn to mush at that size), with the
//   logo's "WPG HKY" laid over it, nearly as wide as the icon, outlined in black so the letters stay crisp
//   where they hang over the navy.
//
// The preview image's text is drawn with Roboto (the site font) if this computer has it installed, else
// Roboto Condensed, else any sans-serif font, so the result can differ a little between computers.

import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import site from '../sites/wpghockey/config.js';

const DIR = 'sites/wpghockey/public';
const NAVY = '#295882'; // brand colours (theme.css)
const RED = '#DF262A';
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

const logo = readFileSync(`${DIR}/logo.svg`, 'utf8');
// The logo without the white "WPG HKY" (fill #fff) and the red leaf (fill #df262a)
const plainPuck = logo.replace(/<path fill="#(fff|df262a)"[^>]*\/>/g, '');
if (plainPuck === logo) throw new Error('Could not find the lettering and leaf in logo.svg');

// Just the "WPG HKY" lettering, with a black outline behind it, for the favicon
const lettering = logo.match(/<path fill="#fff"[^>]*\/>/)[0];
const outlinedLettering =
  logo.match(/<svg[^>]*>/)[0] +
  lettering.replace(
    'fill="#fff"',
    'fill="#fff" stroke="#201e1f" stroke-width="3" stroke-linejoin="round" paint-order="stroke"',
  ) +
  '</svg>';

// puck = the puck's width as a share of the icon's width; letters = the same for the lettering laid on top
const ICONS = [
  { file: 'favicon-32.png', size: 32, puck: 0.94, svg: plainPuck, background: NAVY, letters: 0.94 },
  { file: 'apple-touch-icon.png', size: 180, puck: 0.74, svg: logo, background: NAVY },
  { file: 'icon-192.png', size: 192, puck: 0.96, svg: logo, background: CLEAR },
  { file: 'icon-512.png', size: 512, puck: 0.96, svg: logo, background: CLEAR },
  { file: 'icon-maskable-192.png', size: 192, puck: 0.68, svg: logo, background: NAVY },
  { file: 'icon-maskable-512.png', size: 512, puck: 0.68, svg: logo, background: NAVY },
];

for (const { file, size, puck, svg, background, letters } of ICONS) {
  const image = await sharp(Buffer.from(svg), { density: 1200 })
    .resize({ width: Math.round(size * puck) })
    .png()
    .toBuffer();
  const layers = [{ input: image, gravity: 'centre' }];
  if (letters) {
    // trim() crops away the empty space around the letters so they can be sized by their own width
    const text = await sharp(Buffer.from(outlinedLettering), { density: 2400 })
      .trim({ threshold: 1 })
      .resize({ width: Math.round(size * letters) })
      .png()
      .toBuffer();
    layers.push({ input: text, gravity: 'centre' });
  }
  await sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite(layers)
    .png({ compressionLevel: 9, palette: true })
    .toFile(`${DIR}/${file}`);
  console.log(`${file} (${size}×${size})`);
}

// The link-preview image: navy like the site header, the puck on the left, the site name on the right, and a
// red stripe over a white band with the address on the left and "All U9 to U18 A Teams" on the right, like the
// header's stripe.
const W = 1200;
const H = 630;
const FONT = "Roboto, 'Roboto Condensed', sans-serif";
const host = new URL(site.share.url).host;
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// The site config's tagline, on two lines: "Every Hockey Winnipeg A division:" / "standings, scores, upcoming games"
const colon = site.tagline.indexOf(': ');
if (colon < 0) throw new Error('The site config tagline needs a ": " to split it onto two lines');
const taglineLines = [site.tagline.slice(0, colon + 1), site.tagline.slice(colon + 2)];
const card = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="${NAVY}"/>
  <rect y="508" width="${W}" height="14" fill="${RED}"/>
  <rect y="522" width="${W}" height="${H - 522}" fill="#fff"/>
  <g font-family="${FONT}" fill="#fff">
    <text x="520" y="215" font-size="88" font-weight="700">Winnipeg hockey</text>
    <text x="520" y="315" font-size="88" font-weight="700">standings</text>
    <text x="522" y="395" font-size="34" font-weight="400" opacity="0.9">${escape(taglineLines[0])}</text>
    <text x="522" y="440" font-size="34" font-weight="400" opacity="0.9">${escape(taglineLines[1])}</text>
  </g>
  <g font-family="${FONT}" fill="${NAVY}">
    <text x="80" y="591" font-size="44" font-weight="700">${escape(host)}</text>
    <text x="${W - 80}" y="591" font-size="44" font-weight="400" text-anchor="end">All U9 to U18 A Teams</text>
  </g>
</svg>`;
const puck = await sharp(Buffer.from(logo), { density: 1200 }).resize({ width: 380 }).png().toBuffer();
await sharp(Buffer.from(card))
  .composite([{ input: puck, left: 80, top: 254 - Math.round((380 * 77.333) / 100 / 2) }])
  .png({ compressionLevel: 9, palette: true })
  .toFile(`${DIR}/share.png`);
console.log(`share.png (${W}×${H})`);
