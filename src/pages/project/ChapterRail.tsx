import { useCallback, useEffect, useState } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { glide } from '@/utils/motion';
import { useActiveChapter } from './useActiveChapter';
import type { Chapter } from './utils';

const WIDE = '(min-width: 1280px)';

/**
 * Reading progress and anchor navigation: a short ruler against the screen
 * edge, one tick per chapter. Each composition names its own chapters, so the
 * rail always describes the page it sits on.
 */
export default function ChapterRail({ chapters }: { chapters: Chapter[] }) {
  const [atFooter, setAtFooter] = useState(false);
  const wide = useMediaQuery(WIDE);
  const [active, choose] = useActiveChapter(chapters, wide);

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

  const jump = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    // 80px clears the fixed nav
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    choose(id);
    window.scrollTo({ top, behavior: glide() });
  }, [choose]);

  if (!wide) return null;

  return (
    <nav className={`pd-rail ${atFooter ? 'is-hidden' : ''}`} aria-label="Case study sections">
      <ul>
        {chapters.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              className={`pd-rail__item ${i === active ? 'is-active' : ''} ${
                i < active ? 'is-read' : ''
              }`}
              onClick={() => jump(c.id)}
              aria-current={i === active ? 'true' : undefined}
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
