import { useEffect, useRef } from 'react';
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
import type { ProjectDetail } from '@/types';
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
import './ClinicalCompass.css';

/* Clinical Compass MD - "the pathway".

   A physician-only decision-support app, drawn the way its own guidance
   reads: as a clinical pathway on chart paper. The hero is a compass dial
   with the app at its centre and the facts set out as a spec table. Below
   it one spine runs down the page; the brief branches off it to either side
   like a decision tree, each chapter joined to the line by a connector and a
   node, then the wider chapters sit on the line in turn - the process as a
   flowchart in the app's own "step n of 4", the screens, the system, and the
   outcome as a signed-off summary. */

const DIAL_SIZES = '(min-width: 2200px) 302px, (min-width: 1000px) 227px, 168px';

export default function ClinicalCompass({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const facts = factsOf(detail);
  const cs = detail.caseStudy;
  const path = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  /* Each stretch of the spine draws down to its node the first time it is
     seen. One shared observer, one class per block; the line itself is a
     transform in the stylesheet. */
  useEffect(() => {
    const el = path.current;
    if (!el || reduce) return;
    const cleanups = Array.from(el.querySelectorAll('.cc-block')).map((b) => observeReveal(b));
    return () => cleanups.forEach((fn) => fn());
  }, [reduce]);

  return (
    <>
      {/* ── Hero: the dial, the brief, the spec ───────────────────────── */}
      <section className="cc-hero pd-wrap" id="overview">
        <Enter className="cc-hero__back">
          <BackLink back={back} />
        </Enter>

        <div className="cc-hero__copy">
          <Enter delay={0.1}>
            <p className="cc-kicker">
              <span className="cc-diamond" aria-hidden="true" />
              <span className="cc-kicker__issue">{issue}</span>
              {detail.category} · {detail.year}
            </p>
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

        <Enter className="cc-hero__dial" delay={0.2} y={24}>
          <Dial detail={detail} />
        </Enter>

        <Reveal className="cc-spec">
          <dl>
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* ── The pathway ───────────────────────────────────────────────── */}
      <div className="cc-path pd-wrap" ref={path}>
        {cs && (
          /* Overview and my role: the first fork, one card either side. */
          <section className="cc-block cc-block--split" id="role">
            <Reveal className="cc-card cc-card--l">
              <Joint />
              <Head kicker="Overview & Role" title="Overview" />
              <Overview cs={cs} />
            </Reveal>
            <Reveal className="cc-card cc-card--r cc-card--role" delay={0.08}>
              <Joint />
              <StudySub>My role</StudySub>
              <Role cs={cs} />
            </Reveal>
          </section>
        )}

        {/* The problem to one side, the answer to the other, and what the
            problem meant in practice branching beneath them. */}
        <div className="cc-block cc-block--split">
          <section className="cc-card cc-card--l" id="challenge">
            <Joint />
            <Head kicker="The Problem" title="Challenge" />
            <FadeWords text={detail.challenge} className="cc-text" />
          </section>
          <section className="cc-card cc-card--r" id="approach">
            <Joint />
            <Head kicker="The Solution" title="Approach" />
            <FadeWords text={detail.approach} className="cc-text" />
          </section>
          {cs && <Problems cs={cs} className="cc-problems" />}
        </div>

        {cs && (
          <>
            <div className="cc-block cc-block--split">
              <section className="cc-card cc-card--l cc-goals" id="goals">
                <Joint />
                <Head kicker="Project Goals" title="Goals" />
                <Goals cs={cs} />
              </section>
              <section className="cc-card cc-card--r cc-research" id="research">
                <Joint />
                <Head kicker="Background" title="Product context" />
                <Discovery cs={cs} />
              </section>
            </div>

            {/* Three readers: the line divides into three branches. */}
            <section className="cc-block cc-audience" id="audience">
              <Head kicker="Target Audience" title="Audience" centre />
              <Audience cs={cs} />
            </section>
          </>
        )}

        {/* ── Process as a flowchart ──────────────────────────────────── */}
        <section className="cc-block" id="process">
          <Head kicker="Design Process" title="How we got there" centre />
          <ol className="cc-flow">
            {detail.process.map((step, i) => (
              <Reveal as="li" key={step.title} className="cc-flow__step" delay={i * 0.1}>
                <p className="cc-flow__count">
                  <span className="cc-flow__n" aria-hidden="true">
                    {i + 1}
                  </span>
                  Step {i + 1} of {detail.process.length}
                </p>
                <h3 className="cc-flow__title">{step.title}</h3>
                <p className="cc-flow__desc">{step.desc}</p>
                {i < detail.process.length - 1 && (
                  <span className="cc-flow__arrow" aria-hidden="true">
                    <svg viewBox="0 0 40 12" fill="none">
                      <path d="M0 6h37M32 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </span>
                )}
              </Reveal>
            ))}
          </ol>
        </section>

        {cs && (
          <>
            {/* Features branch off the line in pairs. */}
            <section className="cc-block cc-features" id="features">
              <Head kicker="Key Features" title="Built for the point of care" centre />
              <Features cs={cs} look="cards" />
            </section>

            <section className="cc-block cc-structure" id="structure">
              <Head kicker="Information Architecture" title="From search to letter" centre />
              <div className="st-structure">
                <div className="cc-sheet">
                  <SiteMap cs={cs} />
                </div>
                <Flows cs={cs} />
              </div>
            </section>
          </>
        )}

        {/* ── Screens: four over three ────────────────────────────────── */}
        {shots.length > 0 && (
          <section className="cc-block cc-screens" id="screens">
            <Head kicker="Project Screenshots" title="A look inside" centre />
            <ul className="cc-screens__grid">
              {shots.map((src, i) => (
                <Reveal as="li" key={src} className="cc-screens__item" delay={(i % 4) * 0.08}>
                  <ShotButton
                    src={src}
                    index={i}
                    title={detail.title}
                    open={open}
                    caption={cs?.captions?.[i]}
                    className="cc-screens__shot"
                  />
                  <span className="cc-screens__num" aria-hidden="true">
                    {pad2(i + 1)} / {pad2(shots.length)}
                  </span>
                </Reveal>
              ))}
            </ul>
            {cs && <ScreenNotes cs={cs} open={open} className="cc-sheet cc-legend" />}
          </section>
        )}

        {cs && (
          <section className="cc-block" id="system">
            <Head kicker="Design System" title="Midnight and paper" centre />
            <div className="cc-sheet cc-system">
              <Palette cs={cs} />
            </div>
          </section>
        )}

        {/* ── Outcome: the summary, signed off ────────────────────────── */}
        <section className="cc-block cc-outcome" id="outcome">
          <Head kicker="The Impact" title="Outcome" centre />
          <div className="cc-summary">
            <FadeWords text={detail.outcome} className="cc-summary__text" />
            <Reveal className="cc-summary__side" delay={0.1}>
              <div className="cc-summary__app">
                <Mark detail={detail} className="cc-summary__mark" />
                <span>
                  <span className="cc-summary__name">{detail.title}</span>
                  <span className="cc-summary__meta">
                    {detail.category} · {detail.year}
                  </span>
                </span>
              </div>
              <LiveStatus detail={detail} />
              <div>
                <p className="cc-summary__label">Made with</p>
                <ToolTags tools={detail.tools} />
              </div>
              <LiveCta detail={detail} />
            </Reveal>
            {cs && <Impact cs={cs} className="cc-summary__impact" />}
          </div>
        </section>
      </div>
    </>
  );
}

