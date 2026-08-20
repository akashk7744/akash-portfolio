import { useState, useEffect } from 'react';

/**
 * True once the page is scrolled past `threshold`. The scroll event fires far
 * more often than the answer changes, so the read is coalesced into a frame and
 * the setter is only called when the boolean actually flips - a scroll event
 * used to reach React on every single tick.
 */
export function useScrollPosition(threshold = 60): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let raf = 0;
    let last = window.scrollY > threshold;
    setScrolled(last);

    const update = () => {
      raf = 0;
      const next = window.scrollY > threshold;
      if (next !== last) {
        last = next;
        setScrolled(next);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [threshold]);

  return scrolled;
}
