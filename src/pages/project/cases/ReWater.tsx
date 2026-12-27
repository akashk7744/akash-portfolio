import { useEffect, useRef, type CSSProperties } from 'react';
import { observeReveal } from '@/hooks/useReveal';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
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
import './ReWater.css';

/* Plataforma RE Water - "the flow".

   Water made from air, metered and paid for in an app. The page runs as one
   current: the story on the left and the six screens cascading down the
   right in two staggered streams that drift at different speeds as you
   scroll. Between challenge and approach a graduated gauge fills like a
   measuring cylinder - the metering at the heart of the product - and each
   process step is marked by a drop that fills as it arrives. */

const SPRING = { stiffness: 140, damping: 30, mass: 0.4 };

export default function ReWater({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const facts = factsOf(detail);
  const flowRef = useRef<HTMLDivElement>(null);
  const gaugeRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const wide = useMediaQuery('(min-width: 961px)');
  const drift = !reduce && wide;
  const cs = detail.caseStudy;

  /* Two streams, two speeds: the left one lags, the right one leads. */
  const { scrollYProgress: flow } = useScroll({
    target: flowRef,
    offset: ['start end', 'end start'],
  });
  const leftY = useTransform(flow, [0, 1], ['4%', '-6%']);
  const rightY = useTransform(flow, [0, 1], ['12%', '-14%']);

  const { scrollYProgress: level } = useScroll({
    target: gaugeRef,
    offset: ['start 70%', 'end 55%'],
  });
  const fill = useSpring(level, SPRING);

  const streams = [shots.filter((_, i) => i % 2 === 0), shots.filter((_, i) => i % 2 === 1)];

  return (
    <>
      <div className="rw-flow pd-wrap" ref={flowRef}>
        {/* ── The story ─────────────────────────────────────────────── */}
        <div className="rw-story">
          <section className="rw-hero" id="overview">
            <Enter>
              <BackLink back={back} />
            </Enter>
            <Enter className="rw-kicker" delay={0.1}>
              <span className="rw-kicker__issue">{issue}</span>
              {detail.category} · {detail.year}
            </Enter>
            <h1 className="rw-hero__title">
              <MaskWords text={detail.title} delay={0.15} />
            </h1>
            <Enter delay={0.3}>
              <p className="rw-hero__desc">{detail.heroDesc}</p>
            </Enter>
            <Enter delay={0.4}>
              <LiveCta detail={detail} />
            </Enter>
            <Enter delay={0.5}>
              <dl className="rw-readouts">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Enter>
          </section>

          {/* The source: what the product is, and my part in it. */}
          {cs && (
            <section className="rw-passage rw-passage--lead" id="role">
              <Reveal>
                <p className="rw-kicker">Overview &amp; Role</p>
                <h2 className="rw-title">
                  <MaskWords text="The source" />
                </h2>
              </Reveal>
              <div className="rw-passage__study">
                <Overview cs={cs} />
                <StudySub>My role</StudySub>
                <Role cs={cs} />
              </div>
            </section>
          )}

          {/* Challenge and approach share one graduated gauge. */}
          <div className="rw-gauge" ref={gaugeRef}>
            <span className="rw-gauge__tube" aria-hidden="true">
              <motion.span
                className="rw-gauge__water"
                style={{ '--level': reduce ? 1 : fill } as unknown as MotionStyle}
              />
            </span>

            <section className="rw-passage" id="challenge">
              <Reveal>
                <p className="rw-kicker">The Problem</p>
                <h2 className="rw-title">
                  <MaskWords text="Challenge" />
                </h2>
              </Reveal>
              <FadeWords text={detail.challenge} className="rw-passage__text" />
              {cs && <Problems cs={cs} />}
            </section>

            <section className="rw-passage" id="approach">
              <Reveal>
                <p className="rw-kicker">The Solution</p>
                <h2 className="rw-title">
                  <MaskWords text="Approach" />
                </h2>
              </Reveal>
              <FadeWords text={detail.approach} className="rw-passage__text" />
            </section>
          </div>

          {/* Downstream of the brief: aims, what informed them, who they serve. */}
          {cs && (
            <section className="rw-passage rw-passage--after" id="goals">
              <Reveal>
                <p className="rw-kicker">Project Goals</p>
                <h2 className="rw-title">
                  <MaskWords text="What it should do" />
                </h2>
              </Reveal>
              <div className="rw-passage__study">
                <Goals cs={cs} />
                <StudySub id="research">Research &amp; discovery</StudySub>
                <Discovery cs={cs} />
                <StudySub id="audience">Who it’s for</StudySub>
                <Audience cs={cs} />
              </div>
            </section>
          )}
        </div>

        {/* ── The cascade ───────────────────────────────────────────── */}
        {shots.length > 0 && (
          <div className="rw-cascade" aria-label="Project screenshots" role="group">
            {streams.map((stream, s) => (
              <motion.ul
                key={s}
                className={`rw-stream rw-stream--${s}`}
                style={drift ? { y: s === 0 ? leftY : rightY } : undefined}
              >
                {stream.map((src) => {
                  const i = shots.indexOf(src);
                  return (
                    <Reveal as="li" key={src} className="rw-stream__item" delay={s * 0.12}>
                      <ShotButton
                        src={src}
                        index={i}
                        title={detail.title}
                        open={open}
                        priority={i < 2}
                        caption={cs?.captions?.[i]}
                        className="rw-shot"
                      />
                    </Reveal>
                  );
                })}
              </motion.ul>
            ))}
          </div>
        )}
      </div>

      {cs && (
        <div className="pd-wrap rw-notes" id="screens">
          <ScreenNotes cs={cs} open={open} />
        </div>
      )}

      {/* ── Process: drops filling ────────────────────────────────────── */}
      <section className="rw-process pd-wrap" id="process">
        <Reveal className="rw-process__head">
          <p className="rw-kicker">Design Process</p>
          <h2 className="rw-title">How we got there</h2>
        </Reveal>
        <Steps steps={detail.process} />
      </section>

      {cs && (
        <>
          <StudySection id="features" label="Key Features" title="Clear water, clear numbers" className="rw-study">
            <Features cs={cs} />
          </StudySection>

          <StudySection
            id="structure"
            label="Information Architecture"
            title="Where everything flows"
            layout="stack"
            className="rw-study"
          >
            <div className="st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </StudySection>

          <StudySection id="system" label="Design System" title="Aqua, teal and mist" className="rw-study">
            <Palette cs={cs} />
          </StudySection>
        </>
      )}

      {/* ── Outcome ───────────────────────────────────────────────────── */}
      <section className="rw-outcome" id="outcome">
        <div className="pd-wrap rw-outcome__inner">
          <div>
            <Reveal>
              <p className="rw-kicker">The Impact</p>
              <h2 className="rw-title">Outcome</h2>
            </Reveal>
            <FadeWords text={detail.outcome} className="rw-outcome__text" />
            <Reveal className="rw-outcome__foot" delay={0.1}>
              <LiveStatus detail={detail} />
              <ToolTags tools={detail.tools} />
              <LiveCta detail={detail} />
            </Reveal>
            {cs && <Impact cs={cs} />}
          </div>
          <Reveal className="rw-outcome__mark" delay={0.15}>
            <Mark detail={detail} />
          </Reveal>
        </div>
      </section>
    </>
  );
}

/** Each step is marked by a drop that fills, in turn, once the list is seen. */
function Steps({ steps }: { steps: { title: string; desc: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    return observeReveal(el);
  }, [reduce]);

  return (
    <ol className="rw-steps" ref={ref}>
      {steps.map((step, i) => (
        <li key={step.title} className="rw-step" style={{ '--d': `${i * 0.15}s` } as CSSProperties}>
          <span className="rw-drop" aria-hidden="true">
            <span className="rw-drop__num">{pad2(i + 1)}</span>
          </span>
          <h3 className="rw-step__title">{step.title}</h3>
          <p className="rw-step__desc">{step.desc}</p>
        </li>
      ))}
    </ol>
  );
}
