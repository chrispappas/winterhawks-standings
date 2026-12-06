import { useCallback, useState } from 'react';
import { parseHash } from '../lib/leagues.js';
import { chooseInitialTeam } from '../lib/teams.js';
import { readStored, store, updateLink } from './storage.js';

// Each division remembers its own team.
const storageKey = (league) => `team:${league}`;

function initialTeam(teams, league) {
  const hash = parseHash(window.location.hash);
  return chooseInitialTeam(teams, {
    hash: hash.league === league ? hash.team : '',
    stored: readStored(storageKey(league)),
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
