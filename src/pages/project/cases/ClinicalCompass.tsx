import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { observeReveal } from '@/hooks/useReveal';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  BackLink,
  Enter,
  FadeWords,
  LiveCta,
  LiveStatus,
  Mark,
  MaskWords,
  Reveal,
  ShotButton,
  ToolTags,
} from '../shared';
import { factsOf, pad2, type CaseProps } from '../utils';
import './ClinicalCompass.css';

/* Clinical Compass MD - "the record".

   A decision-support tool for physicians: precise, structured, calm. The hero
   is a dark panel in the navy of the product's own screens, with three of
   them standing in depth and the facts ruled beneath like the header of a
   chart. The brief reads beside a sticky index, the process borrows the
   app's own "step 1 of 4" stepper, and the seven screens sit in one strip
   you can step through at full height. */

export default function ClinicalCompass({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const facts = factsOf(detail);
  const stack = shots.slice(0, 3);

  return (
    <>
      {/* ── Hero: dark panel ──────────────────────────────────────────── */}
      <section className="cc-hero cc-dark" id="overview">
        <div className="pd-wrap cc-hero__inner">
          <Enter className="cc-hero__back">
            <BackLink back={back} />
          </Enter>

          <div className="cc-hero__copy">
            <Enter className="cc-kicker" delay={0.1}>
              <span className="cc-kicker__issue">{issue}</span>
              {detail.category} · {detail.year}
            </Enter>
            <h1 className="cc-hero__title">
              <MaskWords text={detail.title} delay={0.15} />
            </h1>
            <Enter delay={0.3}>
              <p className="cc-hero__desc">{detail.heroDesc}</p>
            </Enter>
            <Enter delay={0.4}>
              <LiveCta detail={detail} />
            </Enter>
          </div>

          {/* Three screens in depth: the first in front, the next two behind. */}
          <div className="cc-stack">
            {stack.map((src, i) => (
              <Enter
                key={src}
                className={`cc-stack__item cc-stack__item--${i}`}
                delay={0.25 + i * 0.1}
                y={40}
              >
                <ShotButton
                  src={src}
                  index={i}
                  title={detail.title}
                  open={open}
                  priority={i === 0}
                  className="cc-stack__shot"
                />
              </Enter>
            ))}
          </div>

          <Reveal className="cc-record">
            <dl>
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ── Brief beside a sticky index ───────────────────────────────── */}
      <Brief challenge={detail.challenge} approach={detail.approach} />

      {/* ── Process as the app's stepper ──────────────────────────────── */}
      <section className="cc-process pd-wrap" id="process">
        <Reveal className="cc-process__head">
          <p className="cc-kicker">Design Process</p>
          <h2 className="cc-title">How we got there</h2>
        </Reveal>
        <Stepper steps={detail.process} />
      </section>

      {/* ── The screens, one strip ────────────────────────────────────── */}
      {shots.length > 0 && <Strip shots={shots} title={detail.title} open={open} />}

      {/* ── Outcome ───────────────────────────────────────────────────── */}
      <section className="cc-outcome pd-wrap" id="outcome">
        <div className="cc-outcome__story">
          <Reveal>
            <p className="cc-kicker">The Impact</p>
            <h2 className="cc-title">Outcome</h2>
          </Reveal>
          <FadeWords text={detail.outcome} className="cc-outcome__text" />
        </div>
        <Reveal className="cc-outcome__side" delay={0.1}>
          <div className="cc-outcome__app">
            <Mark detail={detail} className="cc-outcome__mark" />
            <span>
              <span className="cc-outcome__name">{detail.title}</span>
              <span className="cc-outcome__meta">
                {detail.category} · {detail.year}
              </span>
            </span>
          </div>
          <LiveStatus detail={detail} />
          <div>
            <p className="cc-outcome__label">Made with</p>
            <ToolTags tools={detail.tools} />
          </div>
          <LiveCta detail={detail} />
        </Reveal>
      </section>
    </>
  );
}

/** The app's own stepper: one segment per step, filling in turn once the
    row is seen. */
function Stepper({ steps }: { steps: { title: string; desc: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    return observeReveal(el);
  }, [reduce]);

  return (
    <ol className="cc-stepper" ref={ref}>
      {steps.map((step, i) => (
        <li key={step.title} className="cc-step" style={{ '--d': `${i * 180}ms` } as CSSProperties}>
          <span className="cc-step__bar" aria-hidden="true" />
          <span className="cc-step__count">
            Step {i + 1} of {steps.length}
          </span>
          <h3 className="cc-step__title">{step.title}</h3>
          <p className="cc-step__desc">{step.desc}</p>
        </li>
      ))}
    </ol>
  );
}

const BRIEF_IDS = ['challenge', 'approach'];

/** Challenge and approach, with an index that marks which one is being read. */
function Brief({ challenge, approach }: { challenge: string; approach: string }) {
  const items = [
    { id: 'challenge', kicker: 'The Problem', title: 'Challenge', body: challenge },
    { id: 'approach', kicker: 'The Solution', title: 'Approach', body: approach },
  ];
  const [active, setActive] = useState(items[0].id);

  useEffect(() => {
    const els = BRIEF_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-40% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="cc-brief pd-wrap" aria-label="Brief">
      <nav className="cc-brief__index" aria-label="Brief sections">
        <ol>
          {items.map((it, i) => (
            <li key={it.id} className={active === it.id ? 'is-active' : ''}>
              <span className="cc-brief__num">{pad2(i + 1)}</span>
              {it.title}
            </li>
          ))}
        </ol>
      </nav>
      <div className="cc-brief__body">
        {items.map((it) => (
          <article key={it.id} id={it.id} className="cc-brief__item">
            <Reveal>
              <p className="cc-kicker">{it.kicker}</p>
              <h2 className="cc-title">
                <MaskWords text={it.title} />
              </h2>
            </Reveal>
            <FadeWords text={it.body} className="cc-brief__text" />
          </article>
        ))}
      </div>
    </section>
  );
}

/**
 * Every screen at a readable height in one horizontal strip. It scrolls and
 * snaps natively - swipe, trackpad or shift-wheel - and the buttons step it
 * one screen at a time for everyone else.
 */
function Strip({
  shots,
  title,
  open,
}: {
  shots: string[];
  title: string;
  open: (i: number) => void;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [sync]);

  const step = (dir: 1 | -1) => {
    const el = ref.current;
    const item = el?.querySelector('li');
    if (!el || !item) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: dir * (item.getBoundingClientRect().width + 24),
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  return (
    <section className="cc-strip cc-dark" id="screens">
      <div className="pd-wrap cc-strip__head">
        <Reveal>
          <p className="cc-kicker">Project Screenshots</p>
          <h2 className="cc-title">A look inside</h2>
        </Reveal>
        <div className="cc-strip__controls">
          <button
            type="button"
            className="cc-strip__btn"
            onClick={() => step(-1)}
            disabled={edge.start}
            aria-label="Previous screens"
            data-cursor
          >
            <ChevronLeft size={18} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="cc-strip__btn"
            onClick={() => step(1)}
            disabled={edge.end}
            aria-label="Next screens"
            data-cursor
          >
            <ChevronRight size={18} strokeWidth={2} />
          </button>
        </div>
      </div>
      <ul className="cc-strip__track" ref={ref} onScroll={sync}>
        {shots.map((src, i) => (
          <li key={src} className="cc-strip__item">
            <ShotButton src={src} index={i} title={title} open={open} className="cc-strip__shot" />
            <span className="cc-strip__num" aria-hidden="true">
              {pad2(i + 1)} / {pad2(shots.length)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
