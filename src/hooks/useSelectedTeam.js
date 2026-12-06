import { useCallback, useState } from 'react';
import { chooseInitialTeam } from '../lib/teams.js';

const STORAGE_KEY = 'team';

function readHash() {
  const match = window.location.hash.match(/team=([^&]+)/);
  if (!match) return '';
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return '';
  }
}

// Browser storage can throw (private windows, blocked site data), so never let it break the page.
function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function remember(team) {
  try {
    localStorage.setItem(STORAGE_KEY, team);
  } catch {
    /* ignore */
  }
  window.history.replaceState(null, '', '#team=' + encodeURIComponent(team));
}

/** The selected team, remembered in the link and on this device. Returns [team, selectTeam]. */
export function useSelectedTeam(teams) {
  const [team, setTeam] = useState(() => chooseInitialTeam(teams, { hash: readHash(), stored: readStored() }));

  const selectTeam = useCallback((name) => {
    setTeam(name);
    remember(name);
  }, []);

  return [team, selectTeam];
}
