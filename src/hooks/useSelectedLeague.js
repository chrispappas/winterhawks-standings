import { useCallback, useState } from 'react';
import { chooseInitialLeague, parseHash } from '../lib/leagues.js';
import { readStored, store, updateLink } from './storage.js';

const STORAGE_KEY = 'league';

/**
 * The selected division's id, remembered in the link and on this device. Returns [id, selectLeague].
 * `leagues` may still be loading (undefined); the id is then undefined too.
 */
export function useSelectedLeague(leagues) {
  const [picked, setPicked] = useState(null);
  const id =
    picked ?? (leagues && chooseInitialLeague(leagues, { hash: parseHash(window.location.hash), stored: readStored(STORAGE_KEY) }));

  const selectLeague = useCallback((next) => {
    setPicked(next);
    store(STORAGE_KEY, next);
    updateLink({ league: next });
  }, []);

  return [id, selectLeague];
}
