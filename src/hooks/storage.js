import { buildHash } from '../lib/leagues.js';

// Browser storage can throw (private windows, blocked site data), so never let it break the page.
export function readStored(key) {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

export function store(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

/** Puts the current choice in the address bar so the link can be shared. */
export function updateLink(choice) {
  window.history.replaceState(null, '', buildHash(choice));
}
