import { slugify } from './route.js';

/** Which division to show: the one in the address, the one remembered on this device, the site's default, then the first. */
export function chooseLeague(leagues, { fromPath = '', stored = '', fallback = '' } = {}) {
  const ids = leagues.map((l) => l.id);
  for (const wanted of [fromPath, stored, fallback]) {
    const match = wanted && ids.find((id) => id === slugify(wanted));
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
