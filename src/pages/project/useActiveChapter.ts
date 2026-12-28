import { useCallback, useEffect, useRef, useState } from 'react';
import type { Chapter } from './utils';

/* How far down the screen the eye is taken to be. */
const READING_LINE = 0.5;
const TOOK_OVER = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const;

/**
 * The chapter being read: the nearest one to have started above the reading
 * line, by where it sits on the page - the contents list may order them
 * differently.
 * Measured from every chapter's position each time, not from whichever ones an
 * observer last reported, so it cannot get stuck on one that has gone by.
 *
 * `choose` is for a jump from the contents. Some chapters are shorter than
 * half a screen, or sit side by side, so position alone would mark a
 * neighbour; the one asked for stays marked until the reader moves on.
 */
export function useActiveChapter(chapters: Chapter[], enabled = true) {
  const [active, setActive] = useState(0);
  const chosen = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      if (chosen.current) return;
      const line = window.innerHeight * READING_LINE;
      let current = 0;
      let nearest = -Infinity;
      chapters.forEach((c, i) => {
        const el = document.getElementById(c.id);
        const top = el?.getBoundingClientRect().top ?? Infinity;
        if (top <= line && top >= nearest) {
          nearest = top;
          current = i;
        }
      });
      setActive(current);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    const release = () => {
      chosen.current = false;
    };
    read();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    TOOK_OVER.forEach((t) => window.addEventListener(t, release, { passive: true, capture: true }));
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      TOOK_OVER.forEach((t) => window.removeEventListener(t, release, { capture: true }));
    };
  }, [chapters, enabled]);

  const choose = useCallback(
    (id: string) => {
      const i = chapters.findIndex((c) => c.id === id);
      if (i === -1) return;
      chosen.current = true;
      setActive(i);
    },
    [chapters],
  );

  return [active, choose] as const;
}