/** A chapter's head: the decision node, the kicker, the serif title. */
function Head({ kicker, title, centre = false }: { kicker: string; title: string; centre?: boolean }) {
  return (
    <Reveal className={`cc-head ${centre ? 'cc-head--centre' : ''}`}>
      <p className="cc-kicker">
        <span className="cc-diamond" aria-hidden="true" />
        {kicker}
      </p>
      <h2 className="cc-title">
        <MaskWords text={title} />
      </h2>
    </Reveal>
  );
}

/** The connector and node that join a card to the spine. */
function Joint() {
  return <span className="cc-joint" aria-hidden="true" />;
}

/* Ticks are dashes on a circle: a dash a unit long every so many degrees,
   drawn as wide as the tick is long. Three rings - every 2°, every 10°, every
   90° - make the whole bezel without a line per tick. */
const R = 186;
const C = 2 * Math.PI * R;
const ring = (every: number, w: number) => `${w} ${C / (360 / every) - w}`;

/** The compass bezel, with the app at its centre. */
function Dial({ detail }: { detail: ProjectDetail }) {
  return (
    <div className="cc-dial">
      <svg className="cc-dial__face" viewBox="0 0 400 400" aria-hidden="true">
        <circle className="cc-dial__rim" cx="200" cy="200" r="198" />
        <g className="cc-dial__bezel">
          <circle cx="200" cy="200" r={R} strokeWidth="7" strokeDasharray={ring(2, 0.9)} />
          <circle
            className="cc-dial__major"
            cx="200"
            cy="200"
            r={R - 3}
            strokeWidth="13"
            strokeDasharray={ring(10, 1.4)}
          />
          <circle
            className="cc-dial__cardinal"
            cx="200"
            cy="200"
            r={R - 6}
            strokeWidth="19"
            strokeDasharray={ring(90, 2.2)}
          />
        </g>
        <circle className="cc-dial__inner" cx="200" cy="200" r="158" />
        <circle className="cc-dial__dots" cx="200" cy="200" r="140" strokeDasharray={`1.2 ${C * (140 / R) / 72 - 1.2}`} />
        <path className="cc-dial__cross" d="M200 44v42M200 314v42M44 200h42M314 200h42" />
        <path className="cc-dial__north" d="M200 22l-7 12h14z" />
      </svg>
      <Mark detail={detail} className="cc-dial__mark" priority sizes={DIAL_SIZES} />
    </div>
  );
}
