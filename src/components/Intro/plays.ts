const SEEN = 'akx-intro';

/* The opening curtain belongs to the start of a visit: once per tab, on the
   home page only. A link to a case study or to a section, and any refresh,
   goes straight to what was asked for. Decided once, when the script loads,
   so everything that waits on the curtain agrees about it. */
export const INTRO_PLAYS = (() => {
  if (window.location.pathname !== '/' || window.location.hash) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    if (sessionStorage.getItem(SEEN)) return false;
    sessionStorage.setItem(SEEN, '1');
  } catch {
    // storage blocked: play it rather than fail
  }
  return true;
})();
