// Sorting for the standings table. Rank is always the place Hockey Winnipeg publishes, whatever the sort.

/** Columns that can be sorted, and which direction a first tap sorts (best teams first). */
export const SORT_COLUMNS = {
  rank: { label: '#', firstDir: 'asc' },
  team: { label: 'Team', firstDir: 'asc' },
  gp: { label: 'GP', firstDir: 'desc' },
  w: { label: 'W', firstDir: 'desc' },
  l: { label: 'L', firstDir: 'asc' }, // fewest losses first
  t: { label: 'T', firstDir: 'desc' },
  otl: { label: 'OTL', firstDir: 'desc' },
  pts: { label: 'PTS', firstDir: 'desc' },
  pct: { label: 'P%', firstDir: 'desc' }, // share of available points: PTS / (2 × GP)
  gf: { label: 'GF', firstDir: 'desc' },
  ga: { label: 'GA', firstDir: 'asc' }, // fewest goals against first
};

export const DEFAULT_SORT = { key: 'rank', dir: 'asc' };

/**
 * Returns the standings with a `rank` (1 = top of the site's list), sorted by `key` in `dir`.
 * Ties keep the site's order, so the better-placed team comes first.
 */
export function sortStandings(standings, { key, dir } = DEFAULT_SORT) {
  const ranked = standings.map((s, i) => ({ ...s, rank: i + 1, pct: pointsPct(s) }));
  const sign = dir === 'desc' ? -1 : 1;
  const compare = key === 'team' ? (a, b) => a.team.localeCompare(b.team) : (a, b) => a[key] - b[key];
  return ranked.sort((a, b) => sign * compare(a, b) || a.rank - b.rank);
}

/** Points percentage: points earned out of the points available (2 per game). -1 before any games, so it sorts last. */
export function pointsPct({ pts, gp }) {
  return gp > 0 ? pts / (2 * gp) : -1;
}

/** ".833", "1.000", or "–" before any games (the usual hockey standings style). */
export function formatPct(pct) {
  if (pct < 0) return '–';
  return pct.toFixed(3).replace(/^0/, '');
}

/** Columns to show: OTL only once some team has an overtime loss. */
export function visibleColumns(standings) {
  const showOtl = standings.some((s) => s.otl > 0);
  return Object.keys(SORT_COLUMNS).filter((key) => key !== 'otl' || showOtl);
}

/** The sort after tapping a column heading: a new column starts in its natural direction, the same one flips. */
export function nextSort(current, key) {
  if (current.key !== key) return { key, dir: SORT_COLUMNS[key].firstDir };
  return { key, dir: current.dir === 'asc' ? 'desc' : 'asc' };
}

/** "5-0-0" (W-L-T), with OTL added as a fourth number only once the team has one. */
export function formatRecord({ w, l, t, otl }) {
  return [w, l, t, ...(otl > 0 ? [otl] : [])].join('-');
}
