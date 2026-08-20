import { useEffect, useRef } from 'react';
import './TextPressure.css';

/* Cursor-pressure headline, after https://codepen.io/JuanFuentes/full/rgXKGQ.

   The original drives a variable font's wght / wdth / ital axes. Bebas Neue has
   none of those, so each axis is mapped onto a transform that any font can do:
   width → scaleX, weight → scaleY, italic → skewX. Colour is inherited unless
   textColor is passed, so the headline keeps whatever the cascade gives it.

   Scaling alone would let neighbouring glyphs overlap, so the horizontal growth
   is paid back as inline margin - that's what makes the letters push apart. */

interface TextPressureProps {
  /** One line per newline. */
  text: string;
  className?: string;
  /** Applied to every line alongside the internal class. */
  lineClassName?: string;
  /**
   * Set false to render the split markup without the cursor effect - same
   * lines, same per-character spans, so line-level reveals and any CSS hung off
   * the split still work, but no pointer tracking and no frame loop.
   */
  interactive?: boolean;
  width?: boolean;
  weight?: boolean;
  italic?: boolean;
  alpha?: boolean;
  stroke?: boolean;
  textColor?: string;
  strokeColor?: string;
}

const MAX_SCALE_X = 1.4;
const MAX_SCALE_Y = 1.16;
const MAX_SKEW = 8;
const MIN_ALPHA = 0.45;
const MAX_STROKE = 1.2;
const EASE = 0.14;
const AWAY = -99999;

export default function TextPressure({
  text,
  className = '',
  lineClassName = '',
  interactive = true,
  width = true,
  weight = true,
  italic = false,
  alpha = false,
  stroke = false,
  textColor,
  strokeColor = '#5227FF',
}: TextPressureProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  // read inside the frame loop so toggling a prop doesn't restart the animation
  const opts = useRef({ width, weight, italic, alpha, stroke, strokeColor });
  opts.current = { width, weight, italic, alpha, stroke, strokeColor };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!interactive) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const chars = Array.from(root.querySelectorAll<HTMLSpanElement>('.text-pressure__char'));
    if (!chars.length) return;

    let baseWidths: number[] = [];
    let needsMeasure = true;

    // untransformed advance width of each glyph, the basis for the margin payback
    const measure = () => {
      chars.forEach((c) => {
        c.style.transform = '';
        c.style.marginInline = '';
      });
      baseWidths = chars.map((c) => c.getBoundingClientRect().width);
    };

    const target = { x: AWAY, y: AWAY };
    const cursor = { x: AWAY, y: AWAY };
    let inView = true;
    let raf = 0;

    /* The glyph pressures are a function of the eased cursor and where the
       glyphs currently sit on screen. Neither can change without the cursor
       moving or the page scrolling, so when both are still the frame would
       recompute an identical result - 40 getBoundingClientRect reads and 40
       style writes to land exactly where it already is. Tracking the last
       scroll position lets a settled loop skip that work entirely, while any
       movement at all resumes it on the very next frame. */
    let lastScroll = window.scrollY;
    let settled = false;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!inView) return;

      if (needsMeasure) {
        measure();
        needsMeasure = false;
        settled = false;
      }

      const scrolled = window.scrollY;
      if (scrolled !== lastScroll) {
        lastScroll = scrolled;
        settled = false;
      }
      if (settled) return;

      cursor.x += (target.x - cursor.x) * EASE;
      cursor.y += (target.y - cursor.y) * EASE;

      // sub-pixel is below the rounding of every value written below
      settled = Math.abs(target.x - cursor.x) < 0.05 && Math.abs(target.y - cursor.y) < 0.05;

      const { width: w, height: h } = root.getBoundingClientRect();
      const falloff = Math.max(w, h) / 2;
      const o = opts.current;

      // all reads first, then all writes - one layout flush per frame
      const rects = chars.map((c) => c.getBoundingClientRect());

      chars.forEach((c, i) => {
        const r = rects[i];
        const dx = cursor.x - (r.left + r.width / 2);
        const dy = cursor.y - (r.top + r.height / 2);
        const pressure = Math.max(0, 1 - Math.hypot(dx, dy) / falloff);

        const parts: string[] = [];
        if (o.width) {
          const sx = 1 + pressure * (MAX_SCALE_X - 1);
          parts.push(`scaleX(${sx.toFixed(3)})`);
          c.style.marginInline = `${(((sx - 1) * baseWidths[i]) / 2).toFixed(2)}px`;
        }
        if (o.weight) parts.push(`scaleY(${(1 + pressure * (MAX_SCALE_Y - 1)).toFixed(3)})`);
        if (o.italic) parts.push(`skewX(${(-pressure * MAX_SKEW).toFixed(2)}deg)`);
        c.style.transform = parts.join(' ');

        if (o.alpha) c.style.opacity = (MIN_ALPHA + pressure * (1 - MIN_ALPHA)).toFixed(3);
        if (o.stroke) {
          c.style.webkitTextStroke = `${(pressure * MAX_STROKE).toFixed(2)}px ${o.strokeColor}`;
        }
      });
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      settled = false;
    };
    const onLeave = () => {
      target.x = AWAY;
      target.y = AWAY;
      settled = false;
    };
    const onResize = () => {
      needsMeasure = true;
    };

    // the font metrics decide the base widths, so wait for the webfont to land
    document.fonts?.ready.then(() => {
      needsMeasure = true;
    });

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
    });
    io.observe(root);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerleave', onLeave);
      chars.forEach((c) => c.removeAttribute('style'));
    };
  }, [text, interactive]);

  return (
    <span
      ref={rootRef}
      /* The interactive flag reaches the stylesheet too - a static headline has
         no reason to hand the compositor a layer per glyph. */
      className={`text-pressure ${interactive ? 'text-pressure--live' : ''} ${className}`}
      style={{ color: textColor }}
    >
      {text.split('\n').map((line, li) => (
        <span key={li} className={`text-pressure__line ${lineClassName}`}>
          {Array.from(line).map((ch, ci) => (
            <span key={ci} className="text-pressure__char" aria-hidden="true">
              {ch}
            </span>
          ))}
          <span className="text-pressure__sr">{line}</span>
        </span>
      ))}
    </span>
  );
}
