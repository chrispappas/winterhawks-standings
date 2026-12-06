// Parses a hockeywinnipeg.ca division page (standings + game results) into clean JSON.
// Tables are found by their header names (not position), so the page can
// reorder tabs or add columns without breaking us. If anything looks wrong
// this throws, and the caller keeps the previous good data.

const ENTITIES = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'" };

export function text(html) {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(?:nbsp|amp|lt|gt|quot|apos|#39);/g, (m) => ENTITIES[m])
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

export const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function extractTables(html) {
  const tables = [];
  for (const t of html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)) {
    const rows = [];
    for (const r of t[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
      const cells = [...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => text(c[1]));
      if (cells.length) rows.push(cells);
    }
    if (rows.length > 1) tables.push(rows);
  }
  return tables;
}

function int(value, label) {
  const n = parseInt(value, 10);
  if (!Number.isFinite(n)) throw new Error(`Expected a number for ${label}, got "${value}"`);
  return n;
}
const optInt = (value) => {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : 0;
};

function isStandingsHeader(h) {
  return ['team', 'gp', 'points', 'gf', 'ga'].every((k) => h.includes(k));
}

// Divisions name the results table's columns in one of two ways: Home / Score / Visitor / Score, or
// GameTeam1 / Score1 / GameTeam2 / Score2. Either way each team's score is the column right after it.
// The "Missing Scores" table uses Home / Score1 / Visitor / Score2, which matches neither.
const HOME = ['home', 'gameteam1'];
const VISITOR = ['visitor', 'gameteam2'];
function isGamesHeader(h) {
  if (h.includes('gameteam1') && h.includes('gameteam2')) return true;
  return h.includes('home') && h.includes('visitor') && h.filter((k) => k === 'score').length === 2;
}

const SITE_DATETIME = /^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2})$/;

// Usually "GameDateTime". One division's table has mislabelled headings, so fall back to the first column
// whose value looks like "5/12/2026 14:15".
function dateTimeColumn(h, firstRow) {
  const named = h.indexOf('gamedatetime');
  return named >= 0 ? named : firstRow.findIndex((v) => SITE_DATETIME.test(v));
}

export function parseStandings(rows) {
  const h = rows[0].map(norm);
  const c = (name) => h.indexOf(name);
  const out = [];
  for (const row of rows.slice(1)) {
    const team = row[c('team')];
    if (!team) continue;
    out.push({
      team,
      gp: int(row[c('gp')], `${team} GP`),
      w: int(row[c('wins')], `${team} wins`),
      l: int(row[c('loss')], `${team} losses`),
      t: optInt(row[c('ties')]),
      otl: optInt(row[c('otl')]),
      pts: int(row[c('points')], `${team} points`),
      gf: int(row[c('gf')], `${team} GF`),
      ga: int(row[c('ga')], `${team} GA`),
      streak: (c('streak') >= 0 && row[c('streak')]) || '',
    });
  }
  return out; // keeps the order the site publishes (its rank order)
}

function toIso(dateTime) {
  const m = SITE_DATETIME.exec(dateTime || '');
  if (!m) throw new Error(`Unrecognized game date/time "${dateTime}"`);
  const [, d, mo, y, hh, mm] = m.map(Number);
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || hh > 23 || mm > 59) throw new Error(`Invalid game date/time "${dateTime}"`);
  const p = (n) => String(n).padStart(2, '0');
  return `${y}-${p(mo)}-${p(d)}T${p(hh)}:${p(mm)}`;
}

export function parseGames(rows) {
  const h = rows[0].map(norm);
  const c = (name) => h.indexOf(name);
  const home = h.findIndex((k) => HOME.includes(k));
  const visitor = h.findIndex((k) => VISITOR.includes(k));
  const when = dateTimeColumn(h, rows[1]);
  const arena = c('arena') >= 0 ? c('arena') : c('gamearena');
  const out = [];
  rows.slice(1).forEach((row, i) => {
    if (!row[home] || !row[visitor]) return;
    const hs = row[home + 1];
    const vs = row[visitor + 1];
    const played = /^\d+$/.test(hs) && /^\d+$/.test(vs);
    // The results table's OTL column has been blank for every game so far, so its format is unknown;
    // keep whatever it says (only when non-empty) so overtime games can be handled once they appear.
    const otl = c('otl') >= 0 ? row[c('otl')] : '';
    out.push({
      id: optInt(row[c('orderid')]) || i + 1,
      game_no: optInt(row[c('gamedivnumber')]),
      home: row[home],
      home_score: played ? Number(hs) : null,
      visitor: row[visitor],
      visitor_score: played ? Number(vs) : null,
      arena: row[arena] || '',
      datetime: toIso(row[when]),
      played,
      ...(otl ? { otl } : {}),
    });
  });
  out.sort((a, b) => a.datetime.localeCompare(b.datetime) || a.id - b.id);
  return out;
}

/**
 * Some divisions publish standings but no game results (the results table is missing or empty). Those give
 * `has_results: false` and no games; the caller decides whether that's believable (see worker/refresh.js).
 */
export function parsePage(html) {
  const tables = extractTables(html);
  const sRows = tables.find((t) => isStandingsHeader(t[0].map(norm)));
  const gRows = tables.find((t) => isGamesHeader(t[0].map(norm)));
  if (!sRows) throw new Error('Standings table not found on page');

  const standings = parseStandings(sRows);
  const games = gRows ? parseGames(gRows) : [];
  if (standings.length < 2) throw new Error(`Only ${standings.length} teams in standings; refusing to use`);
  if (gRows && games.length < 1) throw new Error('No games found; refusing to use');

  const warnings = [];
  const known = new Set(standings.map((s) => s.team));
  for (const g of games) {
    for (const name of [g.home, g.visitor]) {
      if (!known.has(name)) warnings.push(`Team "${name}" is in game results but not in standings`);
    }
  }

  const divCol = sRows[0].map(norm).indexOf('division');
  const division = divCol >= 0 && sRows[1][divCol];
  if (!division) throw new Error('Division name not found in standings');
  return {
    division,
    has_results: Boolean(gRows),
    standings,
    games,
    warnings: [...new Set(warnings)],
  };
}
