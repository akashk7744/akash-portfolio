import { useCallback, useEffect, useRef } from 'react';

/**
 * Makes a full-screen viewer a step in the tab's history while it is open, so
 * a phone's Back closes it instead of leaving the page. Every other way of
 * closing takes that same step back: use the function returned here for them.
 * The entry copies the router's own state, which therefore sees no change of
 * page. `name` marks the entry, and is one per viewer.
 */
export function useBackCloses(name: string, open: boolean, onClosed: () => void) {
  const closing = useRef(false);

  /* A refresh keeps that step but not the viewer it stood for, which would
     leave a Back that does nothing: take it back as the page opens. */
  useEffect(() => {
    if (window.history.state?.[name]) window.history.back();
  }, [name]);

  useEffect(() => {
    if (!open) return;
    closing.current = false;
    if (!window.history.state?.[name])
      window.history.pushState({ ...window.history.state, [name]: true }, '');
    const onPop = () => {
      if (!window.history.state?.[name]) onClosed();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [name, open, onClosed]);

  return useCallback(() => {
    if (closing.current) return; // a second Escape must not go back twice
    if (window.history.state?.[name]) {
      closing.current = true;
      window.history.back();
    } else onClosed();
  }, [name, onClosed]);
}
