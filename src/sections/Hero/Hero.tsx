import { useEffect, useRef, useState, useCallback, type ComponentType } from 'react';
import { HERO_STATS } from '@/data/stats';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useOffscreenPause } from '@/hooks/useOffscreenPause';
import { useTheme } from '@/hooks/useTheme';
import type { LanyardProps } from '@/components/Lanyard';
/* Both light, and imported by path rather than through the Lanyard index,
   which would drag the whole badge into the main bundle. */
import { canRunLanyard, preloadLanyardAssets } from '@/components/Lanyard/assets';
import LanyardBoundary from '@/components/Lanyard/LanyardBoundary';
import { introLifts } from '@/components/Intro/plays';
import { glide } from '@/utils/motion';
import './Hero.css';

const TITLE_LINES = ['Crafting', 'Digital', 'Experiences', 'That', 'Matter'];

/* Reveal timings. The cleanup below has to outlast the last line, so these are
   named rather than inlined - REVEAL_DURATION mirrors the .hero__word
   transition in Hero.css. */
const STAGGER_START = 0.1;
const STAGGER_STEP = 0.11;
const REVEAL_DURATION = 0.9;

/* The badge is a physics toy - only worth the payload where there's room beside
   the headline, and only for people who haven't asked for less motion. */
const LANYARD_QUERY = '(min-width: 1280px) and (prefers-reduced-motion: no-preference)';
const CARD_FRONT = '/lanyard/card-front.jpg';
const CARD_BACK = '/lanyard/card-back.jpg';

/* One cut of the backdrop per theme, rather than one cut pushed through a
   filter. Dark mode used to dim the light footage by two thirds to stop it
   sitting lighter than the sections under it; a cut that was graded dark to
   begin with does that at the source, and it is a fifth of the weight. Only the
   theme in play is ever fetched. The %20s are the spaces in the filename. */
const HERO_VIDEO = {
  light: '/hero-animation.mp4',
  dark: '/dark%20mode%20hero%20animation.mp4',
} as const;

/* The first frame of each, 2-3 KB: on a slow line it holds the footage's place
   for the seconds the half-megabyte video takes to arrive. */
const HERO_POSTER = {
  light: '/hero-poster-light.webp',
  dark: '/hero-poster-dark.webp',
} as const;

