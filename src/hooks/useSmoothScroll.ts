import { useEffect } from 'react';
import Lenis from 'lenis';

let instance: Lenis | null = null;

/**
 * The live Lenis instance, or null when smooth scrolling is off (reduced
 * motion). Anchor navigation goes through this so a programmatic jump is
 * animated by the same engine that drives the wheel, instead of fighting it -
 * Lenis forces `scroll-behavior: auto`, so native smooth scrolling would snap.
 */
export const getLenis = () => instance;

/**
 * Buttery inertial scrolling via Lenis. Disabled when the user prefers reduced
 * motion, in which case the browser's native scrolling is used instead.
 *
 * Note: this used to pump `ScrollTrigger.update` on every Lenis tick, which
 * pulled all of GSAP into the entry bundle. Nothing in the app registers a
 * ScrollTrigger - every scroll effect here is IntersectionObserver, Framer or a
 * hand-rolled rAF - so the sync was driving nothing. If a GSAP ScrollTrigger is
 * ever added, re-add `lenis.on('scroll', ScrollTrigger.update)` or it will read
 * stale positions while Lenis is smoothing.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.5,
    });

    instance = lenis;

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      instance = null;
    };
  }, []);
}
