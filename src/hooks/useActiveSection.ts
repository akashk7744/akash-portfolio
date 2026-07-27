import { useState, useEffect } from 'react';

/**
 * Scroll-spy: watches the given section ids and returns the id of the one
 * currently in view, so the matching nav tab can be highlighted.
 * Only runs while `enabled` (e.g. on the home page where the sections live).
 */
export function useActiveSection(ids: string[], enabled = true): string {
  const [active, setActive] = useState('');

  useEffect(() => {
    if (!enabled) {
      setActive('');
      return;
    }

    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (!sections.length) return;

    // ids currently crossing the detection band, kept in document order
    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        });

        // first section (in nav order) that's in the band wins
        const current = ids.find((id) => visible.has(id));
        if (current) setActive(current);
      },
      {
        // thin band across the upper-middle of the viewport acts as the "playhead"
        rootMargin: '-40% 0px -55% 0px',
        threshold: 0,
      },
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids, enabled]);

  return active;
}
