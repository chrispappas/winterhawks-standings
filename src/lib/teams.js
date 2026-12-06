import { DEFAULT_TEAM } from './constants.js';

/** Team names for the picker, alphabetical. */
export function teamNames(standings) {
  return standings.map((s) => s.team).sort((a, b) => a.localeCompare(b));
}

/**
 * Which team to show first. Order of preference:
 * the team in the link (#team=Kings), the team remembered on this device, the default team,
 * then the first team in the list. Matching ignores upper/lower case.
 */
export function chooseInitialTeam(teams, { hash = '', stored = '' } = {}) {
  for (const wanted of [hash, stored, DEFAULT_TEAM]) {
    const match = wanted && teams.find((t) => t.toLowerCase() === wanted.toLowerCase());
    if (match) return match;
  }
  return teams[0];
}
