import { useEffect, useRef, type RefObject } from 'react';

/**
 * Marks an element with `data-offscreen` while it is well out of the viewport,
 * which pauses the CSS animations inside it (see index.css). Looping SVG
 * decoration otherwise costs layout and paint on every frame whether or not
 * anyone can see it. Only for looping animations: a one-shot entrance would be
 * held back until the element came into view.
 *
 * Pass a ref the component already holds to watch that element instead of
 * attaching the returned one.
 */
export function useOffscreenPause<T extends Element>(existing?: RefObject<T | null>) {
  const own = useRef<T>(null);
  const ref = existing ?? own;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => el.toggleAttribute('data-offscreen', !entry.isIntersecting),
      { rootMargin: '200px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return ref;
}
