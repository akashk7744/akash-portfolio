import { useEffect } from 'react';

const READABLE = 'h1, h2, h3, h4, p, li, dt, dd, figure, img';
/** How far down the window the reader is taken to be looking. */
const LINE = 0.35;
/** How long a rotated page may take to settle into its new layout. */
const SETTLE_MS = 450;

/**
 * Keeps what was being read in view when a phone is rotated.
 *
 * The browser's own scroll anchoring loses the place on pages whose sections
 * change shape between portrait and landscape (a swiped tray becoming a grid),
 * so the element at the reading line is noted as the visitor scrolls, and
 * brought back to that line once the new layout has settled. Turned back again
 * without scrolling in between, the page returns to exactly where it was.
 */
export function useKeepPlace() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return;

    let width = window.innerWidth;
    let place: { el: Element; line: number } | null = null;
    /** Where the page was before it was first turned, until the visitor scrolls. */
    let origin: { width: number; y: number } | null = null;
    /** Where the last turn left the page. */
    let left = -1;
    let y = window.scrollY;
    let noting = 0;
    let settling = 0;

    const note = () => {
      if (settling) return;
      y = window.scrollY;
      if (Math.abs(y - left) > 8) origin = null;
      const line = window.innerHeight * LINE;
      let best: Element | null = null;
      let nearest = Infinity;
      for (const el of document.querySelectorAll(`main :is(${READABLE})`)) {
        const { top, height } = el.getBoundingClientRect();
        const away = Math.abs(top - line);
        if (height > 0 && away < nearest) {
          nearest = away;
          best = el;
        }
      }
      place = best && {
        el: best,
        line: best.getBoundingClientRect().top / window.innerHeight,
      };
    };
    const onScroll = () => {
      window.clearTimeout(noting);
      noting = window.setTimeout(note, 150);
    };
    const letGo = () => {
      window.clearTimeout(settling);
      settling = 0;
      origin = null;
    };
    const onResize = () => {
      // a phone's address bar changes the height alone, and moves nothing
      if (window.innerWidth === width) return;
      if (!settling) origin ??= { width, y };
      width = window.innerWidth;
      if (origin && origin.y < 10) return; // at the top is where to stay
      window.clearTimeout(noting);
      window.clearTimeout(settling);
      settling = window.setTimeout(() => {
        settling = 0;
        if (origin?.width === width) {
          window.scrollTo({ top: origin.y, behavior: 'instant' });
          origin = null;
        } else if (place?.el.isConnected && place.el.getClientRects().length > 0) {
          const off = place.el.getBoundingClientRect().top - place.line * window.innerHeight;
          if (Math.abs(off) > 8) window.scrollBy({ top: off, behavior: 'instant' });
        }
        left = window.scrollY;
      }, SETTLE_MS);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    // scrolling on straight after rotating: the position is theirs again
    window.addEventListener('touchmove', letGo, { passive: true });
    return () => {
      window.clearTimeout(noting);
      letGo();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('touchmove', letGo);
    };
  }, []);
}
