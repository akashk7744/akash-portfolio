import { useEffect, useRef } from 'react';
import './ScrollDrawnPath.css';

/* Decorative line running down the left gutter, drawn in as the page scrolls. */
const D =
  'M30 0 C6 90 54 150 30 240 C6 330 54 390 30 480 C6 570 54 630 30 720 C6 810 54 870 30 960 L30 1000';

/* D's segments as numbers - four identical S-bends and a straight tail - so the
   head can be placed with plain arithmetic. They describe the same curve; change
   one, change both. */
type Pt = readonly [number, number];
const BENDS: ReadonlyArray<readonly [Pt, Pt, Pt, Pt]> = [0, 240, 480, 720].map(
  (y) => [[30, y], [6, y + 90], [54, y + 150], [30, y + 240]] as const,
);
const TAIL: readonly [Pt, Pt] = [[30, 960], [30, 1000]];

/* Arc-length table for the path: points every 1/256 of each bend, with the
   distance walked to reach each one. The head used to ask the browser for three
   points per frame (getPointAtLength), which re-walks the curve every call and
   was the single most expensive thing on the page while scrolling. Built once,
   this answers the same question with a binary search; at 256 steps per bend
   the chords sit within a thousandth of a unit of the curve. */
const STEPS = 256;
function buildTable() {
  const xs: number[] = [];
  const ys: number[] = [];
  const dist: number[] = [];
  let walked = 0;
  const push = (x: number, y: number) => {
    if (xs.length) walked += Math.hypot(x - xs[xs.length - 1], y - ys[ys.length - 1]);
    xs.push(x);
    ys.push(y);
    dist.push(walked);
  };
  push(BENDS[0][0][0], BENDS[0][0][1]);
  for (const [p0, p1, p2, p3] of BENDS) {
    for (let i = 1; i <= STEPS; i++) {
      const t = i / STEPS;
      const u = 1 - t;
      const a = u * u * u;
      const b = 3 * u * u * t;
      const c = 3 * u * t * t;
      const d = t * t * t;
      push(
        a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
        a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
      );
    }
  }
  push(TAIL[1][0], TAIL[1][1]);
  return { xs, ys, dist, total: walked };
}
const TABLE = buildTable();

/** The point `at` along the path, where the path is `length` long. */
function pointAt(at: number, length: number) {
  const { xs, ys, dist, total } = TABLE;
  // the browser's length and ours agree to a hair; scale so the ends line up
  const target = Math.min(total, Math.max(0, (at / length) * total));
  let lo = 0;
  let hi = dist.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (dist[mid] < target) lo = mid;
    else hi = mid;
  }
  const span = dist[hi] - dist[lo];
  const f = span > 0 ? (target - dist[lo]) / span : 0;
  return { x: xs[lo] + (xs[hi] - xs[lo]) * f, y: ys[lo] + (ys[hi] - ys[lo]) * f };
}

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
       stop-at-contact behaviour below - moving with the page is tracking, not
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

       The contact section's height moves with the form's validation messages
       and with any reflow above it, so the end is re-measured whenever the
       section or the page changes size - not on every scroll frame, where the
       read forced the whole page through layout before each one. The viewport
       height is cached alongside it for the same reason. */
    let end = 0;
    let viewport = 0;
    const measure = () => {
      const doc = document.documentElement;
      const contact = document.getElementById('contact');
      end = contact ? contact.getBoundingClientRect().bottom + window.scrollY : doc.scrollHeight;
      viewport = doc.clientHeight;
    };
    measure();
    const sizes = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    sizes.observe(document.body);
    const contactEl = document.getElementById('contact');
    if (contactEl) sizes.observe(contactEl);

    /* Direction is sticky: it holds the last real movement rather than resetting
       when scrolling stops, so the cursor keeps facing the way it was going. The
       threshold ignores sub-pixel jitter that would otherwise flip it. */
    let lastTop = document.documentElement.scrollTop;
    let goingUp = false;
    // read in the event, written in the frame - see ScrollProgress
    let scrollTop = lastTop;

    let raf = 0;
    const update = () => {
      raf = 0;
      const top = scrollTop;

      const delta = top - lastTop;
      if (Math.abs(delta) > 1) {
        goingUp = delta < 0;
        lastTop = top;
      }

      if (!still) {
        const max = end - viewport;
        const p = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
        path.style.strokeDashoffset = `${length * (1 - p)}`;

        if (head) {
          const at = length * p;
          const { x, y } = pointAt(at, length);

          /* The viewBox is 1000 tall but the box is only the viewport's height,
             and preserveAspectRatio is none - so y is squashed by this much
             while x is left alone. The cursor is counter-scaled by the inverse
             to come out with its own proportions rather than flattened. */
          const ky = viewport / 1000;

          /* Tangent from a short chord either side of the point. dy is taken
             into rendered pixels first, or the angle would be the one the
             cursor points in before the squash rather than after it. */
          const a = pointAt(Math.max(0, at - 2), length);
          const b = pointAt(Math.min(length, at + 2), length);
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
        const overshoot = Math.max(0, top + viewport - end);
        root.style.transform = overshoot ? `translateY(${-overshoot}px)` : '';
      }
    };
    function onScroll() {
      scrollTop = document.documentElement.scrollTop;
      if (!raf) raf = requestAnimationFrame(update);
    }
    // a resize can change the viewport without changing the body's size
    const onResize = () => {
      measure();
      onScroll();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      sizes.disconnect();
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
