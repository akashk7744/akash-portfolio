import { Fragment, useState, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';
import type { Testimonial } from '@/types';
import { TESTIMONIALS } from '@/data/testimonials';
import './Testimonials.css';

const AUTOPLAY_MS = 3000;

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
  const [paused, setPaused] = useState(false);
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true });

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

  // Auto-advance once in view; resets when `active` changes (e.g. on manual dot click)
  // and holds while the reader is hovering or tabbing through the block.
  useEffect(() => {
    if (!inView || paused) return;
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % TESTIMONIALS.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [inView, active, paused]);

  return (
    <section className="testimonials" ref={ref}>
      <div className="testimonials__header">
        <p className="section-eyebrow" data-reveal="left">
          <span className="eyebrow-line" />
          Kind Words
        </p>
        <h2 className="section-title" data-reveal>
          What collaborators
          <br />
          <em>say</em>
        </h2>
      </div>

      <div
        className="testimonials__body"
        data-reveal
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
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

        <div className="testimonials__nav" role="tablist">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              className={`testimonials__dot ${i === active ? 'active' : ''}`}
              onClick={() => handleDotClick(i)}
              aria-label={`Testimonial ${i + 1}`}
              role="tab"
              aria-selected={i === active}
              data-cursor
            />
          ))}
        </div>
      </div>
    </section>
  );
}
