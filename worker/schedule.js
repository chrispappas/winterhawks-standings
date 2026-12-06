// Parses the hockeywinnipeg.ca "A Male Team Schedules" page and merges its games into the results data.
//
// The page renders every division's schedule (3,000+ rows, ~1 MB) into one table; the "Select Division"
// dropdown and CSV button only filter and export it in the browser. Parsing every row costs ~20 ms of CPU,
// so rows are first narrowed to our division with a plain string search (~1 ms).
//
// Like parse.js, anything unexpected throws, and the caller keeps the previous good data.
import { text, norm } from './parse.js';

export const DIVISION = 'U15 A2 - NBC';
const REQUIRED = ['division', 'date', 'time', 'arena', 'home', 'visitor'];

const cells = (rowHtml) => [...rowHtml.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => text(c[1]));
const p2 = (n) => String(n).padStart(2, '0');

// Dates are "2026/12/13". Times have no AM/PM unless it's morning: "7:30" is 7:30 PM, "9:25AM" is 9:25 AM.
// (Checked against every game that is also on the results page, which has 24-hour times.)
export function scheduleDateTime(date, time) {
  const d = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(date || '');
  const t = /^(\d{1,2}):(\d{2})\s*(am|pm)?$/i.exec(time || '');
  if (!d || !t) throw new Error(`Unrecognized schedule date/time "${date} ${time}"`);
  const [, y, mo, day] = d.map(Number);
  let h = Number(t[1]);
  const mm = Number(t[2]);
  const pm = (t[3] || 'pm').toLowerCase() === 'pm';
  if (mo < 1 || mo > 12 || day < 1 || day > 31 || h < 1 || h > 12 || mm > 59) {
    throw new Error(`Invalid schedule date/time "${date} ${time}"`);
  }
  if (h === 12) h = pm ? 12 : 0;
  else if (pm) h += 12;
  return `${y}-${p2(mo)}-${p2(day)}T${p2(h)}:${p2(mm)}`;
}

/**
 * Returns our division's games, one entry per game, soonest first:
 * [{ home, visitor, arena, datetime, comment }]
 */
export function parseSchedule(html, division = DIVISION) {
  const chunks = html.split(/<tr\b/i);
  const headerChunk = chunks.find((c) => /<th\b/i.test(c) && REQUIRED.every((k) => cells(c).map(norm).includes(k)));
  if (!headerChunk) throw new Error('Schedule table not found on page');
  const h = cells(headerChunk).map(norm);
  const col = Object.fromEntries([...REQUIRED, 'comment'].map((k) => [k, h.indexOf(k)]));

  const games = new Map();
  for (const chunk of chunks) {
    if (!chunk.includes(`>${division}<`)) continue; // cheap pre-filter; exact check below
    const row = cells(chunk);
    if (row[col.division] !== division) continue;
    const home = row[col.home];
    const visitor = row[col.visitor];
    // Rows without both teams are team availability blocks ("Unavail Start" / "Unavail End"), not games.
    if (!home || !visitor || /^unavail/i.test(row[col.arena])) continue;
    const datetime = scheduleDateTime(row[col.date], row[col.time]);
    // Each game is listed once under each team; keep one.
    games.set(`${datetime}|${home}|${visitor}`, {
      home,
      visitor,
      arena: row[col.arena] || '',
      datetime,
      comment: (col.comment >= 0 && row[col.comment]) || '',
    });
  }
  if (!games.size) throw new Error(`No ${division} games found in schedule; refusing to use`);
  return [...games.values()].sort((a, b) => a.datetime.localeCompare(b.datetime));
}

const sameGame = (a, b) => a.datetime.slice(0, 10) === b.datetime.slice(0, 10) && a.home === b.home && a.visitor === b.visitor;

/**
 * Adds schedule games that aren't on the results page yet (matched by date, home and visitor) as unplayed games.
 * The results page stays the source of truth for any game it lists. Schedule-only games get an id starting
 * with "s-" so they can be recognised later.
 */
export function mergeSchedule(games, schedule) {
  const extra = schedule
    .filter((s) => !games.some((g) => sameGame(g, s)))
    .map((s) => ({
      id: `s-${s.datetime}-${norm(s.home)}-${norm(s.visitor)}`,
      game_no: null,
      home: s.home,
      home_score: null,
      visitor: s.visitor,
      visitor_score: null,
      arena: s.arena,
      datetime: s.datetime,
      played: false,
      ...(s.comment ? { comment: s.comment } : {}),
    }));
  return [...games, ...extra].sort((a, b) => a.datetime.localeCompare(b.datetime));
}

/** Schedule-only games from a previous refresh, in schedule shape, for reuse when the schedule page fails. */
export function scheduleFromGames(games) {
  return games
    .filter((g) => typeof g.id === 'string' && g.id.startsWith('s-'))
    .map(({ home, visitor, arena, datetime, comment = '' }) => ({ home, visitor, arena, datetime, comment }));
}
