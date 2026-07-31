import { useEffect } from 'react';
import Lenis from 'lenis';
import ScrollTrigger from 'gsap/ScrollTrigger';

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
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.5,
    });

    lenis.on('scroll', ScrollTrigger.update);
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
