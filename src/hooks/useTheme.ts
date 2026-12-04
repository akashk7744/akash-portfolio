import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

/* One module-level store rather than a context provider. The theme is read by
   the toggle and by <Nav> (which flips its glass), and neither is deep enough
   to justify wrapping the tree - and this way the value is also readable from
   plain functions, outside React. */

const STORAGE_KEY = 'akx-theme';

/* How long the page spends crossfading between palettes. Kept in step with
   --theme-shift in index.css: this timer is only here to take the transition
   class back off again, and if it fires early the last few frames snap. */
const SHIFT_MS = 560;

const root = typeof document === 'undefined' ? null : document.documentElement;

/* index.html already resolved the theme and stamped the attribute before the
   first paint, so the store starts from the DOM rather than re-deriving it -
   that's the only way the two can't disagree on the first frame. */
let current: Theme = root?.dataset.theme === 'dark' ? 'dark' : 'light';

const listeners = new Set<() => void>();

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function paint(theme: Theme) {
  if (!root) return;
  root.dataset.theme = theme;
  // form controls, scrollbars and other UA-painted chrome follow this, not CSS
  root.style.colorScheme = theme;
  // browser chrome (mobile address bar) follows the page surface, not the accent
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#12100e' : '#f5f0e8');
}

let shiftTimer = 0;

/* The palette crossfade is switched on for the length of the change and then
   switched back off. Leaving it on permanently would put a half-second lag on
   every hover and focus state on the page, since those animate the same
   properties - and this is the one moment where that lag is the point. */
function beginShift() {
  if (!root || prefersReducedMotion()) return;
  root.classList.add('theme-shifting');
  window.clearTimeout(shiftTimer);
  shiftTimer = window.setTimeout(() => root.classList.remove('theme-shifting'), SHIFT_MS + 60);
}

export function getTheme(): Theme {
  return current;
}

export function setTheme(next: Theme) {
  if (next === current) return;
  current = next;
  beginShift();
  paint(next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Safari private mode and friends - the theme still applies for this visit
  }
  listeners.forEach((notify) => notify());
}

export function toggleTheme() {
  setTheme(current === 'dark' ? 'light' : 'dark');
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/* Follow the OS while - and only while - the visitor has never picked a side.
   Once they have, their choice outranks the system for good. */
if (typeof window !== 'undefined' && window.matchMedia) {
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  query.addEventListener?.('change', (e) => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* treated as "no stored choice" */
    }
    if (stored === 'light' || stored === 'dark') return;

    const next: Theme = e.matches ? 'dark' : 'light';
    if (next === current) return;
    current = next;
    beginShift();
    paint(next);
    listeners.forEach((notify) => notify());
  });
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => 'light' as Theme,
  );
}
