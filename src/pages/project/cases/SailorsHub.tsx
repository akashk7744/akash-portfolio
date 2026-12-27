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
  StudySection,
  StudySub,
} from '../study';
import './SailorsHub.css';

/* SailorsHUB - "the log".

   A professional network for seafarers, told the way a ship records its
   passage: the facts ruled into a logbook header, the brief entered as
   numbered log entries, the three screens standing on a horizon, and the
   process plotted as a route between four waypoints that draws itself as
   you scroll. The app's mark is a porthole, so it is cropped to one. */

export default function SailorsHub({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const logHead = [
    { label: 'No.', value: issue },
    ...factsOf(detail),
    { label: 'Category', value: detail.category },
    { label: 'Year', value: detail.year },
  ];

  const cs = detail.caseStudy;

  /* The brief, entered in the log. The original challenge and approach keep
     their entries; the case study adds its own, in the order a voyage is
     planned: the vessel, the problem, the solution, the heading, the
     soundings taken, and who is on board. */
  const entries: { id: string; kicker: string; title: string; body: string; more?: ReactNode }[] = [
    ...(cs
      ? [
          {
            id: 'role',
            kicker: 'The Vessel & My Role',
            title: 'Overview',
            body: '',
            more: (
              <>
                <Overview cs={cs} />
                <StudySub>My role</StudySub>
                <Role cs={cs} />
              </>
            ),
          },
        ]
      : []),
    {
      id: 'challenge',
      kicker: 'The Problem',
      title: 'Challenge',
      body: detail.challenge,
      more: cs && <Problems cs={cs} />,
    },
    { id: 'approach', kicker: 'The Solution', title: 'Approach', body: detail.approach },
    ...(cs
      ? [
          { id: 'goals', kicker: 'The Heading', title: 'Goals', body: '', more: <Goals cs={cs} /> },
          { id: 'research', kicker: 'Soundings', title: 'Discovery', body: '', more: <Discovery cs={cs} /> },
          { id: 'audience', kicker: 'On Board', title: 'Audience', body: '', more: <Audience cs={cs} /> },
        ]
      : []),
  ];

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="sh-hero pd-wrap" id="overview">
        <Enter className="sh-hero__back">
          <BackLink back={back} />
        </Enter>

        <Enter className="sh-hero__port" delay={0.1} y={30}>
          <Mark detail={detail} className="sh-porthole" priority />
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
      </section>

      {/* ── The logbook: facts as a ruled header, the brief as entries ─ */}
      <section className="sh-log pd-wrap" id="log">
        <Reveal>
          <dl className="sh-log__head">
            {logHead.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {entries.map((e, i) => (
          <article className="sh-entry" id={e.id} key={e.id}>
            <Reveal className="sh-entry__no">
              <span className="sh-entry__label">Entry</span>
              <span className="sh-entry__num">{pad2(i + 1)}</span>
            </Reveal>
            <Reveal className="sh-entry__head" delay={0.05}>
              <p className="sh-kicker">{e.kicker}</p>
              <h2 className="sh-entry__title">
                <MaskWords text={e.title} />
              </h2>
            </Reveal>
            <div className="sh-entry__text">
              {e.body && <FadeWords text={e.body} />}
              {e.more}
            </div>
          </article>
        ))}
      </section>

      {/* ── Screens on the horizon ────────────────────────────────────── */}
      {shots.length > 0 && (
        <section className="sh-sea" id="screens">
          <Reveal className="pd-wrap sh-sea__head">
            <p className="sh-kicker">Project Screenshots</p>
            <h2 className="sh-section-title">A look inside</h2>
          </Reveal>
          <div className="sh-sea__line">
            <span className="sh-sea__horizon" aria-hidden="true" />
            <ul className="sh-sea__shots">
              {shots.map((src, i) => (
                <Reveal as="li" key={src} className="sh-sea__item" delay={i * 0.1}>
                  <ShotButton
                    src={src}
                    index={i}
                    title={detail.title}
                    open={open}
                    caption={cs?.captions?.[i]}
                    className="sh-sea__shot"
                  />
                  <span className="sh-sea__num" aria-hidden="true">
                    {pad2(i + 1)}
                  </span>
                </Reveal>
              ))}
            </ul>
          </div>
          {cs && <ScreenNotes cs={cs} open={open} className="pd-wrap" />}
        </section>
      )}

      {/* ── The route ─────────────────────────────────────────────────── */}
      <Route steps={detail.process} />

      {cs && (
        <>
          {/* ── What's aboard ───────────────────────────────────────────── */}
          <StudySection id="features" label="Key Features" title="What’s aboard" className="sh-study">
            <Features cs={cs} />
          </StudySection>

          {/* ── The chart: navigation and journeys ─────────────────────── */}
          <StudySection
            id="structure"
            label="Information Architecture"
            title="The chart"
            layout="stack"
            className="sh-study"
          >
            <div className="st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </StudySection>

          {/* ── Signal colours ──────────────────────────────────────────── */}
          <StudySection id="system" label="Design System" title="Signal colours" className="sh-study">
            <Palette cs={cs} />
          </StudySection>
        </>
      )}

      {/* ── Outcome ───────────────────────────────────────────────────── */}
      <section className="sh-outcome pd-wrap" id="outcome">
        <Reveal className="sh-outcome__aside">
          <Mark detail={detail} className="sh-porthole sh-porthole--sm" decorative />
          <div>
            <p className="sh-kicker">The Impact</p>
            <h2 className="sh-section-title">Outcome</h2>
          </div>
        </Reveal>
        <div className="sh-outcome__body">
          <FadeWords text={detail.outcome} className="sh-outcome__text" />
          <Reveal className="sh-outcome__foot" delay={0.1}>
            <LiveStatus detail={detail} />
            <ToolTags tools={detail.tools} />
            <LiveCta detail={detail} />
          </Reveal>
          {cs && <Impact cs={cs} />}
        </div>
      </section>
    </>
  );
}

/** Four waypoints on one line, which draws itself as the section is read. */
function Route({ steps }: { steps: { title: string; desc: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] });
  const draw = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  return (
    <section className="sh-route pd-wrap" id="process">
      <Reveal className="sh-route__head">
        <p className="sh-kicker">Design Process</p>
        <h2 className="sh-section-title">How we got there</h2>
      </Reveal>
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
    </section>
  );
}
