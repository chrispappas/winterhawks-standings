import { CLUB, OUR_TEAM, SHORT_NAME_RULES } from './constants.js';

/** The name to show on narrow screens: "Winterhawks Blue" -> "WH Blue". Unchanged if no rule matches. */
export function shortTeamName(name, rules = SHORT_NAME_RULES) {
  return rules.reduce((n, { from, to }) => n.replaceAll(from, to), name);
}

/** Team names for the picker, alphabetical. */
export function teamNames(standings) {
  return standings.map((s) => s.team).sort((a, b) => a.localeCompare(b));
}

/**
 * Which team to show first. Order of preference:
 * the team in the link (#team=Kings), the team remembered on this device, the division's default team,
 * the first Winterhawks team (CLUB), then the first team in the list. Matching ignores upper/lower case.
 */
export function chooseInitialTeam(teams, { hash = '', stored = '', defaultTeam = '' } = {}) {
  for (const wanted of [hash, stored, defaultTeam]) {
    const match = wanted && teams.find((t) => t.toLowerCase() === wanted.toLowerCase());
    if (match) return match;
  }
  return teams.find((t) => t.startsWith(CLUB)) || teams[0];
}

/** True for the team that gets the logo in the standings. */
export function isOurTeam(league, team) {
  return league === OUR_TEAM.league && team === OUR_TEAM.team;
}
