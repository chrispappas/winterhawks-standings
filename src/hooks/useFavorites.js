import { useCallback, useEffect, useState } from 'react';
import { parseFavorites, toggleFavorite } from '../lib/favorites.js';
import { readStored, store } from './storage.js';

const KEY = 'favorites';

/** Starred teams, saved in this browser. Returns [favorites, toggle(league, team)]. */
export function useFavorites() {
  const [favorites, setFavorites] = useState(() => parseFavorites(readStored(KEY)));

  useEffect(() => {
    store(KEY, JSON.stringify(favorites));
  }, [favorites]);

  const toggle = useCallback((league, team) => setFavorites((list) => toggleFavorite(list, { league, team })), []);

  return [favorites, toggle];
}
