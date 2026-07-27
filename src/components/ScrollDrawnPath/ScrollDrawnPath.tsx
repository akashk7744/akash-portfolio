import { useEffect, useRef } from 'react';
import './ScrollDrawnPath.css';

/* Decorative line running down the left gutter, drawn in as the page scrolls. */
const D =
  'M30 0 C6 90 54 150 30 240 C6 330 54 390 30 480 C6 570 54 630 30 720 C6 810 54 870 30 960 L30 1000';

export default function ScrollDrawnPath() {
  const pathRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    const head = headRef.current;
    if (!path) return;

    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      path.style.strokeDashoffset = '0';
      if (head) head.style.opacity = '0';
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
      path.style.strokeDashoffset = `${length * (1 - p)}`;
      if (head) {
        const { x, y } = path.getPointAtLength(length * p);
        head.setAttribute('cx', `${x}`);
        head.setAttribute('cy', `${y}`);
        head.style.opacity = p > 0.01 && p < 0.99 ? '1' : '0';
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
    <div className="scroll-drawn-path" aria-hidden="true">
      <svg viewBox="0 0 60 1000" preserveAspectRatio="none" focusable="false">
        <path className="scroll-drawn-path__track" d={D} vectorEffect="non-scaling-stroke" />
        <path
          className="scroll-drawn-path__line"
          d={D}
          ref={pathRef}
          vectorEffect="non-scaling-stroke"
        />
        <circle className="scroll-drawn-path__head" r="3" cx="30" cy="0" ref={headRef} />
      </svg>
    </div>
  );
}
