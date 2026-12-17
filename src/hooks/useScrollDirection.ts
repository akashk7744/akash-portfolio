import { useState, useEffect } from 'react';

/**
 * Returns true when the header should be hidden - i.e. the user is scrolling
 * down and is past `revealAbove`. Scrolling up (or being near the top) reveals it.
 */
export function useScrollDirection(revealAbove = 80): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let y = lastY;
    let ticking = false;

    // read in the event, written in the frame - see ScrollProgress
    const update = () => {
      // ignore tiny jitters
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > revealAbove);
        lastY = y;
      }
      ticking = false;
    };

    const onScroll = () => {
      y = window.scrollY;
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [revealAbove]);

  return hidden;
}
