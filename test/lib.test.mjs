// Run: npm test   (uses Node's built-in test runner)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { formatDay, formatTime, formatUpdated, ordinal, winnipegNow } from '../src/lib/format.js';
import { isStale, recentForm, resultFor, scoresPublished, splitGames } from '../src/lib/games.js';
import { buildHash, chooseInitialLeague, groupLeagues, parseHash } from '../src/lib/leagues.js';
import { chooseInitialTeam, isOurTeam, shortTeamName, teamNames } from '../src/lib/teams.js';

const { games, standings } = JSON.parse(readFileSync(new URL('./u15-a2-nbc-data.json', import.meta.url)));
const byId = (id) => games.find((g) => g.id === id);

test('ordinal handles teens and the usual suffixes', () => {
  const got = [1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111].map(ordinal);
  assert.deepEqual(got, ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '101st', '111th']);
});

test('formatTime uses a 12-hour clock', () => {
  assert.equal(formatTime('2026-12-05T19:30'), '7:30pm');
  assert.equal(formatTime('2026-11-29T08:15'), '8:15am');
  assert.equal(formatTime('2026-12-05T00:05'), '12:05am');
  assert.equal(formatTime('2026-12-05T12:00'), '12:00pm');
});

test('formatUpdated shows Winnipeg time', () => {
  // Manitoba is UTC-5 all year.
  assert.equal(formatUpdated('2026-12-06T16:48:30Z'), 'Dec 6 at 11:48am');
  assert.equal(formatUpdated('2026-07-01T17:05:00Z'), 'Jul 1 at 12:05pm');
  assert.equal(formatUpdated('2026-12-07T03:30:00Z'), 'Dec 6 at 10:30pm'); // crosses midnight
});

test('formatDay gives weekday and short date', () => {
  assert.deepEqual(formatDay('2026-12-05T19:30'), { weekday: 'Sat', date: 'Dec 5' });
  assert.deepEqual(formatDay('2026-11-29T08:15'), { weekday: 'Sun', date: 'Nov 29' });
});

test('winnipegNow is UTC-5 all year', () => {
  assert.equal(winnipegNow(new Date('2026-12-06T16:46:00Z')), '2026-12-06T11:46');
  assert.equal(winnipegNow(new Date('2026-07-01T04:10:00Z')), '2026-06-30T23:10');
});

test('resultFor reads a game from either team\'s point of view', () => {
  const win = resultFor(byId(1412), 'Winterhawks White'); // White 11, Bruins 1 at home
  assert.deepEqual(win, { isHome: true, opponent: 'Bruins', us: 11, them: 1, outcome: 'W' });
  const loss = resultFor(byId(1412), 'Bruins');
  assert.deepEqual(loss, { isHome: false, opponent: 'Winterhawks White', us: 1, them: 11, outcome: 'L' });
  assert.equal(resultFor(byId(1408), 'Raiders').outcome, 'T'); // 5-5
  assert.equal(resultFor(byId(1416), 'Winterhawks White').outcome, null); // no score yet
});

test('splitGames separates upcoming, awaiting-score and played games', () => {
  const after = splitGames(games, 'Winterhawks White', '2026-12-06T10:46');
  // Upcoming games come from the schedule page (ids starting "s-"), soonest first.
  assert.deepEqual(after.upcoming.map((g) => g.datetime), ['2026-12-11T21:00', '2026-12-15T19:15', '2026-12-19T14:50', '2026-12-22T18:30']);
  assert.deepEqual(after.awaiting.map((g) => g.id), [1416]);
  assert.equal(after.played.length, 5);
  assert.equal(after.played[0].id, 1412, 'played games are newest first');

  const before = splitGames(games, 'Winterhawks White', '2026-12-05T18:00');
  assert.deepEqual(before.upcoming[0].id, 1416);
  assert.deepEqual(before.awaiting, []);
});

test('recentForm lists the last outcomes oldest first', () => {
  assert.deepEqual(recentForm(games, 'Winterhawks White'), ['W', 'W', 'W', 'W', 'W']);
  assert.deepEqual(recentForm(games, 'Winterhawks Blue'), ['W', 'L', 'W', 'T', 'L']);
  assert.deepEqual(recentForm(games, 'Winterhawks Blue', 2), ['T', 'L']);
});

