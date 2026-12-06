import { useEffect, useState } from 'react';

/**
 * Loads a JSON file, again whenever `url` changes (nothing while it is null).
 * Returns { status: "loading" | "ready" | "error", data }.
 */
export function useJson(url) {
  const [state, setState] = useState({ url: null, status: 'loading', data: null });

  useEffect(() => {
    if (!url) return undefined;
    let cancelled = false;
    fetch(url, { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => !cancelled && setState({ url, status: 'ready', data }))
      .catch(() => !cancelled && setState({ url, status: 'error', data: null }));
    return () => {
      cancelled = true;
    };
  }, [url]);

  // Until the new file arrives, don't hand back the previous file's data.
  return state.url === url ? state : { status: 'loading', data: null };
}
