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
  /** Slug of the card to scroll back to on arrival (see ScrollManager). */
  restoreCard?: string;
}

export const cardDomId = (slug: string) => `card-${slug}`;

export function useCardOrigin(): CardOrigin {
  const { state } = useLocation();
  return (state as CardOrigin | null) ?? {};
}

