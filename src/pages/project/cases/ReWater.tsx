import { useEffect, useRef, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { observeReveal } from '@/hooks/useReveal';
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
import './ReWater.css';

/* Plataforma RE Water - "the meter statement".

   Water made from air, metered and paid for in an app. The page reads like a
   well-made utility statement: a letterhead with the product's mark, a meter
   readout beside the title, then every chapter set as a statement section -
   its heading a line item with a dotted leader to a drop, its lists itemised
   rows with leaders of their own. Challenge and approach stand as before and
   after; the screens stand in a tank of water; the process is read off four
   gauges; and the outcome closes the statement as its total. */

export default function ReWater({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const cs = detail.caseStudy;
  const readings = [...factsOf(detail), { label: 'Year', value: detail.year }];

  return (
    <>
      {/* ── Statement header ──────────────────────────────────────────── */}
      <section className="rw-hero pd-wrap" id="overview">
        <Enter>
          <BackLink back={back} />
        </Enter>

        <Enter className="rw-letterhead" delay={0.08}>
          <Mark detail={detail} className="rw-letterhead__mark" priority />
          <p className="rw-letterhead__cat">{detail.category}</p>
          <p className="rw-letterhead__no">
            <span className="rw-letterhead__nolabel">No.</span>
            {issue}
          </p>
        </Enter>

        <div className="rw-hero__grid">
          <div className="rw-hero__copy">
            <h1 className="rw-hero__title">
              <MaskWords text={detail.title} delay={0.15} />
            </h1>
            <Enter delay={0.3}>
              <p className="rw-hero__desc">{detail.heroDesc}</p>
            </Enter>
            <Enter delay={0.4}>
              <LiveCta detail={detail} />
            </Enter>
          </div>

          {/* The meter: a display window of readings, and a flow bar. */}
          <Enter className="rw-meter" delay={0.22} y={24}>
            <div className="rw-meter__top">
              <LiveStatus detail={detail} className="rw-meter__status" />
              <span className="rw-meter__pips" aria-hidden="true" />
            </div>
            <dl className="rw-meter__window">
              {readings.map((f) => (
                <div className="rw-meter__row" key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <span className="rw-meter__bar" aria-hidden="true">
              <span className="rw-meter__fill" />
            </span>
            <span className="rw-meter__scale" aria-hidden="true" />
          </Enter>
        </div>
      </section>

      {/* ── Overview & role ───────────────────────────────────────────── */}
      {cs && (
        <section className="rw-sec pd-wrap" id="role">
          <Head kicker="Overview & Role" title="The source" />
          <div className="rw-role">
            <Overview cs={cs} />
            <Reveal className="rw-paper rw-role__card" delay={0.08}>
              <StudySub>My role</StudySub>
              <Role cs={cs} />
            </Reveal>
          </div>
        </section>
      )}

      {/* ── Before and after ──────────────────────────────────────────── */}
      <div className="rw-ba pd-wrap">
        <section className="rw-ba__col rw-paper" id="challenge">
          <p className="rw-ba__tag">Before</p>
          <Head kicker="The Problem" title="Challenge" />
          <FadeWords text={detail.challenge} className="rw-ba__text" />
          {cs && <Problems cs={cs} className="rw-problems" />}
        </section>

        <section className="rw-ba__col rw-ba__col--after" id="approach">
          <p className="rw-ba__tag">After</p>
          <Head kicker="The Solution" title="Approach" />
          <FadeWords text={detail.approach} className="rw-ba__text rw-ba__text--after" />
        </section>
      </div>

      {/* ── Goals, discovery, audience ────────────────────────────────── */}
      {cs && (
        <section className="rw-sec pd-wrap" id="goals">
          <Head kicker="Project Goals" title="What it should do" />
          <Goals cs={cs} />
          <StudySub id="research">Research &amp; discovery</StudySub>
          <Discovery cs={cs} />
          <StudySub id="audience">Who it’s for</StudySub>
          <Audience cs={cs} />
        </section>
      )}

      {/* ── Screens, standing in the tank ─────────────────────────────── */}
      {(shots.length > 0 || cs) && (
        <section className="rw-sec pd-wrap" id="screens">
          <Head kicker="Project Screenshots" title="In the app" />
          {shots.length > 0 && (
            <div className="rw-tank">
              <span className="rw-tank__marks" aria-hidden="true" />
              <ul className="rw-tank__row" aria-label="Project screenshots">
                {shots.map((src, i) => (
                  <Reveal as="li" key={src} className="rw-tank__item" delay={i * 0.06}>
                    <ShotButton
                      src={src}
                      index={i}
                      title={detail.title}
                      open={open}
                      priority={i < 2}
                      caption={cs?.captions?.[i]}
                      className="rw-phone"
                    />
                    <span className="rw-tank__n" aria-hidden="true">
                      {pad2(i + 1)}
                    </span>
                  </Reveal>
                ))}
              </ul>
              <span className="rw-tank__water" aria-hidden="true" />
            </div>
          )}
          {cs && <ScreenNotes cs={cs} open={open} className="rw-notes" />}
        </section>
      )}

      {/* ── Process, read off four gauges ─────────────────────────────── */}
      <section className="rw-sec pd-wrap" id="process">
        <Head kicker="Design Process" title="How we got there" />
        <Gauges steps={detail.process} />
      </section>

      {cs && (
        <>
          <section className="rw-sec pd-wrap" id="features">
            <Head kicker="Key Features" title="Clear water, clear numbers" />
            <div className="rw-paper rw-features">
              <Features cs={cs} />
            </div>
          </section>

          <section className="rw-sec pd-wrap" id="structure">
            <Head kicker="Information Architecture" title="Where everything flows" />
            <div className="st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </section>

          <section className="rw-sec pd-wrap" id="system">
            <Head kicker="Design System" title="Aqua, teal and mist" />
            <Palette cs={cs} />
          </section>
        </>
      )}

      {/* ── The statement total ───────────────────────────────────────── */}
      <section className="rw-sec pd-wrap" id="outcome">
        <div className="rw-total">
          <div className="rw-total__head">
            <Head kicker="The Impact" title="Outcome" />
            <Mark detail={detail} className="rw-total__mark" decorative />
          </div>
          <div className="rw-total__grid">
            <div className="rw-total__lead">
              <FadeWords text={detail.outcome} className="rw-total__text" />
              <Reveal className="rw-total__foot" delay={0.1}>
                <LiveStatus detail={detail} />
                <ToolTags tools={detail.tools} />
                <LiveCta detail={detail} />
              </Reveal>
            </div>
            {cs && <Impact cs={cs} className="rw-total__impact" />}
          </div>
        </div>
      </section>
    </>
  );
}

/** A section head set as a statement line: the kicker above, the title with
    a dotted leader running out to a drop. */
function Head({ kicker, title }: { kicker: string; title: string }) {
  return (
    <Reveal className="rw-head">
      <p className="rw-head__kicker">{kicker}</p>
      <div className="rw-head__line">
        <h2 className="rw-title">
          <MaskWords text={title} />
        </h2>
        <span className="rw-head__leader" aria-hidden="true" />
        <span className="rw-drop" aria-hidden="true" />
      </div>
    </Reveal>
  );
}

/* A 270° meter dial, opening at the bottom, in a 120-unit box: the scale on
   r = 50 and its graduations just outside on r = 57. pathLength = 100 lets
   the stylesheet fill each dial to its share of the process. */
const DIAL = 'M24.645 95.355 A50 50 0 1 1 95.355 95.355';
const TICKS = 'M19.695 100.305 A57 57 0 1 1 100.305 100.305';

/** Each step a gauge, filling in turn to its share of the whole once seen. */
function Gauges({ steps }: { steps: { title: string; desc: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    return observeReveal(el);
  }, [reduce]);

  return (
    <ol className="rw-gauges" ref={ref}>
      {steps.map((step, i) => (
        <li
          key={step.title}
          className="rw-gauge"
          style={
            {
              '--p': String(((i + 1) / steps.length) * 100),
              '--d': `${0.2 + i * 0.18}s`,
            } as CSSProperties
          }
        >
          <span className="rw-gauge__dial" aria-hidden="true">
            <svg viewBox="0 0 120 120" focusable="false">
              <path className="rw-gauge__ticks" d={TICKS} pathLength={100} />
              <path className="rw-gauge__track" d={DIAL} pathLength={100} />
              <path className="rw-gauge__arc" d={DIAL} pathLength={100} />
            </svg>
            <span className="rw-gauge__num">{pad2(i + 1)}</span>
          </span>
          <div className="rw-gauge__body">
            <h3 className="rw-gauge__title">{step.title}</h3>
            <p className="rw-gauge__desc">{step.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
