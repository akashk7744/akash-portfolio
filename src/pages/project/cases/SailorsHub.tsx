import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, type MotionStyle } from 'framer-motion';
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
import './SailorsHub.css';

/* SailorsHUB - "open water".

   A professional network for seafarers, told as one ship's log carried by
   the app's own sea. The page opens and closes on deep water - the store
   art's teal swells, its rings, the porthole mark sending out a ping - and
   between them every chapter is a numbered log entry on a ruled line. The
   brief is laid out the way a passage is planned: where we are (overview
   beside my role), the problem and the heading set against each other, the
   soundings taken, who is on board; then the screens on the horizon, the
   route plotted on a chart, and landfall. */

const MARK_SIZES = '(min-width: 2200px) 573px, (min-width: 1000px) 430px, 233px';
const SHOT_SIZES = '(min-width: 2200px) 370px, 280px';

export default function SailorsHub({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const cs = detail.caseStudy;
  const particulars = [
    { label: 'No.', value: issue },
    ...factsOf(detail),
    { label: 'Category', value: detail.category },
    { label: 'Year', value: detail.year },
  ];

  /* Log entries are numbered in the order they are read. The brief's entries
     only appear with a case study, so the count follows what is on the page. */
  let n = 0;
  const no = () => pad2(++n);

  return (
    <>
      {/* ── Open water: the hero ──────────────────────────────────────── */}
      <section className="sh-deep sh-open" id="overview">
        <div className="sh-open__swell" aria-hidden="true" />
        <div className="sh-hero pd-wrap">
          <Enter className="sh-hero__back">
            <BackLink back={back} />
          </Enter>

          <div className="sh-hero__copy">
            <Enter className="sh-kicker" delay={0.12}>
              {detail.category}
            </Enter>
            <h1 className="sh-hero__title">
              <MaskWords text={detail.title} delay={0.18} />
            </h1>
            <Enter delay={0.3}>
              <p className="sh-hero__desc">{detail.heroDesc}</p>
            </Enter>
            <Enter delay={0.4}>
              <LiveCta detail={detail} />
            </Enter>
          </div>

          <Enter className="sh-hero__port" delay={0.1} y={30}>
            <span className="sh-sonar" aria-hidden="true">
              <span className="sh-sonar__ping" />
            </span>
            <Mark detail={detail} className="sh-porthole" priority sizes={MARK_SIZES} />
          </Enter>
        </div>

        {/* The ship's particulars, ruled across the foot of the water. */}
        <Reveal className="pd-wrap sh-open__foot">
          <dl className="sh-particulars">
            {particulars.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {cs && (
        /* ── Where we are: the overview beside my part in it ─────────── */
        <Chapter id="role" no={no()} kicker="The Vessel & My Role" title="Overview" className="sh-brief">
          <div className="sh-brief__grid">
            <Overview cs={cs} />
            <Reveal className="sh-card sh-brief__role" delay={0.08}>
              <StudySub>My role</StudySub>
              <Role cs={cs} />
            </Reveal>
          </div>
        </Chapter>
      )}

      {/* ── The problem, and the heading set against it ──────────────── */}
      <section className="sh-bearing pd-wrap">
        <div className="sh-bearing__legs">
          <article className="sh-leg sh-card" id="challenge">
            <Head no={no()} kicker="The Problem" title="Challenge" />
            <FadeWords text={detail.challenge} className="sh-leg__text" />
          </article>
          <span className="sh-bearing__turn" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <article className="sh-leg sh-leg--heading sh-deep" id="approach">
            <Head no={no()} kicker="The Solution" title="Approach" />
            <FadeWords text={detail.approach} className="sh-leg__text" />
          </article>
        </div>
        {cs && <Problems cs={cs} className="sh-problems" />}
      </section>

      {cs && (
        <>
          {/* ── The passage plan: heading, soundings, who is on board ─── */}
          <Chapter id="goals" no={no()} kicker="The Heading" title="Goals" className="sh-goals">
            <Goals cs={cs} />
          </Chapter>
          <Chapter id="research" no={no()} kicker="Soundings" title="Product context" className="sh-soundings">
            <Discovery cs={cs} />
          </Chapter>
          <Chapter id="audience" no={no()} kicker="On Board" title="Audience" className="sh-manifest">
            <Audience cs={cs} />
          </Chapter>
        </>
      )}

      {/* ── Screens on the horizon ────────────────────────────────────── */}
      {shots.length > 0 && (
        <section className="sh-horizon" id="screens">
          <div className="pd-wrap">
            <Head no={no()} kicker="Project Screenshots" title="A look inside" />
          </div>
          <div className="sh-horizon__stage">
            <span className="sh-horizon__sea" aria-hidden="true" />
            <ul className="sh-horizon__shots">
              {shots.map((src, i) => (
                <Reveal as="li" key={src} className="sh-horizon__item" delay={i * 0.1}>
                  <ShotButton
                    src={src}
                    index={i}
                    title={detail.title}
                    open={open}
                    caption={cs?.captions?.[i]}
                    className="sh-horizon__shot"
                    sizes={SHOT_SIZES}
                  />
                  <span className="sh-horizon__num" aria-hidden="true">
                    {pad2(i + 1)}
                  </span>
                </Reveal>
              ))}
            </ul>
          </div>
          {cs && <ScreenNotes cs={cs} open={open} className="pd-wrap" />}
        </section>
      )}

      {/* ── The route, plotted on a chart ─────────────────────────────── */}
      <Route no={no()} steps={detail.process} />

      {cs && (
        <>
          <Chapter id="features" no={no()} kicker="Key Features" title="What’s aboard" className="sh-aboard">
            <Features cs={cs} look="cards" />
          </Chapter>

          <Chapter id="structure" no={no()} kicker="Information Architecture" title="The chart">
            <div className="st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </Chapter>

          <Chapter id="system" no={no()} kicker="Design System" title="Signal colours">
            <Palette cs={cs} />
          </Chapter>
        </>
      )}

      {/* ── Landfall: the outcome, back on deep water ─────────────────── */}
      <section className="sh-deep sh-landfall" id="outcome">
        <div className="sh-open__swell sh-open__swell--top" aria-hidden="true" />
        <div className="pd-wrap sh-outcome">
          <div className="sh-outcome__aside">
            <Mark detail={detail} className="sh-porthole sh-porthole--sm" decorative />
            <Head no={no()} kicker="The Impact" title="Outcome" />
          </div>
          <div className="sh-outcome__body">
            <FadeWords text={detail.outcome} className="sh-outcome__text" />
            <Reveal className="sh-outcome__foot" delay={0.1}>
              <LiveStatus detail={detail} />
              <ToolTags tools={detail.tools} />
              <LiveCta detail={detail} />
            </Reveal>
            {cs && <Impact cs={cs} />}
          </div>
        </div>
      </section>
    </>
  );
}

/** A log entry's heading: its number, a ruled line, the kicker, the title. */
function Head({ no, kicker, title }: { no: string; kicker: string; title: string }) {
  return (
    <Reveal className="sh-head">
      <p className="sh-head__meta">
        <span className="sh-head__no">{no}</span>
        <span className="sh-head__rule" aria-hidden="true" />
        <span className="sh-head__kicker">{kicker}</span>
      </p>
      <h2 className="sh-title">
        <MaskWords text={title} />
      </h2>
    </Reveal>
  );
}

function Chapter({
  id,
  no,
  kicker,
  title,
  className,
  children,
}: {
  id: string;
  no: string;
  kicker: string;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`sh-chapter pd-wrap ${className ?? ''}`}>
      <Head no={no} kicker={kicker} title={title} />
      <div className="sh-chapter__body">{children}</div>
    </section>
  );
}

/** Four waypoints on one line, which draws itself as the section is read. */
function Route({ no, steps }: { no: string; steps: { title: string; desc: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] });
  const draw = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  return (
    <section className="sh-route pd-wrap" id="process">
      <div className="sh-route__chart">
        <Head no={no} kicker="Design Process" title="How we got there" />
        <ol className="sh-route__list" ref={ref}>
          <span className="sh-route__line" aria-hidden="true">
            <motion.span
              className="sh-route__fill"
              /* one value; the stylesheet decides whether the line runs across or down */
              style={{ '--draw': reduce ? 1 : draw } as unknown as MotionStyle}
            />
          </span>
          {steps.map((step, i) => (
            <Reveal as="li" key={step.title} className="sh-waypoint" delay={i * 0.1}>
              <span className="sh-waypoint__pin" aria-hidden="true" />
              <span className="sh-waypoint__num">{pad2(i + 1)}</span>
              <h3 className="sh-waypoint__title">{step.title}</h3>
              <p className="sh-waypoint__desc">{step.desc}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