export default function Hero() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const theme = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  // holds the looping arrow pulse once the hero is scrolled away
  const scrollNavRef = useOffscreenPause<HTMLDivElement>();
  const [Lanyard, setLanyard] = useState<ComponentType<LanyardProps> | null>(null);

  /* Resolved through a plain dynamic import rather than lazy() + Suspense: a
     lazy chunk landing after the gate opens makes StrictMode remount the r3f
     canvas, and the remount inherits a force-lost WebGL context. Importing
     first, then mounting, keeps the canvas to a single clean mount. */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mq = window.matchMedia(LANYARD_QUERY);
    let cancelled = false;
    let near = false;
    let idleId = 0;
    let timer = 0;

    const cancelPending = () => {
      window.removeEventListener('load', whenIdle);
      if (idleId) window.cancelIdleCallback?.(idleId);
      window.clearTimeout(timer);
      idleId = timer = 0;
    };

    /* The badge is the heaviest thing on the site - three.js, the physics
       engine and the model together - so it waits for the page's own load
       event and then for the browser to go idle, instead of competing with the
       fonts, the main bundle and the hero video for the first seconds of the
       visit. That applies when the hero is already on show; a visit that opens
       with the intro curtain starts the badge straight away instead (see sync).
       The chunk and every file the badge needs are requested together, so
       they download side by side rather than one after another. */
    const load = () => {
      idleId = timer = 0;
      if (!mq.matches || !near || !canRunLanyard()) return;
      // from here on the badge stays loaded; Lanyard parks its own loop off screen
      io.disconnect();
      preloadLanyardAssets([CARD_FRONT, CARD_BACK]);
      import('@/components/Lanyard').then(
        (m) => {
          if (!cancelled && mq.matches) setLanyard(() => m.default);
        },
        // a chunk that fails to arrive just leaves the hero without the badge
        () => {},
      );
    };
    function whenIdle() {
      if (idleId || timer) return; // already queued
      if (window.requestIdleCallback) idleId = window.requestIdleCallback(load, { timeout: 2000 });
      else timer = window.setTimeout(load, 300);
    }
    const sync = () => {
      if (!mq.matches) {
        cancelPending();
        return setLanyard(null);
      }
      if (!near) return;
      /* While the intro curtain is up the hero can't be seen, and the badge
         holds its drop until the curtain is gone (useSimulationStart). The
         curtain's seconds are exactly the time the badge needs to download and
         compile, so start now rather than after load + idle - that wait used to
         land the badge seconds after the curtain lifted, and the card dropped
         into an already-visible hero instead of as it was revealed. */
      if (document.querySelector('.intro')) {
        cancelPending();
        load();
        return;
      }
      if (document.readyState === 'complete') whenIdle();
      else window.addEventListener('load', whenIdle, { once: true });
    };

    /* Nothing is fetched until the hero is on screen or about to be. The badge
       lives here and nowhere else, so a visit that starts further down the page
       (a restored scroll position) pays for it only on the way back up. Tracked
       until the load actually starts, so leaving the hero while it is still
       queued for an idle moment puts it back on hold. */
    const NEAR_MARGIN = 300;
    const io = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near) sync();
        else cancelPending();
      },
      { rootMargin: `${NEAR_MARGIN}px 0px` },
    );
    io.observe(section);
    /* The observer only reports a frame later, which would queue the badge
       behind every other idle task the page has. Measuring once now keeps it
       first in line, as it was before the observer existed. */
    const rect = section.getBoundingClientRect();
    near = rect.top < window.innerHeight + NEAR_MARGIN && rect.bottom > -NEAR_MARGIN;
    sync();
    mq.addEventListener('change', sync);
    return () => {
      cancelled = true;
      io.disconnect();
      mq.removeEventListener('change', sync);
      cancelPending();
    };
  }, []);

  useEffect(() => {
    const els = titleRef.current?.querySelectorAll('.hero__word');
    if (!els?.length) return;

    let live = true;
    let timer = 0;

    /* That delay is inline, so it applies to every transitioned property on
       the line - including the hover, which then sat idle for up to half a
       second before it moved. Dropping it once the last line has landed keeps
       the reveal staggered and gives the hover its own timing back. */
    const settled = STAGGER_START + (els.length - 1) * STAGGER_STEP + REVEAL_DURATION;

    // starts as the opening curtain lifts, or straight away when there is none
    introLifts.then(() => {
      if (!live) return;
      els.forEach((el, i) => {
        // the reveal is a transition, so the stagger has to be a transitionDelay
        (el as HTMLElement).style.transitionDelay = `${STAGGER_START + i * STAGGER_STEP}s`;
        el.classList.add('animate');
      });
      timer = window.setTimeout(() => {
        els.forEach((el) => ((el as HTMLElement).style.transitionDelay = ''));
      }, settled * 1000);
    });

    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, []);

  /* Scroll drives one variable, which the dot grid reads off, so
     the backdrop tightens and darkens as the hero leaves the viewport. */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    /* Only written when it changes. The variable is inherited, so every write
       restyles the whole hero - and past the first screen it sits at 1.000 for
       the rest of the page, where rewriting it on each scroll frame bought
       nothing. */
    let last = '';
    let raf = 0;
    let y = window.scrollY;
    let vh = window.innerHeight;
    // read in the event, written in the frame - see ScrollProgress
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, y / vh)).toFixed(3);
      if (p === last) return;
      last = p;
      section.style.setProperty('--hero-scroll', p);
    };
    const onScroll = () => {
      y = window.scrollY;
      vh = window.innerHeight;
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* The footage loops forever, and a playing <video> keeps decoding and
     compositing frames whether or not anyone can see it. Pause it once the hero
     has scrolled away and pick it back up on return. Re-run per theme, because
     the element is remounted when the source changes. */
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video || reducedMotion) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(section);
    return () => io.disconnect();
  }, [theme, reducedMotion]);

  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: glide() });
  }, []);

  const scrollToFooter = useCallback(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: glide() });
  }, []);

  return (
    <section className="hero" id="hero" ref={sectionRef}>
      {/* Backdrop for the whole section. Decorative, so it is hidden from
          assistive tech and takes no pointer events; the dot grid and a cream
          scrim paint over it to keep the copy legible. Under
          reduced motion it holds on its first frame instead of looping. */}
      <div className="hero__bg" aria-hidden="true">
        {/* Keyed on the source so a theme change remounts the element. Swapping
            src alone leaves the old footage on screen until something calls
            load(), which React will not do for you. */}
        <video
          key={HERO_VIDEO[theme]}
          ref={videoRef}
          className="hero__bg-video"
          src={HERO_VIDEO[theme]}
          poster={HERO_POSTER[theme]}
          autoPlay={!reducedMotion}
          loop
          muted
          playsInline
          preload="auto"
        />
        <div className="hero__bg-scrim" />
      </div>

      <div className="hero__grid" aria-hidden="true" />

      {Lanyard && (
        <LanyardBoundary>
          <div className="hero__lanyard" aria-hidden="true">
            <Lanyard
              position={[0, 0, 20]}
              gravity={[0, -40, 0]}
              frontImage={CARD_FRONT}
              backImage={CARD_BACK}
              imageFit="cover"
              /* --container-wide + 2 x --gutter (1400 + 2 x 48). The badge rests
                 as if the canvas were this wide and centred; the canvas itself
                 stays full-bleed so a dragged card reaches the screen edge. */
              columnWidth={1496}
            />
          </div>
        </LanyardBoundary>
      )}

      <div className="hero__content">
        <p className="hero__eyebrow">
          <span className="hero__eyebrow-line" />
          <span>UI / UX Designer</span>
          <span className="hero__eyebrow-dot" />
          <span>Product Thinker</span>
        </p>

        {/* One .hero__word span per line: the staggered reveal hangs off them
            and is applied once on mount, and the third line is the one CSS
            paints rust. */}
        <h1 className="hero__title" ref={titleRef}>
          {TITLE_LINES.map((line) => (
            <span className="hero__word" key={line}>
              {line}{' '}
            </span>
          ))}
        </h1>

        <p className="hero__sub">
          I design interfaces where clarity meets delight, turning complex problems{' '}
          <br className="hero__br" />
          into simple, human experiences.
        </p>

        <div className="hero__actions">
          <button
            className="hero__btn hero__btn--primary"
            onClick={() => scrollTo('work')}
            data-cursor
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

      <div className="hero__scroll-nav" ref={scrollNavRef}>
        <button
          className="hero__scroll-btn"
          onClick={scrollToFooter}
          aria-label="Scroll down to footer"
          data-cursor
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
