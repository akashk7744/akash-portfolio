import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/* Link state for the two directions of a card visit. Opening a card carries the
   origin forward; the back link carries `restoreCard` the other way. They are
   separate keys on purpose - only the return trip may keep its scroll position,
   and opening a project must always land at the top of the case study. */
export interface CardOrigin {
  /** Route the card was clicked on - '/' or '/projects'. */
  from?: string;
  /** Slug of the card that was opened. */
  card?: string;
}

export interface CardReturn {
  /** Slug of the card to scroll back to on arrival. */
  restoreCard?: string;
}

export const cardDomId = (slug: string) => `card-${slug}`;

export function useCardOrigin(): CardOrigin {
  const { state } = useLocation();
  return (state as CardOrigin | null) ?? {};
}

/**
 * On a page that renders project cards: if we arrived here from a detail page's
 * back link, scroll to the card that was opened instead of landing at the top.
 */
export function useCardScrollRestore() {
  const { state } = useLocation();
  const card = (state as CardReturn | null)?.restoreCard;

  useEffect(() => {
    if (!card) return;

    /* Two frames: the first lets the route paint, the second lets the grid
       settle at its final height before we measure the card. */
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        const el = document.getElementById(cardDomId(card));
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const top = rect.top + window.scrollY - (window.innerHeight - rect.height) / 2;
        window.scrollTo({ top: Math.max(top, 0), behavior: 'auto' });
      });
    });

    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [card]);
}
