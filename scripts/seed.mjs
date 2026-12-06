// Rebuilds the seed data in public/ (leagues.json and data/<id>.json) by running the Worker's refresh jobs
// here in Node against the live site. The seed is what the site serves until the Worker's first refresh,
// and what `npm run dev` shows.
//
//   npm run seed                 fetch every page (about 30, one per second)
//   npm run seed -- <folder>     also keep each downloaded page in <folder> and reuse it next time
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIRECTORY, refreshDirectory, refreshDivision } from '../worker/refresh.js';

const root = new URL('../public/', import.meta.url).pathname;
const cache = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchPage(url) {
  const cached = cache && join(cache, `${url.split('/').filter(Boolean).pop()}.html`);
  if (cached && existsSync(cached)) return readFileSync(cached, 'utf8');
  await sleep(1000); // be polite
  const res = await fetch(url, { headers: { 'User-Agent': 'winterhawks-standings seed script (parent-run mirror)' } });
  if (!res.ok) throw new Error(`${url} returned HTTP ${res.status}`);
  const html = await res.text();
  if (cached) writeFileSync(cached, html);
  return html;
}

// Schedules stay in memory; the index and division data become files in public/.
const memory = new Map();
const fileFor = (key) => (key === 'index' ? join(root, 'leagues.json') : key.startsWith('div:') ? join(root, 'data', `${key.slice(4)}.json`) : null);
const store = {
  async get(key) {
    return memory.get(key) ?? null;
  },
  async put(key, value) {
    memory.set(key, value);
    const file = fileFor(key);
    if (file) writeFileSync(file, JSON.stringify(JSON.parse(value), null, 1) + '\n');
  },
};

if (cache) mkdirSync(cache, { recursive: true });
rmSync(join(root, 'data'), { recursive: true, force: true });
mkdirSync(join(root, 'data'));

const deps = { store, fetchPage };
console.log(DIRECTORY, JSON.stringify(await refreshDirectory(deps)));
const { leagues } = JSON.parse(memory.get('index'));
let failed = 0;
for (const { id } of leagues) {
  try {
    const r = await refreshDivision(id, deps);
    console.log(id, `${r.teams} teams, ${r.games} games (${r.unplayed} unplayed)`, r.warnings.length ? r.warnings : '');
  } catch (e) {
    failed++;
    console.error(id, 'FAILED:', e.message);
  }
}
if (failed) process.exitCode = 1;
