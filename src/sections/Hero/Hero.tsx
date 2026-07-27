import { useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { HERO_STATS } from '@/data/stats';
import TextPressure from '@/components/TextPressure';
import './Hero.css';

const HeroCanvas = lazy(() => import('@/components/HeroCanvas'));

const TITLE = 'Crafting\nDigital\nExperiences\nThat\nMatter';

export default function Hero() {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const els = titleRef.current?.querySelectorAll('.hero__word');
    els?.forEach((el, i) => {
      (el as HTMLElement).style.animationDelay = `${0.1 + i * 0.12}s`;
      el.classList.add('animate');
    });
  }, []);

  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const scrollToFooter = useCallback(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }, []);

  return (
    <section className="hero" id="hero">
      <Suspense fallback={null}>
        <HeroCanvas />
      </Suspense>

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
          I design interfaces where clarity meets delight —<br />
          turning complex problems into seamless human experiences.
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
