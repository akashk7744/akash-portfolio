import { useEffect } from 'react';

/* One observer for the whole site. It adds `is-revealed` to an element the
   first time it scrolls into view and then stops watching it, so each reveal
   costs a single class change - no React state, no re-render. The motion
   itself is a CSS animation on opacity and translate (see index.css), which
   the browser runs off the main thread. */
let observer: IntersectionObserver | null = null;

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries, io) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      }
    },
    // fire a little before the element is fully up, so it is moving as it arrives
    { rootMargin: '0px 0px -8% 0px' },
  );
  return observer;
}

/** Watch one element; it gets `is-revealed` once. Returns the cleanup. */
export function observeReveal(el: Element) {
  const io = getObserver();
  io.observe(el);
  return () => io.unobserve(el);
}

/**
 * Reveal every `[data-reveal]` element the calling page has rendered. Call it
 * once from a page component: its effect runs after all of the page's children
 * are in the DOM. Under reduced motion the CSS shows everything as-is, so there
 * is nothing to observe.
 */
export function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const els = document.querySelectorAll('[data-reveal]:not(.is-revealed)');
    const io = getObserver();
    els.forEach((el) => io.observe(el));
    return () => els.forEach((el) => io.unobserve(el));
  }, []);
}