test('isStale flips after 24 hours', () => {
  const updated = '2026-12-06T00:00:00Z';
  const at = (h) => new Date(updated).getTime() + h * 36e5;
  assert.equal(isStale(updated, at(23)), false);
  assert.equal(isStale(updated, at(25)), true);
  assert.equal(isStale(undefined, at(100)), false);
});

test('teamNames is alphabetical', () => {
  const names = teamNames(standings);
  assert.equal(names.length, 11);
  assert.equal(names[0], 'Bruins');
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));
});

test('chooseInitialTeam prefers link, then saved team, then the default team, then a Winterhawks team', () => {
  const teams = teamNames(standings);
  const defaultTeam = 'Winterhawks White';
  assert.equal(chooseInitialTeam(teams, { hash: 'kings', stored: 'Bruins', defaultTeam }), 'Kings');
  assert.equal(chooseInitialTeam(teams, { stored: 'Bruins', defaultTeam }), 'Bruins');
  assert.equal(chooseInitialTeam(teams, { defaultTeam }), 'Winterhawks White');
  assert.equal(chooseInitialTeam(teams, { hash: 'Nope', stored: 'Also nope', defaultTeam }), 'Winterhawks White');
  assert.equal(chooseInitialTeam(teams, {}), 'Winterhawks Blue', 'no default: first Winterhawks team');
  const noHawks = teams.filter((t) => !t.startsWith('Winterhawks'));
  assert.equal(chooseInitialTeam(noHawks, {}), 'Bruins', 'falls back to the first team');
});

test('only Winterhawks White in U15 A2 NBC gets the logo', () => {
  assert.equal(isOurTeam('u15-a2-nbc', 'Winterhawks White'), true);
  assert.equal(isOurTeam('u15-a2', 'Winterhawks White'), false, 'body-contact U15 A2 has a different White');
  assert.equal(isOurTeam('u15-a2-nbc', 'Winterhawks Blue'), false);
});

const leagues = JSON.parse(readFileSync(new URL('../public/leagues.json', import.meta.url))).leagues;

test('links carry the division and team', () => {
  assert.deepEqual(parseHash('#league=u15-a2&team=Winterhawks%20White'), { league: 'u15-a2', team: 'Winterhawks White' });
  assert.deepEqual(parseHash('#team=Kings'), { league: '', team: 'Kings' });
  assert.deepEqual(parseHash(''), { league: '', team: '' });
  assert.equal(buildHash({ league: 'u15-a2', team: 'Winterhawks White' }), '#league=u15-a2&team=Winterhawks%20White');
  assert.equal(buildHash({ league: 'u15-a2' }), '#league=u15-a2');
  const round = { league: 'u11-a1', team: 'Canucks-AW & Co' };
  assert.deepEqual(parseHash(buildHash(round)), round);
});

test('chooseInitialLeague prefers link, then saved, then U15 A2 NBC', () => {
  const none = { league: '', team: '' };
  assert.equal(chooseInitialLeague(leagues, { hash: { league: 'u11-a3', team: '' }, stored: 'u18-a1' }), 'u11-a3');
  assert.equal(chooseInitialLeague(leagues, { hash: none, stored: 'u18-a1' }), 'u18-a1');
  assert.equal(chooseInitialLeague(leagues, { hash: none }), 'u15-a2-nbc');
  assert.equal(chooseInitialLeague(leagues, { hash: { league: 'gone', team: '' }, stored: 'also-gone' }), 'u15-a2-nbc');
  // Links from before divisions existed only name a team; they were all for U15 A2 NBC.
  assert.equal(chooseInitialLeague(leagues, { hash: { league: '', team: 'Kings' }, stored: 'u18-a1' }), 'u15-a2-nbc');
});

test('groupLeagues groups by age, youngest first', () => {
  const groups = groupLeagues(leagues);
  assert.deepEqual(groups.map((g) => g.label), ['U9', 'U11', 'U13', 'U15', 'U18']);
  assert.equal(groups.reduce((n, g) => n + g.leagues.length, 0), leagues.length);
  const u15 = groups.find((g) => g.label === 'U15').leagues.map((l) => l.name);
  assert.deepEqual(u15, ['U15 A1', 'U15 A1 - NBC', 'U15 A2', 'U15 A2 - NBC', 'U15 Female A1', 'U15 Female A2']);
});

