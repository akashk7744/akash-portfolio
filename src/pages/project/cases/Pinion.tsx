import type { CSSProperties, ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BackLink,
  Enter,
  FadeWords,
  LiveCta,
  LiveStatus,
  Mark,
  MaskWords,
  Reveal,
  ToolTags,
} from '../shared';
import { useMediaQuery } from '@/hooks/useMediaQuery';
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
  SiteMap,
  StudySub,
} from '../study';
import './Pinion.css';

/* Pinion - "the sampling plot".

   SoilDX's soil-data platform, laid out the way a field is surveyed: a light
   field page with a dotted sampling grid, the brief set out as rectangular
   plots on a twelve-column grid, each sized to what it holds. The app's own
   colours carry the structure - its teal sidebar fills the panels that state
   the key things, its lime active border marks every heading like a survey
   stake - and the process is drawn as four soil cores pulled side by side. */

/* Survey markers on the hero plot: grid points (cell centres) on a plot
   eleven cells across, walked in the W a field is sampled in. The wide plot
   is eleven cells deep; where it lies under the copy it is eight deep, so the
   same walk is set shallower. */
const WALK_WIDE = [
  [1.5, 1.5],
  [3.5, 5.5],
  [5.5, 2.5],
  [7.5, 5.5],
  [9.5, 1.5],
];
const WALK_NARROW = [
  [1.5, 1.5],
  [3.5, 3.5],
  [5.5, 2.5],
  [7.5, 3.5],
  [9.5, 1.5],
];

