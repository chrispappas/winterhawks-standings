/** Reads "#league=u15-a2-nbc&team=Kings" into { league, team } (missing parts are ''). */
export function parseHash(hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return { league: params.get('league') || '', team: params.get('team') || '' };
}

/** The opposite of parseHash. Spaces become %20 rather than +, which reads better in a shared link. */
export function buildHash({ league, team }) {
  const parts = [['league', league], ['team', team]].filter(([, v]) => v);
  return '#' + parts.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
}

/** Which division to show first: the one in the link, the one remembered on this device, then the first. */
export function chooseInitialLeague(leagues, { hash = { league: '', team: '' }, stored = '' } = {}) {
  const ids = leagues.map((l) => l.id);
  for (const wanted of [hash.league, stored]) {
    const match = wanted && ids.find((id) => id === wanted.toLowerCase());
    if (match) return match;
  }
  return ids[0];
}

/** Divisions grouped by age for the picker, keeping the given order: [{ label: "U15", leagues: [...] }]. */
export function groupLeagues(leagues) {
  const groups = [];
  for (const league of leagues) {
    const label = /^U\d+/i.exec(league.name)?.[0].toUpperCase() || 'Other';
    const group = groups.find((g) => g.label === label);
    if (group) group.leagues.push(league);
    else groups.push({ label, leagues: [league] });
  }
  return groups;
}
