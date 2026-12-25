import { useCallback, useEffect, useState } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { Chapter } from './utils';

const WIDE = '(min-width: 1280px)';

/**
 * Reading progress and anchor navigation: a short ruler against the screen
 * edge, one tick per chapter. Each composition names its own chapters, so the
 * rail always describes the page it sits on.
 */
export default function ChapterRail({ chapters }: { chapters: Chapter[] }) {
  const [active, setActive] = useState(chapters[0]?.id ?? '');
  const [atFooter, setAtFooter] = useState(false);
  const wide = useMediaQuery(WIDE);

  /* The footer is dark; a rail of ink ticks would vanish into it. */
  useEffect(() => {
    if (!wide) return;
    const footer = document.getElementById('footer');
    if (!footer) return;
    const io = new IntersectionObserver((entries) => setAtFooter(entries[0].isIntersecting), {
      rootMargin: '-30% 0px 0px 0px',
    });
    io.observe(footer);
    return () => io.disconnect();
  }, [wide]);

  useEffect(() => {
    if (!wide) return;
    const els = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    /* A band across the middle of the viewport decides which chapter is being
       read, so the marker changes where the eye is actually looking. */
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-42% 0px -42% 0px', threshold: [0, 0.2, 0.6, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [chapters, wide]);

  const jump = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    // 80px clears the fixed nav
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  if (!wide) return null;

  const activeIndex = Math.max(
    0,
    chapters.findIndex((c) => c.id === active),
  );

  return (
    <nav className={`pd-rail ${atFooter ? 'is-hidden' : ''}`} aria-label="Case study sections">
      <ul>
        {chapters.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              className={`pd-rail__item ${active === c.id ? 'is-active' : ''} ${
                i < activeIndex ? 'is-read' : ''
              }`}
              onClick={() => jump(c.id)}
              aria-current={active === c.id ? 'true' : undefined}
              data-cursor
            >
              <span className="pd-rail__tick" aria-hidden="true" />
              <span className="pd-rail__label">{c.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
