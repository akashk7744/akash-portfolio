import { useEffect, useRef } from 'react';
import './ScrollProgress.css';

export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /* Measured in the scroll event and only written in the frame. Every scroll
       effect on the page writes a style in its frame callback, so reading the
       page's size in there forced a fresh style pass after whichever of them
       ran first - several per frame. The event fires before any of them, with
       the same position the frame will show. */
    let raf = 0;
    let top = 0;
    let max = 0;
    const read = () => {
      const doc = document.documentElement;
      top = doc.scrollTop;
      max = doc.scrollHeight - doc.clientHeight;
    };
    const update = () => {
      raf = 0;
      const p = max > 0 ? Math.min(1, top / max) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      read();
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    read();
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div className="scroll-progress__bar" ref={barRef} />
    </div>
  );
}
