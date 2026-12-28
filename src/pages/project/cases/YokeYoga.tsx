import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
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
import { EASE, factsOf, pad2, type CaseProps } from '../utils';
import {
  Audience,
  Discovery,
  Features,
  Flows,
  Goals,
  Impact,
  Overview,
  Palette,
  Problems,
  Role,
  ScreenNotes,
  SiteMap,
  StudySub,
} from '../study';
import './YokeYoga.css';

/* Yoke Yoga - "sunrise practice".

   A morning practice, read slowly. The page opens on the app's own saffron
   ground with a sun rising behind the store illustration (its first two
   graphics, the two halves of one picture, joined again). The chapters
   between breathe in and out: each is a wide column of text beside a soft
   mat - a card, a list, the challenge's consequences - and the two swap
   sides from one chapter to the next. The process traces the sun's path from
   first light to dusk, the screens run past as a reel, and the outcome is a
   parchment card held on saffron as the sun goes down. */

const PANO_SIZES =
  '(min-width: 2200px) 405px, (min-width: 1200px) 300px, (min-width: 481px) 256px, 45vw';

export default function YokeYoga({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const facts = factsOf(detail);
  const cs = detail.caseStudy;
  const reduce = useReducedMotion();

  return (
    <>
      {/* ── Sunrise: the hero on saffron ──────────────────────────────── */}
      <section className="yk-sunrise" id="overview">
        <div className="pd-wrap yk-hero">
          <Enter className="yk-hero__back">
            <BackLink back={back} />
          </Enter>

          <div className="yk-hero__copy">
            <Enter delay={0.1}>
              <p className="yk-pill">
                <span className="yk-pill__no">{issue}</span>
                <span>{detail.category}</span>
                <span aria-hidden="true">·</span>
                <span>{detail.year}</span>
              </p>
            </Enter>

            <h1 className="yk-hero__title">
              <MaskWords text={detail.title} delay={0.15} />
            </h1>

            <Enter delay={0.3}>
              <p className="yk-hero__desc">{detail.heroDesc}</p>
            </Enter>

            <Enter delay={0.4}>
              <LiveCta detail={detail} />
            </Enter>

            <Enter delay={0.5}>
              <dl className="yk-facts">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Enter>
          </div>

          <div className="yk-hero__art">
            {/* The sun comes up from the band's lower edge, behind the art. */}
            <motion.span
              className="yk-sun"
              aria-hidden="true"
              initial={reduce ? undefined : { opacity: 0, y: 48 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 1.8, ease: EASE, delay: 0.1 }}
            />
            {shots.length >= 2 && (
              <Enter className="yk-pano" delay={0.25} y={28}>
                <ShotButton
                  src={shots[0]}
                  index={0}
                  title={detail.title}
                  open={open}
                  priority
                  caption={cs?.captions?.[0]}
                  sizes={PANO_SIZES}
                  className="yk-pano__half"
                />
                <ShotButton
                  src={shots[1]}
                  index={1}
                  title={detail.title}
                  open={open}
                  priority
                  caption={cs?.captions?.[1]}
                  sizes={PANO_SIZES}
                  className="yk-pano__half"
                />
              </Enter>
            )}
          </div>
        </div>
      </section>

      {cs && (
        <>
          {/* ── In: the product beside my part in it ─────────────────── */}
          <section id="role" className="yk-sec yk-spread pd-wrap">
            <div>
              <Head kicker="Overview & Role" title="Yoga, one short video at a time" />
              <Overview cs={cs} />
            </div>
            <Reveal className="yk-mat yk-role" delay={0.08}>
              <StudySub>My role</StudySub>
              <Role cs={cs} />
            </Reveal>
          </section>

          {/* ── Out: the heading on the left, the aims on two mats ───── */}
          <section id="goals" className="yk-sec yk-spread yk-spread--flip pd-wrap">
            <Head kicker="Project Goals" title="What the practice is for" />
            <Reveal className="yk-goals" delay={0.08}>
              <Goals cs={cs} />
            </Reveal>
          </section>

          {/* ── In: what the research found, and who it is for ────────── */}
          <section id="research" className="yk-sec yk-spread pd-wrap">
            <Head kicker="Product context" title="Where the design started" className="yk-spread__full" />
            <Reveal className="yk-discovery">
              <Discovery cs={cs} />
            </Reveal>
            <Reveal className="yk-mat yk-mat--sun yk-audience" delay={0.08}>
              <StudySub id="audience">Who it’s for</StudySub>
              <Audience cs={cs} />
            </Reveal>
          </section>
        </>
      )}

      {/* ── Out: the challenge, its consequences on the mat beside it ──── */}
      <section id="challenge" className="yk-sec yk-spread yk-spread--flip pd-wrap">
        <div className="yk-spread__end">
          <Head kicker="The Problem" title="Challenge" />
          <FadeWords text={detail.challenge} className="yk-quote" />
        </div>
        {cs && (
          <Reveal className="yk-mat yk-problems yk-spread__start" delay={0.08}>
            <Problems cs={cs} />
          </Reveal>
        )}
      </section>

      {/* ── In: the approach, the app's mark rising beside it ─────────── */}
      <section id="approach" className="yk-sec yk-spread pd-wrap">
        <div>
          <Head kicker="The Solution" title="Approach" />
          <FadeWords text={detail.approach} className="yk-body" />
        </div>
        <Reveal className="yk-dawn" delay={0.1}>
          <span className="yk-dawn__disc" aria-hidden="true">
            <Mark detail={detail} className="yk-dawn__mark" decorative />
          </span>
        </Reveal>
      </section>

      {/* ── The sun's path: four steps from first light to dusk ────────── */}
      <section id="process" className="yk-sec pd-wrap">
        <Head kicker="Design Process" title="From concept to system" />
        <div className="yk-cycle">
          <svg
            className="yk-cycle__arc"
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M125 115 A500 280 0 0 1 875 115" vectorEffect="non-scaling-stroke" />
          </svg>
          <ol className="yk-cycle__steps">
            {detail.process.map((step, i) => (
              <Reveal as="li" key={step.title} className="yk-step" delay={i * 0.12}>
                <span className="yk-step__sun" aria-hidden="true">
                  {pad2(i + 1)}
                </span>
                <h3 className="yk-step__title">{step.title}</h3>
                <p className="yk-step__desc">{step.desc}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ── The reel: every screen, in a strip that swipes ─────────────── */}
      {shots.length > 0 && (
        <section id="screens" className="yk-band">
          <div className="pd-wrap">
            <Head kicker="Project Screenshots" title="A look inside" />
          </div>
          <Reel shots={shots} title={detail.title} captions={cs?.captions} open={open} />
          {cs && <ScreenNotes cs={cs} open={open} className="pd-wrap yk-notes" />}
        </section>
      )}

      {cs && (
        <>
          <section id="features" className="yk-sec pd-wrap">
            <Head kicker="Key Features" title="Built for a daily habit" />
            <div className="yk-features">
              <Features cs={cs} look="cards" />
            </div>
          </section>

          <section id="structure" className="yk-sec pd-wrap">
            <Head kicker="Information Architecture" title="How the app is laid out" />
            <div className="st-structure yk-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </section>

          <section id="system" className="yk-sec yk-spread yk-spread--flip pd-wrap">
            <Head kicker="Design System" title="Saffron and parchment" />
            <Reveal className="yk-system" delay={0.08}>
              <Palette cs={cs} />
            </Reveal>
          </section>
        </>
      )}

      {/* ── Dusk: the outcome on a parchment card, back on saffron ─────── */}
      <section id="outcome" className="yk-dusk">
        <div className={`pd-wrap yk-dusk__inner ${cs ? 'yk-dusk__inner--split' : ''}`}>
          <div className="yk-dusk__lead">
            <Mark detail={detail} className="yk-dusk__mark" />
            <Head kicker="The Impact" title="Outcome" />
            <FadeWords text={detail.outcome} className="yk-dusk__text" />
            <Reveal className="yk-dusk__foot" delay={0.1}>
              <LiveStatus detail={detail} />
              <ToolTags tools={detail.tools} />
            </Reveal>
          </div>
          {cs && (
            <div className="yk-dusk__art">
              {/* the sun going down behind the card */}
              <span className="yk-dusk__sun" aria-hidden="true" />
              <Reveal className="yk-closing" delay={0.1}>
                <Impact cs={cs} className="yk-closing__impact" />
              </Reveal>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

/** A chapter's head: the kicker in a saffron pill, the title in the serif. */
function Head({ kicker, title, className }: { kicker: string; title: string; className?: string }) {
  return (
    <Reveal className={`yk-head ${className ?? ''}`}>
      <p className="yk-pill">{kicker}</p>
      <h2 className="yk-title">
        <MaskWords text={title} />
      </h2>
    </Reveal>
  );
}

/** One segment of the reel's progress line, filled as far as the strip has
    been seen. scaleX only, so it composites. */
function Segment({ seen, index, count }: { seen: MotionValue<number>; index: number; count: number }) {
  const scaleX = useTransform(seen, (v) => Math.min(1, Math.max(0, v * count - index)));
  return (
    <span className="yk-reel__seg">
      <motion.span className="yk-reel__fill" style={{ scaleX }} />
    </span>
  );
}

/**
 * Every screen in a horizontal strip that snaps frame by frame - swiped on a
 * phone, scrolled or stepped with the arrows on a desktop, tabbed through
 * frame by frame from the keyboard. Beneath it a thin segmented line, one
 * segment per screen, fills as far as the strip has been seen.
 */
function Reel({
  shots,
  title,
  captions,
  open,
}: {
  shots: string[];
  title: string;
  captions?: string[];
  open: (i: number) => void;
}) {
  const track = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const seen = useMotionValue(0);
  const [edges, setEdges] = useState({ scrollable: true, start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      const x = el.scrollLeft;
      seen.set(el.scrollWidth > 0 ? (x + el.clientWidth) / el.scrollWidth : 1);
      const next = { scrollable: max > 2, start: x <= 2, end: x >= max - 2 };
      setEdges((prev) =>
        prev.scrollable === next.scrollable && prev.start === next.start && prev.end === next.end
          ? prev
          : next,
      );
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    el.addEventListener('scroll', schedule, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener('scroll', schedule);
      cancelAnimationFrame(raf);
    };
  }, [seen]);

  /* A step is all but one of the frames in view, so the last one seen stays
     on screen as the anchor. */
  const step = (dir: 1 | -1) => {
    const el = track.current;
    const item = el?.firstElementChild as HTMLElement | null;
    if (!el || !item) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const frame = item.offsetWidth + gap;
    const by = frame * Math.max(1, Math.floor(el.clientWidth / frame) - 1);
    el.scrollBy({ left: dir * by, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="yk-reel">
      <ul className="yk-reel__track" ref={track} aria-label={`${title} screens`}>
        {shots.map((src, i) => (
          <li key={src} className="yk-reel__item">
            <ShotButton
              src={src}
              index={i}
              title={title}
              open={open}
              caption={captions?.[i]}
              className="yk-reel__shot"
            />
            <span className="yk-reel__n" aria-hidden="true">
              {pad2(i + 1)}
            </span>
          </li>
        ))}
      </ul>

      {edges.scrollable && (
        <div className="pd-wrap yk-reel__bar">
          <span className="yk-reel__segs" aria-hidden="true">
            {shots.map((src, i) => (
              <Segment key={src} seen={seen} index={i} count={shots.length} />
            ))}
          </span>
          <button
            type="button"
            className="yk-reel__btn"
            onClick={() => step(-1)}
            disabled={edges.start}
            aria-label="Previous screens"
            data-cursor
          >
            <ArrowLeft size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="yk-reel__btn"
            onClick={() => step(1)}
            disabled={edges.end}
            aria-label="Next screens"
            data-cursor
          >
            <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
