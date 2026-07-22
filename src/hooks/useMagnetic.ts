import { useEffect } from 'react';

/**
 * Gives any element marked with `data-magnetic` a subtle magnetic pull toward
 * the cursor. Re-scans the DOM on route changes. No-op under reduced motion.
 */
export function useMagnetic() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const STRENGTH = 0.35;
    const cleanups: Array<() => void> = [];

    const bind = () => {
      while (cleanups.length) cleanups.pop()?.();

      document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
        const move = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          const x = e.clientX - (r.left + r.width / 2);
          const y = e.clientY - (r.top + r.height / 2);
          el.style.transform = `translate(${x * STRENGTH}px, ${y * STRENGTH}px)`;
        };
        const reset = () => {
          el.style.transform = 'translate(0, 0)';
        };
        el.addEventListener('mousemove', move);
        el.addEventListener('mouseleave', reset);
        cleanups.push(() => {
          el.removeEventListener('mousemove', move);
          el.removeEventListener('mouseleave', reset);
          reset();
        });
      });
    };

    bind();
    const observer = new MutationObserver(() => bind());
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      while (cleanups.length) cleanups.pop()?.();
    };
  }, []);
}
