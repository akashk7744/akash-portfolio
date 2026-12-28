import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { cardDomId, type CardReturn } from '@/hooks/useCardReturn';
import { useKeepPlace } from './useKeepPlace';

const STORE = 'akx-scroll';
/** How long the target has to hold still before the page counts as settled. */
const SETTLED_MS = 500;
/** Give up waiting for a page to grow tall enough. */
const MAX_MS = 6000;

type Positions = Record<string, number>;

const positions: Positions = (() => {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? '{}') as Positions;
  } catch {
    return {};
  }
})();
const persist = () => {
  try {
    sessionStorage.setItem(STORE, JSON.stringify(positions));
  } catch {
    // storage blocked: positions still work until the tab is reloaded
  }
};

/* A typed address or an outside link starts at the top; a refresh, or coming
   back from another site, carries on where the visitor was. */
const freshVisit =
  (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)
    ?.type === 'navigate';

/** The visitor taking over: from then on the position is theirs. */
const INPUTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/** Where a section starts, short of its scroll margin. */
function sectionTop(id: string): number | null {
  const el = document.getElementById(id);
  if (!el) return null;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  return el.getBoundingClientRect().top + window.scrollY - margin;
}

/** Where to be for a card to sit mid-screen. Read from offsets, not its rect:
    the card may be mid-reveal, moved by a transform. */
function cardTop(slug: string): number | null {
  const el = document.getElementById(cardDomId(slug));
  if (!el) return null;
  let top = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null)
    top += n.offsetTop;
  return top - (window.innerHeight - el.offsetHeight) / 2;
}

/**
 * Owns where the page is scrolled to when the route changes.
 *
 * - Back, Forward and refresh return to the position that history entry was
 *   left at, whatever route state it was first opened with.
 * - A link to a section (#work, or a nav link from another page) lands on it.
 * - A case study's back link lands on the card it was opened from.
 * - Anything else opens at the top.
 *
 * The browser's own restoration cannot do this: it acts before React has
 * rendered the page it is restoring. Every jump here is instant; a page change
 * that visibly scrolls reads as the wrong page sliding away.
 */
export default function ScrollManager() {
  const location = useLocation();
  const type = useNavigationType();
  useKeepPlace();
  const first = useRef(true);
  const entry = `${location.key}|${location.pathname}${location.hash}`;

  /* Read when an entry opens and not watched after: the state belongs to the
     navigation that carried it. */
  const latest = useRef({ location, type });
  useLayoutEffect(() => {
    latest.current = { location, type };
  });

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual';
    window.addEventListener('pagehide', persist);
    return () => window.removeEventListener('pagehide', persist);
  }, []);

  useLayoutEffect(() => {
    const { location: at, type: how } = latest.current;
    const state = at.state as (CardReturn & { scrollTo?: string }) | null;
    const opening = first.current && freshVisit;
    first.current = false;

    const saved = how === 'POP' && !opening ? positions[entry] : undefined;
    const card = state?.restoreCard;
    const section = state?.scrollTo ?? (at.hash.slice(1) || undefined);
    const find = (): number | null => {
      if (saved !== undefined) return saved;
      if (card) return cardTop(card);
      return section ? sectionTop(section) : 0;
    };

    /* A position is only recorded once the page has reached its own: a page
       still loading is short, and the browser clamps it to the top. */
    let recording = false;
    let frame = 0;
    const record = () => {
      if (recording) positions[entry] = window.scrollY;
    };
    const settle = () => {
      cancelAnimationFrame(frame);
      INPUTS.forEach((t) => window.removeEventListener(t, settle));
      recording = true;
      record();
    };
    window.addEventListener('scroll', record, { passive: true });

    if (saved === undefined && !card && !section) {
      if (!opening) window.scrollTo({ top: 0, behavior: 'instant' });
      settle();
    } else {
      INPUTS.forEach((t) => window.addEventListener(t, settle, { passive: true }));
      const started = performance.now();
      let still = started;
      const step = (now: number) => {
        const y = find();
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const late = now - started > MAX_MS;
        /* A saved position has to be reachable first; a section or a card near
           the foot of the page is as close as the page goes. */
        if (y !== null && (saved === undefined || y <= max + 1 || late)) {
          const top = Math.min(Math.max(0, y), Math.max(0, max));
          if (Math.abs(window.scrollY - top) > 1) {
            window.scrollTo({ top, behavior: 'instant' });
            still = now;
          }
          if (now - still > SETTLED_MS) return settle();
        } else {
          still = now;
        }
        if (late) return settle();
        frame = requestAnimationFrame(step);
      };
      // straight away when the page is already there, so nothing flashes
      step(started);
    }

    return () => {
      cancelAnimationFrame(frame);
      INPUTS.forEach((t) => window.removeEventListener(t, settle));
      window.removeEventListener('scroll', record);
    };
  }, [entry]);

  return null;
}
