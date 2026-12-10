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

    /* lenis.raf() only advances Lenis's own smooth-scroll animation, and every
       such animation - wheel, anchor links, getLenis().scrollTo() - starts in
       lenis.scrollTo(). Native scrolling (keys, scrollbar, touch) runs off
       scroll events and needs no frames at all. So rather than ticking 60 times
       a second for the life of the page, the loop runs only while an animation
       is in flight: scrollTo() wakes it, and it parks itself once Lenis reports
       it has stopped scrolling. */
    let raf = 0;
    /* Lenis steps by the time since its last frame, so after a pause the first
       step would cover the whole pause and land the scroll in one jump. The
       first frame after waking instead sets Lenis's clock one frame interval
       back - the interval measured while it last ran - so that frame moves
       exactly as far as it would have with the loop running all along. */
    let resumed = false;
    let interval = 1000 / 60;
    let last = 0;
    const loop = (time: number) => {
      if (resumed) {
        resumed = false;
        lenis.time = time - interval;
      } else if (last && time > last) {
        interval = Math.min(time - last, 100);
      }
      last = time;
      lenis.raf(time);
      raf = lenis.isScrolling === 'smooth' ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (raf) return;
      resumed = true;
      raf = requestAnimationFrame(loop);
    };
    const scrollTo = lenis.scrollTo.bind(lenis);
    lenis.scrollTo = ((...args: Parameters<Lenis['scrollTo']>) => {
      scrollTo(...args);
      wake();
    }) as Lenis['scrollTo'];

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      instance = null;
    };
  }, []);
}
