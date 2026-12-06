// Parses a saved copy of the real hockeywinnipeg.ca page (downloaded Dec 6, 2026; scripts,
// styles and comments removed) and checks it gives the same data as the seed public/data.json.
// If the site changes shape, save a fresh copy as test/live-page.html and update this test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parsePage } from '../worker/parse.js';

const here = (p) => new URL(p, import.meta.url);

test('real Hockey Winnipeg page parses to the seed data', () => {
  const parsed = parsePage(readFileSync(here('./live-page.html'), 'utf8'));
  const seed = JSON.parse(readFileSync(here('../public/data.json')));
  const standings = seed.standings;
  const games = seed.games.filter((g) => typeof g.id === 'number'); // results-page games only

  assert.deepEqual(parsed.warnings, []);
  assert.deepEqual(parsed.standings, standings);
  assert.deepEqual(parsed.games, games);
});
