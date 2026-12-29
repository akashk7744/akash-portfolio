const SEEN = 'akx-intro';

/* The opening curtain belongs to the start of a visit: once per tab, on the
   home page only. A link to a case study or to a section, and any refresh,
   goes straight to what was asked for. Decided once, when the script loads,
   so everything that waits on the curtain agrees about it. */
export const INTRO_PLAYS = (() => {
  if (import.meta.env.SSR) return false; // the build, writing the pages' HTML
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

/* Longest the curtain waits for its typeface. Past this the name plays in the
   fallback rather than leaving a visitor on a slow line with a blank panel. */
const FONT_WAIT_MS = 1500;

let font: Promise<void> | undefined;

/** Settles once the name can be drawn in its own face. A function rather than a
    constant: the @font-face rules have to exist before the face is asked for,
    and in dev they arrive after this module runs. */
export function introFont() {
  font ??= new Promise<void>((done) => {
    if (!INTRO_PLAYS || !document.fonts) return done();
    const go = () => done();
    window.setTimeout(go, FONT_WAIT_MS);
    document.fonts.load('800 1em Syne', 'Akash Khangare.').then(go, go);
  });
  return font;
}

let lift = () => {};

/** Settles as the curtain starts to lift - at once when there is none. The
    hero's entrance waits on it, or it would play out unseen behind the panel. */
export const introLifts = new Promise<void>((done) => {
  if (INTRO_PLAYS) lift = () => done();
  else done();
});
export const markIntroLift = () => lift();
