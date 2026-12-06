import { SHORT_NAME_RULES } from './constants.js';
import { slugify } from './route.js';

/** The name to show on narrow screens: "Winterhawks Blue" -> "WH Blue". Unchanged if no rule matches. */
export function shortTeamName(name, rules = SHORT_NAME_RULES) {
  return rules.reduce((n, { from, to }) => n.replaceAll(from, to), name);
}

/** Team names for the picker, alphabetical. */
export function teamNames(standings) {
  return standings.map((s) => s.team).sort((a, b) => a.localeCompare(b));
}

/**
 * Which team to show: the one in the address (a slug, "winterhawks-white"), the one remembered on this device
 * (a name), the site's default, then the first team in the list. All are compared as slugs, so case and
 * punctuation don't matter.
 */
export function chooseTeam(teams, { fromPath = '', stored = '', fallback = '' } = {}) {
  for (const wanted of [fromPath, stored, fallback]) {
    const match = wanted && teams.find((t) => slugify(t) === slugify(wanted));
    if (match) return match;
  }
  return teams[0];
}
