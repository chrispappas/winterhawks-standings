import { useEffect, useState } from 'react';
import { DATA_URL } from '../lib/constants.js';

/**
 * Loads /data.json once.
 * Returns { status: "loading" | "ready" | "error", data }.
 */
export function useLeagueData() {
  const [state, setState] = useState({ status: 'loading', data: null });

  useEffect(() => {
    let cancelled = false;
    fetch(DATA_URL, { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => !cancelled && setState({ status: 'ready', data }))
      .catch(() => !cancelled && setState({ status: 'error', data: null }));
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
