import {
  useEffect,
  useRef,
  useState,
  useCallback,
  lazy,
  Suspense,
  type ComponentType,
} from 'react';
import { HERO_STATS } from '@/data/stats';
import TextPressure from '@/components/TextPressure';
import type { LanyardProps } from '@/components/Lanyard';
import './Hero.css';

const HeroCanvas = lazy(() => import('@/components/HeroCanvas'));

const TITLE = 'Crafting\nDigital\nExperiences\nThat\nMatter';

/* The badge is a physics toy — only worth the payload where there's room beside
   the headline, and only for people who haven't asked for less motion. */
const LANYARD_QUERY = '(min-width: 1280px) and (prefers-reduced-motion: no-preference)';

export default function Hero() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [Lanyard, setLanyard] = useState<ComponentType<LanyardProps> | null>(null);

  /* Resolved through a plain dynamic import rather than lazy() + Suspense: a
     lazy chunk landing after the gate opens makes StrictMode remount the r3f
     canvas, and the remount inherits a force-lost WebGL context. Importing
     first, then mounting, keeps the canvas to a single clean mount. */
  useEffect(() => {
    const mq = window.matchMedia(LANYARD_QUERY);
    let cancelled = false;
    const sync = () => {
      if (!mq.matches) return setLanyard(null);
      import('@/components/Lanyard').then((m) => {
        if (!cancelled) setLanyard(() => m.default);
      });
    };
    sync();
    mq.addEventListener('change', sync);
    return () => {
      cancelled = true;
      mq.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    const els = titleRef.current?.querySelectorAll('.hero__word');
    els?.forEach((el, i) => {
      // the reveal is a transition, so the stagger has to be a transitionDelay
      (el as HTMLElement).style.transitionDelay = `${0.1 + i * 0.11}s`;
      el.classList.add('animate');
    });
  }, []);

  /* Scroll drives one variable; the grid and the vignette both read off it, so
     the backdrop tightens and darkens as the hero leaves the viewport. */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
      section.style.setProperty('--hero-scroll', p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const scrollToFooter = useCallback(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }, []);

  return (
    <section className="hero" id="hero" ref={sectionRef}>
      <div className="hero__bg" aria-hidden="true">
        <Suspense fallback={null}>
          <HeroCanvas />
        </Suspense>
      </div>
      <div className="hero__grid" aria-hidden="true" />
      <div className="hero__vignette" aria-hidden="true" />

      {Lanyard && (
        <div className="hero__lanyard" aria-hidden="true">
          <Lanyard
            position={[0, 0, 20]}
            gravity={[0, -40, 0]}
            frontImage="/lanyard/card-front.jpg"
            backImage="/lanyard/card-back.jpg"
            imageFit="cover"
          />
        </div>
      )}

      <div className="hero__content">
        <p className="hero__eyebrow">
          <span className="hero__eyebrow-line" />
          UI / UX Designer
          <span className="hero__eyebrow-dot" />
          Product Thinker
        </p>

        <h1 className="hero__title" ref={titleRef}>
          <TextPressure text={TITLE} lineClassName="hero__word" width weight />
        </h1>

        <p className="hero__sub">
          I design interfaces where clarity meets delight, turning complex problems
          <br />
          into seamless human experiences.
        </p>

        <div className="hero__actions">
          <button
            className="hero__btn hero__btn--primary"
            onClick={() => scrollTo('work')}
            data-cursor
            data-magnetic
          >
            View My Work
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 8H13M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            className="hero__btn hero__btn--ghost"
            onClick={() => scrollTo('contact')}
            data-cursor
            data-magnetic
          >
            Get in Touch
          </button>
        </div>

        <div className="hero__stats">
          {HERO_STATS.map(({ number, label }) => (
            <div key={label} className="hero__stat">
              <span className="hero__stat-num">{number}</span>
              <span className="hero__stat-label">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="hero__scroll-nav">
        <button
          className="hero__scroll-btn"
          onClick={scrollToFooter}
          aria-label="Scroll down to footer"
          data-cursor
          data-magnetic
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path
              d="M9 3v12M4 10l5 5 5-5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </section>
  );
}
