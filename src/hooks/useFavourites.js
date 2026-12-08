import { useCallback, useEffect, useState } from 'react';
import { parseFavourites, toggleFavourite } from '../lib/favourites.js';
import { readStored, store } from './storage.js';

const KEY = 'favourites';

/** Favourite teams, saved in this browser. Returns [favourites, toggle(league, team)]. */
export function useFavourites() {
  const [favourites, setFavourites] = useState(() => parseFavourites(readStored(KEY)));

  useEffect(() => {
    store(KEY, JSON.stringify(favourites));
  }, [favourites]);

  const toggle = useCallback((league, team) => setFavourites((list) => toggleFavourite(list, { league, team })), []);

  return [favourites, toggle];
}
