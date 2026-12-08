// Favourite teams: a list of { league, team } (division id, team name) kept in this browser, in the order they
// were added. Teams are compared by slug, so case and punctuation don't matter.
import { slugify } from './route.js';

const same = (a, b) => a.league === b.league && slugify(a.team) === slugify(b.team);

/** The stored JSON text -> a clean list. Anything unreadable gives an empty list instead of breaking the page. */
export function parseFavourites(text) {
  try {
    const list = JSON.parse(text);
    if (!Array.isArray(list)) return [];
    return list
      .filter((f) => f && typeof f.league === 'string' && typeof f.team === 'string' && f.league && f.team)
      .map(({ league, team }) => ({ league, team }));
  } catch {
    return [];
  }
}

export function isFavourite(list, fav) {
  return list.some((f) => same(f, fav));
}

/** Adds the team as a favourite (at the end) or removes it. Returns a new list. */
export function toggleFavourite(list, fav) {
  return isFavourite(list, fav) ? list.filter((f) => !same(f, fav)) : [...list, { league: fav.league, team: fav.team }];
}
