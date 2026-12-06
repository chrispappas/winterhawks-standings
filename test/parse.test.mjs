// Run: node test/parse.test.mjs
// Builds a page that mimics hockeywinnipeg.ca (same table headers, extra columns,
// the Standing List and Missing Scores tables) from the sample data, then checks
// the parser recovers exactly that data. Also checks that bad pages are rejected.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { parsePage } from '../worker/parse.js';

const here = (p) => new URL(p, import.meta.url);
const sample = {
  standings: JSON.parse(readFileSync(here('./sample-standings.json'))).standings,
  // The parser orders games by start time, then game ID (for games starting at the same minute).
  games: JSON.parse(readFileSync(here('./sample-games.json'))).games.sort((a, b) => a.datetime.localeCompare(b.datetime) || a.id - b.id),
};

const row = (cells, tag = 'td') => `<tr>${cells.map((c) => `<${tag}>${c}</${tag}>`).join('')}</tr>`;
const table = (head, rows) => `<table><thead>${row(head, 'th')}</thead><tbody>${rows.map((r) => row(r)).join('')}</tbody></table>`;

function siteDate(iso) {
  const [d, t] = iso.split('T');
  const [y, m, da] = d.split('-').map(Number);
  const [hh, mm] = t.split(':').map(Number);
  return `${da}/${m}/${y} ${hh}:${String(mm).padStart(2, '0')}`;
}

const standingList = table(['DDiv', 'League', 'Schedule Published Date', 'Link'], [
  ['U15 A2 - NBC', 'Hockey Winnipeg', 'Dec 20', 'https://www.hockeywinnipeg.ca/a2-u15-nbc'],
  ['U15 A2', 'Hockey Winnipeg', 'Dec 20', 'https://www.hockeywinnipeg.ca/a2-u15-standings'],
]);
const standings = table(
  ['Division', 'Team', 'GP', 'Wins', 'Loss', 'Ties', 'OTL', 'Points', 'GF', 'GA', 'Category', 'TAge', 'TSex', 'WinsWithinTies', 'StandingLineSeq', 'TeamReset', 'TLeague', 'Streak', 'Last 5', 'Last10Games'],
  sample.standings.map((s, i) => ['U15 A2 - NBC', s.team.replace('&', '&amp;'), s.gp, s.w, s.l, s.t, s.otl, s.pts, s.gf, s.ga, 'A', 15, 'M', 0, 97 + i, '', 'Hockey Winnipeg', s.streak, '', '']),
);
const results = table(
  ['Division', 'GameDivNumber', 'Home', 'Score', 'Visitor', 'Score', 'OTL', 'Arena', 'GameDate', 'Time', 'GameDateTime', 'Date', 'OrderID'],
  [...sample.games].reverse().map((g) => [
    'U15 A2 - NBC', g.game_no, g.home, g.home_score ?? '', g.visitor, g.visitor_score ?? '', '', g.arena, '5-Dec', '7:30', siteDate(g.datetime), '5/12/2026', g.id,
  ]),
);
const missing = table(
  ['GameDiv', 'GameDivNumber', 'Home', 'Score1', 'Visitor', 'Score2', 'ShootOutLoss', 'Arena', 'GameDate', 'GameTime', 'GameDateTime', 'Game Date', 'OrderID'],
  sample.games.filter((g) => !g.played).map((g) => ['U15 A2 - NBC', g.game_no, g.home, '', g.visitor, '', '', g.arena, '5-Dec', '7:30', siteDate(g.datetime), '5/12/2026', g.id]),
);
const page = `<html><body><h1>A2 U15 – NBC</h1>${standingList}<h3>A2 U15 NBC</h3>${standings}<h3>Game Results</h3>${results}<h3>Missing</h3>${missing}</body></html>`;
writeFileSync(here('./fixture.html'), page);

// 1. Round trip
const parsed = parsePage(page);
assert.deepEqual(parsed.standings, sample.standings.map(({ team, gp, w, l, t, otl, pts, gf, ga, streak }) => ({ team, gp, w, l, t, otl, pts, gf, ga, streak })));
assert.deepEqual(parsed.games, sample.games);
assert.equal(parsed.division, 'U15 A2 - NBC');
assert.deepEqual(parsed.warnings, []);
console.log(`ok  round trip: ${parsed.standings.length} teams, ${parsed.games.length} games (${parsed.games.filter((g) => !g.played).length} without scores)`);

// 2. Standings keep the site's order
assert.equal(parsed.standings[0].team, 'WJHA');
assert.equal(parsed.standings[3].team, 'Winterhawks White');
console.log('ok  standings keep the site order');

// 3. Missing Scores table is not mistaken for the results table
assert.equal(parsed.games.length, 36);
console.log('ok  Missing Scores table ignored');

// 4. Bad pages are rejected rather than producing empty data
assert.throws(() => parsePage('<html><body>Maintenance</body></html>'), /Standings table not found/);
assert.throws(() => parsePage(page.replace('29/11/2026 8:15', 'TBD')), /Unrecognized game date/);
assert.throws(() => parsePage(page.replace(/<td>31<\/td><td>11<\/td>/, '<td>x</td><td>11</td>')), /Expected a number/);
console.log('ok  bad pages rejected');

// 5. A page with standings but no results table is accepted, with has_results false
// (worker/refresh.js refuses it if the division had results before)
const standingsOnly = parsePage(`<html>${standings}</html>`);
assert.equal(standingsOnly.has_results, false);
assert.deepEqual(standingsOnly.games, []);
assert.equal(parsed.has_results, true);
console.log('ok  standings-only page accepted');

// 6. A team in results but missing from standings produces a warning, not a failure
// (the first "Kings" cell on the page is the one in the standings table)
const odd = parsePage(page.replace('<td>Kings</td>', '<td>Mystery</td>'));
assert.ok(odd.warnings.some((w) => w.includes('Kings')), 'expected a warning naming Kings');
console.log('ok  all tests passed');
