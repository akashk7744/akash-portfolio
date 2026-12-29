import type { MouseEvent } from 'react';
import PAGES from 'virtual:resume-pages';

export const RESUME = '/akash-khangare-resume.pdf';
export const OPEN_EVENT = 'akx-resume';

/* Phones and tablets, whichever way they are held. A computer's own PDF viewer
   already has a download button; a phone's has none, or hides it. */
const SMALL = '(max-width: 1279px), (pointer: coarse)';

/** For a link to the résumé: on a phone or tablet it opens the viewer. Anywhere
    else, or with no page pictures to show, the link does what it says. */
export function viewResume(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (!PAGES.length || !window.HTMLDialogElement || !window.matchMedia(SMALL).matches) return;
  e.preventDefault();
  window.dispatchEvent(new Event(OPEN_EVENT));
}
