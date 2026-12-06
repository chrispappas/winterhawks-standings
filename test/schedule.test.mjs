// Tests for worker/schedule.js against a trimmed copy of the real schedule page (test/schedule-page.html).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { groupScheduleRows, parseSchedule as parseFor, mergeSchedule, scheduleFromGames, scheduleDateTime } from '../worker/schedule.js';

const here = (p) => new URL(p, import.meta.url);
const page = readFileSync(here('./schedule-page.html'), 'utf8');
const seed = JSON.parse(readFileSync(here('./u15-a2-nbc-data.json')));
const DIVISION = 'U15 A2 - NBC';
const parseSchedule = (html, division = DIVISION) => parseFor(html, division);
seed.games = seed.games.filter((g) => typeof g.id === 'number'); // results-page games only; the seed also has schedule games

test('times without AM/PM are PM; "AM" means morning', () => {
  assert.equal(scheduleDateTime('2026/12/19', '2:50'), '2026-12-19T14:50');
  assert.equal(scheduleDateTime('2026/11/1', '12:50'), '2026-11-01T12:50');
  assert.equal(scheduleDateTime('2026/12/20', '9:25AM'), '2026-12-20T09:25');
  assert.equal(scheduleDateTime('2026/12/12', '12:01am'), '2026-12-12T00:01');
  assert.throws(() => scheduleDateTime('2026/12/20', 'TBD'), /Unrecognized/);
  assert.throws(() => scheduleDateTime('2026/13/20', '7:30'), /Invalid/);
});

test('real schedule page: one entry per game, our division only, no availability blocks', () => {
  const games = parseSchedule(page);
  assert.equal(games.length, 55);
  assert.ok(games.every((g) => g.home && g.visitor && !/unavail/i.test(g.arena)));
  // "U15 A2" (body contact) has its own Winterhawks White, playing teams that aren't in our division.
  assert.ok(!games.some((g) => g.home === 'Flyers Black' || g.visitor === 'Flyers Black'));
  const teams = new Set(games.flatMap((g) => [g.home, g.visitor]));
  assert.deepEqual([...teams].sort(), seed.standings.map((s) => s.team).sort());
  assert.deepEqual(games.find((g) => g.datetime.startsWith('2026-12-22')), {
    home: 'Kings', visitor: 'Winterhawks White', arena: 'St Norbert SW', datetime: '2026-12-22T18:30', comment: '',
  });
});

test('schedule agrees with every game on the results page', () => {
  const schedule = parseSchedule(page);
  for (const g of seed.games) {
    const s = schedule.find((x) => x.datetime === g.datetime && x.home === g.home && x.visitor === g.visitor);
    assert.ok(s, `results game ${g.datetime} ${g.home} v ${g.visitor} not in schedule`);
    assert.equal(s.arena, g.arena);
  }
});

test('merge adds only games the results page lacks, as unplayed', () => {
  const merged = mergeSchedule(seed.games, parseSchedule(page));
  assert.equal(merged.length, 55);
  for (const g of seed.games) assert.deepEqual(merged.find((m) => m.id === g.id), g, 'results games unchanged');
  const added = merged.filter((g) => String(g.id).startsWith('s-'));
  assert.equal(added.length, 19);
  assert.ok(added.every((g) => !g.played && g.home_score === null && g.visitor_score === null));
  assert.deepEqual(merged.map((g) => g.datetime), merged.map((g) => g.datetime).sort(), 'sorted by time');
  assert.equal(new Set(merged.map((g) => g.id)).size, merged.length, 'ids unique');
});

test('schedule-only games can be recovered from stored data and re-merged without duplicates', () => {
  const merged = mergeSchedule(seed.games, parseSchedule(page));
  const again = mergeSchedule(seed.games, scheduleFromGames(merged));
  assert.deepEqual(again, merged);
});

test('placeholder rows with no time are skipped', () => {
  const row = `<tr><td>${DIVISION}</td><td>Kings</td><td>1899/12/30</td><td></td><td></td><td>0</td><td>Kings</td><td>Bruins</td><td> </td><td> </td></tr>`;
  const withPlaceholder = page.replace('</tbody>', row + '</tbody>');
  assert.notEqual(withPlaceholder, page, 'test setup: expected a </tbody>');
  assert.deepEqual(parseSchedule(withPlaceholder), parseSchedule(page));
});

test('groupScheduleRows splits the page by division; each part parses to the same games', () => {
  const groups = groupScheduleRows(page);
  assert.deepEqual(Object.keys(groups).sort(), ['U15 A1 - NBC', 'U15 A2', 'U15 A2 - NBC']);
  assert.deepEqual(parseSchedule(groups[DIVISION]), parseSchedule(page));
  assert.ok(!groups[DIVISION].includes('>U15 A2<'), 'other divisions\' rows left out');
  assert.throws(() => groupScheduleRows('<html><body>Maintenance</body></html>'), /Schedule table not found/);
});

test('pages without the schedule or our division are rejected', () => {
  assert.throws(() => parseSchedule('<html><body>Maintenance</body></html>'), /Schedule table not found/);
  assert.throws(() => parseSchedule(page, 'U99 Z9'), /No U99 Z9 games found/);
});
