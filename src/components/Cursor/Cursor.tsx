import { useEffect, useRef, useCallback } from 'react';
import './Cursor.css';

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const ring = useRef({ x: 0, y: 0 });
  const raf = useRef<number>(0);

  const attachHoverListeners = useCallback(() => {
    const ringEl = ringRef.current;
    if (!ringEl) return;

    const expand = () => ringEl.classList.add('expanded');
    const shrink = () => ringEl.classList.remove('expanded');

    const interactiveEls = document.querySelectorAll('a, button, [data-cursor]');
    interactiveEls.forEach((el) => {
      el.addEventListener('mouseenter', expand);
      el.addEventListener('mouseleave', shrink);
    });

    return () => {
      interactiveEls.forEach((el) => {
        el.removeEventListener('mouseenter', expand);
        el.removeEventListener('mouseleave', shrink);
      });
    };
  }, []);

  useEffect(() => {
    const dot = dotRef.current;
    const ringEl = ringRef.current;
    if (!dot || !ringEl) return;

    const move = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    };

    const animate = () => {
      ring.current.x += (pos.current.x - ring.current.x) * 0.12;
      ring.current.y += (pos.current.y - ring.current.y) * 0.12;
      ringEl.style.transform = `translate(${ring.current.x}px, ${ring.current.y}px)`;
      raf.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', move);
    raf.current = requestAnimationFrame(animate);

    const cleanupHover = attachHoverListeners();

    // Re-attach hover listeners when DOM changes (e.g. route change)
    const observer = new MutationObserver(() => {
      cleanupHover?.();
      attachHoverListeners();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', move);
      cancelAnimationFrame(raf.current);
      cleanupHover?.();
      observer.disconnect();
    };
  }, [attachHoverListeners]);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </>
  );
}
