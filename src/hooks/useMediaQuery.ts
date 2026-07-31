import { useEffect, useState } from 'react';

/**
 * Subscribes to a media query. Used to gate scroll-driven layouts that only
 * make sense on a wide viewport, so narrow screens get the simpler fallback
 * instead of a pinned section they cannot scrub.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}
