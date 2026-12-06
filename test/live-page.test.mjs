// Parses a saved copy of the real hockeywinnipeg.ca page (downloaded Dec 6, 2026; scripts,
// styles and comments removed) and checks it gives the same data as test/u15-a2-nbc-data.json.
// If the site changes shape, save a fresh copy as test/live-page.html and update this test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parsePage } from '../worker/parse.js';

const here = (p) => new URL(p, import.meta.url);

test('real Hockey Winnipeg page parses to the seed data', () => {
  const parsed = parsePage(readFileSync(here('./live-page.html'), 'utf8'));
  const seed = JSON.parse(readFileSync(here('./u15-a2-nbc-data.json')));
  const standings = seed.standings;
  const games = seed.games.filter((g) => typeof g.id === 'number'); // results-page games only

  assert.deepEqual(parsed.warnings, []);
  assert.equal(parsed.division, 'U15 A2 - NBC');
  assert.equal(parsed.has_results, true);
  assert.deepEqual(parsed.standings, standings);
  assert.deepEqual(parsed.games, games);
});

test('a game\'s OTL value is kept when the site fills it in', () => {
  const html = readFileSync(here('./live-page.html'), 'utf8');
  // Fill the OTL cell (right after the visitor score) of a game where Winterhawks White is the visitor.
  const filled = html.replace(/(<td>Winterhawks White<\/td>\s*<td>\d+<\/td>\s*<td>)(\s*)(<\/td>)/, '$1OT$3');
  assert.notEqual(filled, html, 'test setup: expected to fill an OTL cell');
  const games = parsePage(filled).games;
  assert.equal(games.filter((g) => g.otl === 'OT').length, 1);
  assert.ok(parsePage(html).games.every((g) => !('otl' in g)), 'blank OTL cells add nothing');
});
