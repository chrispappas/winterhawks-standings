import { useCallback, useEffect, useState } from 'react';
import { parsePath } from '../lib/route.js';

/**
 * The address bar as { league, team } slugs (`options` as for parsePath), kept up to date with Back/Forward. Returns [route, navigate].
 * navigate(path) adds a history entry; navigate(path, { replace: true }) corrects the address without one.
 */
export function useRoute(options) {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    if (to !== window.location.pathname) {
      window.history[replace ? 'replaceState' : 'pushState'](null, '', to);
    }
    setPath(to);
  }, []);

  return [parsePath(path, options), navigate];
}
