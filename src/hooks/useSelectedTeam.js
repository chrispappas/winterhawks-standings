import { useCallback, useState } from 'react';
import { DEFAULT_LEAGUE, DEFAULT_TEAM } from '../lib/constants.js';
import { parseHash } from '../lib/leagues.js';
import { chooseInitialTeam } from '../lib/teams.js';
import { readStored, store, updateLink } from './storage.js';

// Each division remembers its own team. Before there were divisions, the team was saved as plain "team".
const storageKey = (league) => `team:${league}`;

function initialTeam(teams, league) {
  const hash = parseHash(window.location.hash);
  const linkIsForThisLeague = hash.league ? hash.league === league : league === DEFAULT_LEAGUE;
  const isDefault = league === DEFAULT_LEAGUE;
  return chooseInitialTeam(teams, {
    hash: linkIsForThisLeague ? hash.team : '',
    stored: readStored(storageKey(league)) || (isDefault ? readStored('team') : ''),
    defaultTeam: isDefault ? DEFAULT_TEAM : '',
  });
}

/** The selected team in `league`, remembered in the link and on this device. Returns [team, selectTeam]. */
export function useSelectedTeam(teams, league) {
  const [team, setTeam] = useState(() => initialTeam(teams, league));

  const selectTeam = useCallback(
    (name) => {
      setTeam(name);
      store(storageKey(league), name);
      updateLink({ league, team: name });
    },
    [league],
  );

  return [team, selectTeam];
}
