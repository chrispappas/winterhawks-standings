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
  gf: { label: 'GF', firstDir: 'desc' },
  ga: { label: 'GA', firstDir: 'asc' }, // fewest goals against first
};

export const DEFAULT_SORT = { key: 'rank', dir: 'asc' };

/**
 * Returns the standings with a `rank` (1 = top of the site's list), sorted by `key` in `dir`.
 * Ties keep the site's order, so the better-placed team comes first.
 */
export function sortStandings(standings, { key, dir } = DEFAULT_SORT) {
  const ranked = standings.map((s, i) => ({ ...s, rank: i + 1 }));
  const sign = dir === 'desc' ? -1 : 1;
  const compare = key === 'team' ? (a, b) => a.team.localeCompare(b.team) : (a, b) => a[key] - b[key];
  return ranked.sort((a, b) => sign * compare(a, b) || a.rank - b.rank);
}

/** The sort after tapping a column heading: a new column starts in its natural direction, the same one flips. */
export function nextSort(current, key) {
  if (current.key !== key) return { key, dir: SORT_COLUMNS[key].firstDir };
  return { key, dir: current.dir === 'asc' ? 'desc' : 'asc' };
}
