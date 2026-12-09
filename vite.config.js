import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITES } from './sites/index.js';

// The site is the Vite "mode": `vite --mode wpghockey`. There's one site now (sites/index.js), but the setup
// still allows more.
// Each site has sites/<name>/config.js (imported in the app as "@site") and sites/<name>/public/ (logo, icons,
// manifest, seed data), and builds into dist/<name>/.
export default defineConfig(async ({ mode }) => {
  if (!SITES.includes(mode)) throw new Error(`Choose a site with --mode ${SITES.join(' or --mode ')}`);
  const dir = fileURLToPath(new URL(`./sites/${mode}/`, import.meta.url));
  const site = (await import(pathToFileURL(`${dir}config.js`).href)).default; // absolute: Vite bundles this file

  return {
    plugins: [react(), { name: 'site-title', transformIndexHtml: (html) => html.replaceAll('%SITE_TITLE%', site.title).replaceAll('%APP_NAME%', site.appName) }],
    resolve: { alias: { '@site': `${dir}config.js` } },
    publicDir: `${dir}public`,
    build: { outDir: `dist/${mode}`, emptyOutDir: true },
  };
});
