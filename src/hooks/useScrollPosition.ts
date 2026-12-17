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
    let y = window.scrollY;
    let last = y > threshold;
    setScrolled(last);

    // read in the event, written in the frame - see ScrollProgress
    const update = () => {
      raf = 0;
      const next = y > threshold;
      if (next !== last) {
        last = next;
        setScrolled(next);
      }
    };
    const onScroll = () => {
      y = window.scrollY;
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