test('scoresPublished is false only when games were played but none has a score', () => {
  assert.equal(scoresPublished({ games, standings }), true);
  const unscored = games.map((g) => ({ ...g, played: false }));
  assert.equal(scoresPublished({ games: unscored, standings }), false);
  const preseason = standings.map((s) => ({ ...s, gp: 0 }));
  assert.equal(scoresPublished({ games: unscored, standings: preseason }), true, 'nothing played yet');
});

test('shortTeamName applies the narrow-screen rules', () => {
  assert.equal(shortTeamName('Winterhawks White'), 'WH White');
  assert.equal(shortTeamName('Winterhawks Blue'), 'WH Blue');
  assert.equal(shortTeamName('Kings'), 'Kings');
  assert.equal(shortTeamName('Canucks-DL', [{ from: 'Canucks', to: 'CNK' }]), 'CNK-DL');
});

test('sortStandings keeps the published rank and breaks ties by it', async () => {
  const { sortStandings, nextSort, DEFAULT_SORT } = await import('../src/lib/standings.js');
  const def = sortStandings(standings);
  assert.deepEqual(def.map((s) => s.team), standings.map((s) => s.team), 'default is the site order');
  assert.deepEqual(def.map((s) => s.rank), standings.map((_, i) => i + 1));

  const byGf = sortStandings(standings, { key: 'gf', dir: 'desc' });
  assert.equal(byGf[0].team, 'Winterhawks Blue'); // 44 GF
  assert.equal(byGf[0].rank, 5, 'rank stays the published place');
  // WJHA and Winterhawks White both have 31 GF: WJHA is placed higher on the site, so it comes first.
  assert.deepEqual(byGf.filter((s) => s.gf === 31).map((s) => s.team), ['WJHA', 'Winterhawks White']);

  const byTeam = sortStandings(standings, { key: 'team', dir: 'asc' });
  assert.deepEqual(byTeam.map((s) => s.team), [...standings.map((s) => s.team)].sort((a, b) => a.localeCompare(b)));

  assert.deepEqual(nextSort(DEFAULT_SORT, 'pts'), { key: 'pts', dir: 'desc' });
  assert.deepEqual(nextSort({ key: 'pts', dir: 'desc' }, 'pts'), { key: 'pts', dir: 'asc' });
  assert.deepEqual(nextSort({ key: 'pts', dir: 'asc' }, 'team'), { key: 'team', dir: 'asc' });
});

test('first tap on L or GA shows the best teams first', async () => {
  const { nextSort, DEFAULT_SORT } = await import('../src/lib/standings.js');
  assert.deepEqual(nextSort(DEFAULT_SORT, 'ga'), { key: 'ga', dir: 'asc' });
  assert.deepEqual(nextSort(DEFAULT_SORT, 'l'), { key: 'l', dir: 'asc' });
});

test('points percentage and the OTL column rule', async () => {
  const { pointsPct, formatPct, visibleColumns, sortStandings } = await import('../src/lib/standings.js');
  assert.equal(formatPct(pointsPct({ pts: 10, gp: 6 })), '.833');
  assert.equal(formatPct(pointsPct({ pts: 10, gp: 5 })), '1.000');
  assert.equal(formatPct(pointsPct({ pts: 0, gp: 7 })), '.000');
  assert.equal(formatPct(pointsPct({ pts: 0, gp: 0 })), '–');
  const byPct = sortStandings(standings, { key: 'pct', dir: 'desc' });
  // WJHA (12 pts / 6 GP) and Winterhawks White (10 / 5) are both 1.000; the site places WJHA higher.
  assert.deepEqual(byPct.slice(0, 2).map((s) => s.team), ['WJHA', 'Winterhawks White']);
  assert.ok(!visibleColumns(standings).includes('otl'), 'OTL hidden while every team has 0');
  assert.ok(visibleColumns(standings.map((s, i) => (i === 3 ? { ...s, otl: 1 } : s))).includes('otl'));
});

test('formatRecord: W-L-T, with OTL only when non-zero', async () => {
  const { formatRecord } = await import('../src/lib/standings.js');
  assert.equal(formatRecord({ w: 5, l: 0, t: 0, otl: 0 }), '5-0-0');
  assert.equal(formatRecord({ w: 3, l: 3, t: 1, otl: 2 }), '3-3-1-2');
});
