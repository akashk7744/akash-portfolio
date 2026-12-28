import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronUp, X } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useScrollDirection } from '@/hooks/useScrollDirection';
import { glide } from '@/utils/motion';
import { useActiveChapter } from './useActiveChapter';
import type { BackTarget, Chapter } from './utils';
import './CaseBar.css';

/* Phones only: portrait up to 599px, and any phone held sideways. Tablets and
   desktops keep the page exactly as it was - the wide screen has the chapter
   rail, and the in-between widths never had a bar. */
const PHONE =
  '(max-width: 599px), (orientation: landscape) and (max-height: 500px) and (max-width: 950px)';

const pad = (n: number) => String(n).padStart(2, '0');

interface Props {
  chapters: Chapter[];
  back: BackTarget;
  title: string;
}

/**
 * The case study's toolbar on a phone. A case study runs to a dozen chapters
 * and many screens of scrolling, and on a phone it had no way back and no way
 * across except scrolling: the chapter rail only exists on a wide screen and
 * the back link lives in the hero. This is both, under the thumb - a back
 * button and the chapter being read, which opens the contents as a sheet.
 *
 * It keeps out of the way the way a native toolbar does: not over the hero
 * (which has its own back link), hidden while reading downwards, back the
 * moment the reader scrolls up, and gone at the pager, which is the page's own
 * way on.
 */
export default function CaseBar(props: Props) {
  const phone = useMediaQuery(PHONE);
  if (!phone || props.chapters.length === 0) return null;
  return <Bar {...props} />;
}

function Bar({ chapters, back, title }: Props) {
  const [active, choose] = useActiveChapter(chapters);
  const [pastHero, setPastHero] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [open, setOpen] = useState(false);
  const scrollingDown = useScrollDirection(80);
  const sheetId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  /* Past the hero: the hero carries its own back link, so the bar would only
     repeat it there. */
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setPastHero(window.scrollY > window.innerHeight * 0.7);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /* The pager is the page's own way on; the bar steps aside for it. */
  useEffect(() => {
    const pager = document.querySelector('.pd-pager');
    if (!pager) return;
    const io = new IntersectionObserver((entries) => setAtEnd(entries[0].isIntersecting));
    io.observe(pager);
    return () => io.disconnect();
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }, []);

  /* While the sheet is up: the page behind holds still, Escape closes it, and
     focus starts on the chapter being read. */
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    const current = sheet.current?.querySelector<HTMLElement>('[aria-current="true"]');
    (current ?? sheet.current)?.focus({ preventScroll: true });
    current?.scrollIntoView({ block: 'nearest' });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      /* Keep Tab inside the sheet, which is modal. */
      if (e.key === 'Tab' && sheet.current) {
        const f = sheet.current.querySelectorAll<HTMLElement>('button');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      root.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const jump = useCallback((id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    /* After the sheet has let go of the page's scroll. */
    requestAnimationFrame(() => {
      // 80px clears the site nav, which is back on screen after a jump upwards
      const top = el.getBoundingClientRect().top + window.scrollY - 80;
      choose(id);
      window.scrollTo({ top, behavior: glide() });
      /* Reading - and a screen reader - carries on from the chapter chosen,
         not from the button that is no longer on screen. */
      if (!el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '-1');
        el.setAttribute('data-reading-point', '');
      }
      el.focus({ preventScroll: true });
    });
  }, [choose]);

  const shown = open || (pastHero && !scrollingDown && !atEnd);
  const chapter = chapters[active];
  const progress = chapters.length > 1 ? (active + 1) / chapters.length : 1;

  return (
    <>
      <div className={`pd-bar ${shown ? 'is-shown' : ''}`} inert={!shown}>
        <Link
          to={back.to}
          state={back.state}
          className="pd-bar__back"
          aria-label={back.label}
          data-cursor
        >
          <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
        </Link>
        <button
          ref={trigger}
          type="button"
          className="pd-bar__chapter"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={sheetId}
          onClick={() => setOpen(true)}
          data-cursor
        >
          <span className="pd-bar__count" aria-hidden="true">
            {pad(active + 1)}
            <span className="pd-bar__of">/{pad(chapters.length)}</span>
          </span>
          <span className="pd-bar__label">
            <span className="pd-sr">
              Contents. Reading chapter {active + 1} of {chapters.length}:{' '}
            </span>
            {chapter?.label}
          </span>
          <ChevronUp className="pd-bar__caret" size={18} strokeWidth={2} aria-hidden="true" />
          <span
            className="pd-bar__progress"
            style={{ transform: `scaleX(${progress})` }}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className={`pd-sheet ${open ? 'is-open' : ''}`} inert={!open}>
        <div className="pd-sheet__scrim" onClick={close} aria-hidden="true" />
        <div
          ref={sheet}
          id={sheetId}
          className="pd-sheet__panel"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} contents`}
          tabIndex={-1}
        >
          <div className="pd-sheet__head">
            <div className="pd-sheet__titles">
              <p className="pd-sheet__kicker">Contents</p>
              <p className="pd-sheet__title">{title}</p>
            </div>
            <button
              type="button"
              className="pd-sheet__close"
              onClick={close}
              aria-label="Close contents"
              data-cursor
            >
              <X size={20} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
          <ol className="pd-sheet__list">
            {chapters.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={`pd-sheet__item ${i === active ? 'is-active' : ''} ${
                    i < active ? 'is-read' : ''
                  }`}
                  aria-current={i === active ? 'true' : undefined}
                  onClick={() => jump(c.id)}
                  data-cursor
                >
                  <span className="pd-sheet__no" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
                  <span className="pd-sheet__name">{c.label}</span>
                  {i === active && <span className="pd-sheet__here">Reading</span>}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
