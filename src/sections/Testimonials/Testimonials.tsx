import { Pause, Play } from 'lucide-react';
import { Fragment, useState, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { Testimonial } from '@/types';
import { TESTIMONIALS } from '@/data/testimonials';
import './Testimonials.css';

/* The quotes run to 36 words, about nine seconds' reading. */
const AUTOPLAY_MS = 9000;

/* Groups the quote into the visual lines the browser actually renders, so each one can be
   masked and revealed on its own. Measured off a hidden copy of the words; re-measured on
   resize and once webfonts land, since both move the wrap points. */
function useVisualLines(text: string) {
  const measureRef = useRef<HTMLParagraphElement>(null);
  const [lines, setLines] = useState<string[]>([]);

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const measure = () => {
      const words = Array.from(el.querySelectorAll<HTMLElement>('[data-word]'));
      if (!words.length) return;

      const next: string[] = [];
      let top: number | null = null;
      for (const word of words) {
        const y = Math.round(word.offsetTop);
        if (y !== top) {
          next.push(word.textContent ?? '');
          top = y;
        } else {
          next[next.length - 1] += ` ${word.textContent}`;
        }
      }
      // Bail on identical results so a ResizeObserver tick can't loop through state.
      setLines((prev) =>
        prev.length === next.length && prev.every((line, i) => line === next[i]) ? prev : next
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    document.fonts?.ready.then(measure).catch(() => {});

    return () => observer.disconnect();
  }, [text]);

  return { measureRef, lines };
}

function Quote({ testimonial, active }: { testimonial: Testimonial; active: boolean }) {
  const { measureRef, lines } = useVisualLines(testimonial.quote);
  const words = testimonial.quote.split(' ');

  /* The lines are measured in a browser; the build writes the quote whole. */
  if (import.meta.env.SSR)
    return (
      <blockquote>
        <p>{testimonial.quote}</p>
        <footer>
          <strong>{testimonial.name}</strong>, {testimonial.role}
        </footer>
      </blockquote>
    );

  return (
    <blockquote
      className={`testimonials__quote ${active ? 'active' : ''}`}
      style={{ '--accent': testimonial.color } as React.CSSProperties}
      aria-hidden={!active}
    >
      <p className="testimonials__measure" ref={measureRef} aria-hidden="true">
        {words.map((word, i) => (
          <Fragment key={i}>
            <span data-word>{word}</span>{' '}
          </Fragment>
        ))}
      </p>

      <p className="testimonials__text">
        {lines.map((line, i) => (
          <span className="testimonials__line" key={i}>
            <span className="testimonials__line-inner" style={{ '--i': String(i) } as React.CSSProperties}>
              {line}
            </span>
          </span>
        ))}
      </p>

      <footer>
        <div>
          <strong>{testimonial.name}</strong>
          <span>{testimonial.role}</span>
        </div>
      </footer>
    </blockquote>
  );
}

export default function Testimonials() {
  const [active, setActive] = useState(0);
  // held while the pointer or focus is on the block; stopped by the button
  const [held, setHeld] = useState(false);
  const [stopped, setStopped] = useState(false);
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const { ref, inView } = useInView({ threshold: 0.15 });

  const handleDotClick = useCallback((i: number) => {
    setActive(i);
  }, []);

  /* On touch the quote swipes, like any carousel on a phone: a deliberate,
     mostly horizontal flick moves one quote either way, a vertical drag stays
     the page's scroll. Touch only - mouse and keyboard keep the dots. Setting
     `active` restarts the autoplay timer, the same as a dot does. */
  const swipeRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const onSwipeStart = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch' || !e.isPrimary) return;
    swipeRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const onSwipeEnd = (e: React.PointerEvent) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const n = TESTIMONIALS.length;
    setActive((prev) => (prev + (dx < 0 ? 1 : -1) + n) % n);
  };

  // Auto-advance while in view - off screen there is no one to turn the page for; resets when `active` changes (e.g. on manual dot click)
  // and holds while the reader is hovering or tabbing through the block.
  useEffect(() => {
    if (!inView || held || stopped || reduce) return;
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % TESTIMONIALS.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [inView, active, held, stopped, reduce]);

  return (
    <section className="testimonials" ref={ref}>
      <div className="testimonials__header">
        <p className="section-eyebrow" data-reveal>
          <span className="eyebrow-line" />
          Kind Words
        </p>
        <h2 className="section-title" data-reveal>
          What collaborators{' '}
          <br />
          <em>say</em>
        </h2>
      </div>

      <div
        className="testimonials__body"
        data-reveal
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <div
          className="testimonials__quote-wrap"
          onPointerDown={onSwipeStart}
          onPointerUp={onSwipeEnd}
          onPointerCancel={() => (swipeRef.current = null)}
        >
          {TESTIMONIALS.map((t, i) => (
            <Quote key={i} testimonial={t} active={i === active} />
          ))}
        </div>

        <div
          className="testimonials__nav"
          style={{ '--count': TESTIMONIALS.length } as React.CSSProperties}
          role="group"
          aria-label="Choose a testimonial"
        >
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              className={`testimonials__dot ${i === active ? 'active' : ''}`}
              onClick={() => handleDotClick(i)}
              aria-label={`Testimonial ${i + 1}`}
              aria-current={i === active ? 'true' : undefined}
              data-cursor
            />
          ))}
          {/* nothing plays by itself under reduced motion, so nothing to pause */}
          {!reduce && (
            <button
              type="button"
              className="testimonials__pause"
              onClick={() => setStopped((s) => !s)}
              aria-label={stopped ? 'Play testimonials' : 'Pause testimonials'}
              data-cursor
            >
              {stopped ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
