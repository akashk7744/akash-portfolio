import { useEffect, useRef } from 'react';
import './ScrollDrawnPath.css';

/* Decorative line running down the left gutter, drawn in as the page scrolls. */
const D =
  'M30 0 C6 90 54 150 30 240 C6 330 54 390 30 480 C6 570 54 630 30 720 C6 810 54 870 30 960 L30 1000';

export default function ScrollDrawnPath() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const path = pathRef.current;
    const head = headRef.current;
    if (!path) return;

    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;

    /* Reduced motion drops the draw and the travelling head, but keeps the
       stop-at-contact behaviour below — moving with the page is tracking, not
       animation, and skipping it would leave the line over the footer. */
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) {
      path.style.strokeDashoffset = '0';
      if (head) head.style.opacity = '0';
    }

    /* The path belongs to the page's content, not to the footer, so it ends with
       the contact section rather than at the bottom of the document. Two things
       follow: progress is measured against the contact section's end, so the
       line finishes drawing exactly there; and past that point the fixed
       container is translated up by the overshoot, which lets it scroll away
       with the content instead of hanging over the footer.

       Measured live rather than cached — the contact section's height moves with
       the form's validation messages and with any reflow above it. */
    const contactEnd = () => {
      const contact = document.getElementById('contact');
      if (!contact) return document.documentElement.scrollHeight;
      return contact.getBoundingClientRect().bottom + window.scrollY;
    };

    /* Direction is sticky: it holds the last real movement rather than resetting
       when scrolling stops, so the cursor keeps facing the way it was going. The
       threshold ignores sub-pixel jitter that would otherwise flip it. */
    let lastTop = document.documentElement.scrollTop;
    let goingUp = false;

    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const end = contactEnd();

      const delta = doc.scrollTop - lastTop;
      if (Math.abs(delta) > 1) {
        goingUp = delta < 0;
        lastTop = doc.scrollTop;
      }

      if (!still) {
        const max = end - doc.clientHeight;
        const p = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
        path.style.strokeDashoffset = `${length * (1 - p)}`;

        if (head) {
          const at = length * p;
          const { x, y } = path.getPointAtLength(at);

          /* The viewBox is 1000 tall but the box is only the viewport's height,
             and preserveAspectRatio is none — so y is squashed by this much
             while x is left alone. The cursor is counter-scaled by the inverse
             to come out with its own proportions rather than flattened. */
          const ky = doc.clientHeight / 1000;

          /* Tangent from a short chord either side of the point. dy is taken
             into rendered pixels first, or the angle would be the one the
             cursor points in before the squash rather than after it. */
          const a = path.getPointAtLength(Math.max(0, at - 2));
          const b = path.getPointAtLength(Math.min(length, at + 2));
          const deg = (Math.atan2((b.y - a.y) * ky, b.x - a.x) * 180) / Math.PI + 90;

          head.setAttribute(
            'transform',
            `translate(${x} ${y}) scale(1 ${1 / ky}) rotate(${deg.toFixed(2)})`,
          );
          head.classList.toggle('is-reversed', goingUp);
          head.style.opacity = p > 0.01 && p < 0.99 ? '1' : '0';
        }
      }

      if (root) {
        const overshoot = Math.max(0, doc.scrollTop + doc.clientHeight - end);
        root.style.transform = overshoot ? `translateY(${-overshoot}px)` : '';
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="scroll-drawn-path" ref={rootRef} aria-hidden="true">
      <svg viewBox="0 0 60 1000" preserveAspectRatio="none" focusable="false">
        <path className="scroll-drawn-path__track" d={D} vectorEffect="non-scaling-stroke" />
        <path
          className="scroll-drawn-path__line"
          d={D}
          ref={pathRef}
          vectorEffect="non-scaling-stroke"
        />
        {/* Navigation cursor, drawn pointing up so the tangent angle can be
            applied as a plain rotation. Positioned by transform rather than
            x/y, since it also has to carry the counter-scale and the rotate. */}
        <g className="scroll-drawn-path__head" ref={headRef}>
          {/* Nested so the flip can transition on its own. The outer group is
              rewritten every frame to track scroll, so a transition there would
              drag the cursor behind the line instead of turning it. */}
          <g className="scroll-drawn-path__head-flip">
            <path d="M0 -9 L6.4 7.4 L0 3.7 L-6.4 7.4 Z" />
          </g>
        </g>
      </svg>
    </div>
  );
}