function Walk({
  points,
  rows,
  className,
}: {
  points: number[][];
  rows: number;
  className: string;
}) {
  return (
    <svg
      className={`pn-walk ${className}`}
      viewBox={`0 0 11 ${rows}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <polyline className="pn-walk__line" points={points.map((p) => p.join(',')).join(' ')} />
      {points.map(([x, y], i) => (
        <rect
          key={`${x}-${y}`}
          className="pn-walk__stake"
          x={x - 0.22}
          y={y - 0.22}
          width={0.44}
          height={0.44}
          style={{ '--i': i } as CSSProperties}
        />
      ))}
    </svg>
  );
}

/** The heading idiom: a lime survey stake (a corner bracket) before the kicker. */
function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="pn-kicker">
      <span className="pn-stake" aria-hidden="true" />
      {children}
    </p>
  );
}

function Head({ kicker, title, mask = false }: { kicker: string; title: string; mask?: boolean }) {
  return (
    <div className="pn-head">
      <Kicker>{kicker}</Kicker>
      <h2 className="pn-title">{mask ? <MaskWords text={title} /> : title}</h2>
    </div>
  );
}

/** A plot on the field grid: a section (it carries the chapter's anchor) that
    spans a share of the twelve columns, with its card entering as it is seen. */
function Plot({
  id,
  no,
  span,
  teal = false,
  className,
  children,
}: {
  id: string;
  no: string;
  span: string;
  teal?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`pn-cell pn-cell--${span} ${className ?? ''}`}>
      <Reveal className={`pn-plot ${teal ? 'pn-teal' : ''}`}>
        <span className="pn-plot__no" aria-hidden="true">
          {no}
        </span>
        {children}
      </Reveal>
    </section>
  );
}

export default function Pinion({ detail, back, issue }: CaseProps) {
  const facts = [...factsOf(detail), { label: 'Year', value: detail.year }];
  const cs = detail.caseStudy;
  const reduce = useReducedMotion();
  const tray = useMediaQuery('(max-width: 599px)');

  /* Plots are numbered in the order they are read; the brief's plots only
     appear with a case study, so the count follows what is on the page. */
  let n = 0;
  const no = () => pad2(++n);

  return (
    <div className="pn">
      {/* ── The field: hero ───────────────────────────────────────────── */}
      <section className="pn-hero" id="overview">
        <div className="pd-wrap pn-hero__in">
          <Enter className="pn-hero__back">
            <BackLink back={back} />
          </Enter>

          <div className="pn-hero__copy">
            <Enter delay={0.1}>
              <Kicker>
                {issue} · {detail.category}
              </Kicker>
            </Enter>
            <h1 className="pn-hero__title">
              <MaskWords text={detail.title} delay={0.15} />
            </h1>
            <Enter delay={0.3}>
              <p className="pn-hero__desc">{detail.heroDesc}</p>
            </Enter>
            <Enter delay={0.4}>
              <LiveCta detail={detail} />
            </Enter>
            <Enter delay={0.5}>
              <dl className="pn-facts">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Enter>
          </div>

          {/* The plot: a square of the sampling grid, a boundary pegged out,
              stakes along the walk, and the product pinned at one point. */}
          <Enter className="pn-hero__plot" delay={0.2} y={24}>
            <div className="pn-map">
              <span className="pn-map__bound" aria-hidden="true" />
              <Walk points={WALK_WIDE} rows={11} className="pn-walk--wide" />
              <Walk points={WALK_NARROW} rows={8} className="pn-walk--narrow" />
              <div className="pn-pin">
                <span className="pn-pin__stake" aria-hidden="true" />
                <Mark detail={detail} className="pn-pin__card" priority />
              </div>
            </div>
          </Enter>
        </div>
      </section>

      {/* ── The brief, plotted ────────────────────────────────────────── */}
      <div className="pd-wrap pn-field">
        {cs && (
          <section id="role" className="pn-cell pn-cell--12 pn-pair">
            <Reveal className="pn-plot pn-pair__main">
              <span className="pn-plot__no" aria-hidden="true">
                {no()}
              </span>
              <Head kicker="Overview & Role" title="Overview" mask />
              <div className="pn-study">
                <Overview cs={cs} />
              </div>
            </Reveal>
            <Reveal className="pn-plot pn-pair__side" delay={0.08}>
              <StudySub>My role</StudySub>
              <Role cs={cs} />
            </Reveal>
          </section>
        )}

        <Plot id="challenge" no={no()} span="7" className="pn-challenge">
          <Head kicker="The Problem" title="Challenge" mask />
          <FadeWords text={detail.challenge} className="pn-statement" />
          {cs && <Problems cs={cs} className="pn-problems" />}
        </Plot>

        <Plot id="approach" no={no()} span="5" teal className="pn-approach">
          <Head kicker="The Solution" title="Approach" mask />
          <FadeWords text={detail.approach} className="pn-statement pn-statement--lg" />
        </Plot>

        {cs && (
          <>
            <Plot id="goals" no={no()} span="5" teal className="pn-goals">
              <Head kicker="Project Goals" title="Goals" />
              <div className="pn-study">
                <Goals cs={cs} />
              </div>
            </Plot>

            <Plot id="research" no={no()} span="7" className="pn-research">
              <Head kicker="Background" title="Product context" />
              <div className="pn-study">
                <Discovery cs={cs} />
              </div>
            </Plot>

            <Plot id="audience" no={no()} span="12" className="pn-audience">
              <Head kicker="Target Audience" title="Audience" />
              <div className="pn-study">
                <Audience cs={cs} />
              </div>
            </Plot>
          </>
        )}
      </div>

      {/* ── Process: four cores pulled side by side ───────────────────── */}
      <section className="pd-wrap pn-process" id="process">
        <Reveal>
          <Head kicker="Design Process" title="How we got there" />
        </Reveal>
        {/* A tray that swipes on a phone, so there it takes focus and the arrow
            keys. Cards enter as soon as any of them shows: the edge of the next
            one is what says there is more. */}
        <ol
          className="pn-cores"
          tabIndex={tray ? 0 : undefined}
          aria-label={tray ? 'Design process, scrolls sideways' : undefined}
        >
          {detail.process.map((step, i) => (
            <Reveal
              as="li"
              key={step.title}
              className="pn-core"
              delay={tray ? 0 : i * 0.08}
              amount={tray ? 0 : undefined}
            >
              <span className="pn-core__tube" aria-hidden="true">
                <motion.span
                  className="pn-core__soil"
                  initial={reduce ? false : { scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                  transition={{ duration: 1.1, ease: EASE, delay: 0.15 + i * 0.12 }}
                />
              </span>
              <div className="pn-core__text">
                <span className="pn-core__num">{pad2(i + 1)}</span>
                <h3 className="pn-core__title">{step.title}</h3>
                <p className="pn-core__desc">{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {cs && (
        <>
          <section className="pd-wrap pn-sec pn-features" id="features">
            <Reveal>
              <Head kicker="Key Features" title="Features" />
            </Reveal>
            <Features cs={cs} look="cards" />
          </section>

          {/* The structure nests the way the data does: the map sits in a
              plot, the sidebar and what opens from it in a pegged boundary. */}
          <section className="pd-wrap pn-sec pn-structure" id="structure">
            <Reveal>
              <Head kicker="Information Architecture" title="Structure" />
            </Reveal>
            <div className="st-structure">
              <Reveal className="pn-plot pn-plot--map">
                <SiteMap cs={cs} />
              </Reveal>
              <Flows cs={cs} />
            </div>
          </section>

          <section className="pd-wrap pn-sec pn-system" id="system">
            <Reveal>
              <Head kicker="Design System" title="Design system" />
            </Reveal>
            <Reveal className="pn-plot">
              <Palette cs={cs} />
            </Reveal>
          </section>
        </>
      )}

      {/* ── Outcome: the app's sidebar, with its active border ────────── */}
      <section className="pd-wrap pn-sec pn-outcome" id="outcome">
        <div className="pn-teal pn-outcome__panel">
          <div className="pn-outcome__lead">
            <Reveal>
              <Head kicker="The Impact" title="Outcome" mask />
            </Reveal>
            <FadeWords text={detail.outcome} className="pn-statement pn-statement--lg" />
            <Reveal className="pn-outcome__foot" delay={0.1}>
              <LiveStatus detail={detail} />
              <ToolTags tools={detail.tools} />
              <LiveCta detail={detail} />
            </Reveal>
          </div>
          {cs && <Impact cs={cs} className="pn-impact" />}
        </div>
      </section>
    </div>
  );
}
