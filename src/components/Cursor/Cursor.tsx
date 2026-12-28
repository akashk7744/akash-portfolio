import { useEffect, useRef, useState } from 'react';
import './Cursor.css';

interface Ping {
  id: number;
  x: number;
  y: number;
}

const HOVERABLE = 'a, button, [data-cursor]';

export default function Cursor() {
  const penRef = useRef<HTMLDivElement>(null);
  const pingId = useRef(0);
  const [pings, setPings] = useState<Ping[]>([]);

  useEffect(() => {
    const pen = penRef.current;
    if (!pen) return;

    /* Pointer events arrive far more often than the screen refreshes - a
       125Hz+ mouse meant a style write per event. Coordinates are recorded on
       the event and flushed once per frame instead, so the nib still tracks
       the pointer exactly but the compositor sees one write per frame. */
    const at = { x: 0, y: 0 };
    let raf = 0;
    const flush = () => {
      raf = 0;
      pen.style.transform = `translate(${at.x}px, ${at.y}px)`;
      pen.classList.add('placed');
    };

    const move = (e: MouseEvent) => {
      at.x = e.clientX;
      at.y = e.clientY;
      if (!raf) raf = requestAnimationFrame(flush);
    };

    const down = () => {
      pen.classList.add('clicking');
      // Ping ripple at the arrow tip where it presses down.
      const id = pingId.current++;
      setPings((prev) => [...prev, { id, x: at.x, y: at.y }]);
    };
    const up = () => pen.classList.remove('clicking');

    /* One delegated pair rather than two listeners on every link and button.
       The previous version re-queried the whole document and re-bound every
       match through a MutationObserver on <body> - which every Framer reveal,
       route change and ping span retriggered, hundreds of listeners at a time,
       mid-animation. mouseover/mouseout bubble, so one handler each also covers
       elements that mount later, without any observer. */
    const over = (e: MouseEvent) => {
      const target = e.target as Element | null;
      pen.classList.toggle('hovering', Boolean(target?.closest?.(HOVERABLE)));
    };
    const out = (e: MouseEvent) => {
      // relatedTarget is only null when the pointer leaves the document
      if (!e.relatedTarget) pen.classList.remove('hovering');
    };

    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    document.addEventListener('mouseover', over, { passive: true });
    document.addEventListener('mouseout', out, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
      document.removeEventListener('mouseover', over);
      document.removeEventListener('mouseout', out);
    };
  }, []);

  const removePing = (id: number) => setPings((prev) => prev.filter((p) => p.id !== id));

  return (
    <>
      <div ref={penRef} className="cursor-pen">
        <svg width="16" height="24" viewBox="0 0 605 903" fill="none" aria-hidden="true">
          {/* tail + anchor ball (accent) */}
          <path
            className="cursor-arrow-accent"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M209.043 360.628C245.715 359.81 282.154 359.993 318.684 362.232C414.258 368.09 504.904 404.756 583.549 458.325C589.837 462.611 599.077 468.122 604.526 473.339C599.928 474.539 589.647 475.684 584.442 476.406L549.522 481.402C513.464 486.797 477.381 492.014 441.268 497.041C453.55 483.166 460.928 474.655 470.915 459.127C414.332 435.167 335.173 431.079 275.063 441.291C282.123 457.97 290.983 476.247 298.747 492.706L333.551 566.477L407.217 723.68C418.489 725.051 426.621 727.163 436.993 732.172C458.65 742.661 475.226 761.366 483.026 784.132C490.686 806.518 489.186 831.022 478.845 852.3C468.111 873.908 449.209 890.349 426.327 897.984C401.829 906.318 378.108 903.072 355.275 891.91C351.498 890.006 347.297 887.263 343.911 884.74C324.887 870.768 312.218 849.784 308.716 826.431C305.048 800.579 311.593 778.346 327.121 757.656L248.869 584.043C232.199 547.819 215.815 511.467 199.718 474.979C189.554 481.776 176.498 492.473 166.995 500.341C120.009 539.24 76.1536 598.059 71.0107 660.832C87.0598 663.698 104.442 665.59 120.685 667.494C92.1022 689.409 63.9087 713.864 35.4727 736.158C23.8609 745.269 11.7832 756.07 0 764.691C0.426167 748.68 2.14813 730.139 3.16211 714.109C4.71675 689.525 7.48892 662.382 11.8418 638.214C25.0063 565.129 61.7615 500.917 111.184 446.189C137.383 417.18 167.002 388.553 195.109 360.896L203.844 360.792C205.576 360.71 207.309 360.655 209.043 360.628ZM429.688 811.08C428.665 793.574 413.658 780.214 396.152 781.224C378.634 782.234 365.255 797.266 366.277 814.784C367.3 832.302 382.338 845.669 399.856 844.634C417.356 843.599 430.71 828.58 429.688 811.08Z"
          />
          {/* pointer arrow (body) */}
          <path
            className="cursor-arrow-body"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M18.744 0C22.664 1.07337 84.2179 55.0593 93.4364 62.9619C211.167 162.979 327.781 264.304 443.256 366.915C391.969 346.476 333.972 333.546 278.693 332.925L268.743 323.628C265.412 320.434 262.528 317.646 258.965 314.726C225.719 312.887 201.41 313.935 170.715 329.465C142.102 343.94 124.2 362.246 103.822 386.005C103.462 394.504 103.233 403.009 103.133 411.515C96.9411 418.328 89.1423 428.701 83.536 436.037C67.4607 457.002 52.3619 478.696 38.2899 501.051C31.9354 511.019 25.3454 522.562 18.7968 532.126C17.5158 511.259 18.4809 481.684 18.4901 459.764L18.5624 92.9521C18.6689 62.4306 17.948 30.3268 18.744 0ZM94.0975 158.071C94.2016 192.809 95.8235 227.914 95.8339 262.484L186.047 241.162C164.112 220.987 142.04 200.963 119.832 181.09C115.886 177.527 97.2029 159.986 94.0975 158.071Z"
          />
        </svg>
      </div>

      {pings.map((p) => (
        <span
          key={p.id}
          className="cursor-ping"
          style={{ translate: `${p.x}px ${p.y}px` }}
          onAnimationEnd={() => removePing(p.id)}
        />
      ))}
    </>
  );
}
