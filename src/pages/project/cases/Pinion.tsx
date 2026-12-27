import type { CSSProperties, ReactNode } from 'react';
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
  SiteMap,
  StudySub,
} from '../study';
import './Pinion.css';

/* Pinion - "the strata".

   A soil-data platform with no screenshots, and the shortest story of the
   nine - so the page is quiet and typographic, built as a soil profile. Each
   chapter is a horizon a shade deeper than the one above it, a single core
   line runs down through all of them with each chapter marked on it, and the
   page bottoms out in dark earth for the outcome. */

function Stratum({
  id,
  depth,
  of,
  label,
  children,
  className,
}: {
  id: string;
  depth: number;
  /** How many horizons sit above bedrock, so each takes its share of the
      darkening from surface to depth. */
  of?: number;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const shade = of ? ({ '--pn-shade': depth / of } as CSSProperties) : undefined;
  return (
    <section
      className={`pn-stratum pn-stratum--${depth} ${of ? 'pn-stratum--graded' : ''} ${className ?? ''}`}
      id={id}
      style={shade}
    >
      <div className="pd-wrap pn-stratum__inner">
        <div className="pn-core" aria-hidden="true">
          <span className="pn-core__mark" />
        </div>
        <p className="pn-stratum__label">
          <span>{pad2(depth)}</span>
          {label}
        </p>
        <div className="pn-stratum__body">{children}</div>
      </div>
    </section>
  );
}

export default function Pinion({ detail, back, issue }: CaseProps) {
  const facts = [...factsOf(detail), { label: 'Year', value: detail.year }];
  const cs = detail.caseStudy;

  /* With the case study there are ten horizons above bedrock, not three:
     each is numbered by its place and shaded by its depth. */
  const of = cs ? 10 : undefined;
  let d = 0;
  const next = () => ++d;

  return (
    <div className="pn">
      {/* ── Surface ───────────────────────────────────────────────────── */}
      <section className="pn-surface" id="overview">
        <div className="pd-wrap pn-surface__inner">
          <Enter className="pn-surface__back">
            <BackLink back={back} />
          </Enter>

          <div className="pn-surface__main">
            <div>
              <Enter className="pn-kicker" delay={0.1}>
                {issue} · {detail.category}
              </Enter>
              <h1 className="pn-surface__title">
                <MaskWords text={detail.title} delay={0.15} />
              </h1>
            </div>
            <Enter className="pn-surface__logo" delay={0.25}>
              <Mark detail={detail} priority />
            </Enter>
          </div>

          <div className="pn-surface__foot">
            <Enter delay={0.3}>
              <p className="pn-surface__desc">{detail.heroDesc}</p>
            </Enter>
            <Enter delay={0.4}>
              <LiveCta detail={detail} />
            </Enter>
          </div>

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
      </section>

      {/* ── Horizons ──────────────────────────────────────────────────── */}
      {cs && (
        <Stratum id="role" depth={next()} of={of} label="Overview & Role">
          <Reveal>
            <h2 className="pn-title">
              <MaskWords text="Overview" />
            </h2>
          </Reveal>
          <div className="pn-study">
            <Overview cs={cs} />
            <StudySub>My role</StudySub>
            <Role cs={cs} />
          </div>
        </Stratum>
      )}

      <Stratum id="challenge" depth={next()} of={of} label="The Problem">
        <Reveal>
          <h2 className="pn-title">
            <MaskWords text="Challenge" />
          </h2>
        </Reveal>
        <FadeWords text={detail.challenge} className="pn-statement" />
        {cs && <Problems cs={cs} className="pn-study" />}
      </Stratum>

      <Stratum id="approach" depth={next()} of={of} label="The Solution">
        <Reveal>
          <h2 className="pn-title">
            <MaskWords text="Approach" />
          </h2>
        </Reveal>
        <FadeWords text={detail.approach} className="pn-statement" />
      </Stratum>

      {cs && (
        <>
          <Stratum id="goals" depth={next()} of={of} label="Project Goals">
            <Reveal>
              <h2 className="pn-title">Goals</h2>
            </Reveal>
            <div className="pn-study">
              <Goals cs={cs} />
            </div>
          </Stratum>

          <Stratum id="research" depth={next()} of={of} label="Research & Discovery">
            <Reveal>
              <h2 className="pn-title">Discovery</h2>
            </Reveal>
            <div className="pn-study">
              <Discovery cs={cs} />
            </div>
          </Stratum>

          <Stratum id="audience" depth={next()} of={of} label="Target Audience">
            <Reveal>
              <h2 className="pn-title">Audience</h2>
            </Reveal>
            <div className="pn-study">
              <Audience cs={cs} />
            </div>
          </Stratum>
        </>
      )}

      <Stratum id="process" depth={next()} of={of} label="Design Process">
        <Reveal>
          <h2 className="pn-title">How we got there</h2>
        </Reveal>
        <ol className="pn-rows">
          {detail.process.map((step, i) => (
            <Reveal as="li" key={step.title} className="pn-row" delay={i * 0.06}>
              <span className="pn-row__num">{pad2(i + 1)}</span>
              <h3 className="pn-row__title">{step.title}</h3>
              <p className="pn-row__desc">{step.desc}</p>
            </Reveal>
          ))}
        </ol>
      </Stratum>

      {cs && (
        <>
          <Stratum id="features" depth={next()} of={of} label="Key Features">
            <Reveal>
              <h2 className="pn-title">Features</h2>
            </Reveal>
            <div className="pn-study">
              <Features cs={cs} />
            </div>
          </Stratum>

          <Stratum id="structure" depth={next()} of={of} label="Information Architecture">
            <Reveal>
              <h2 className="pn-title">Structure</h2>
            </Reveal>
            <div className="pn-study st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </Stratum>

          <Stratum id="system" depth={next()} of={of} label="Design System">
            <Reveal>
              <h2 className="pn-title">Design system</h2>
            </Reveal>
            <div className="pn-study">
              <Palette cs={cs} />
            </div>
          </Stratum>
        </>
      )}

      <Stratum id="outcome" depth={next()} label="The Impact" className="pn-bedrock">
        <Reveal>
          <h2 className="pn-title">
            <MaskWords text="Outcome" />
          </h2>
        </Reveal>
        <FadeWords text={detail.outcome} className="pn-statement" />
        <Reveal className="pn-bedrock__foot" delay={0.1}>
          <LiveStatus detail={detail} />
          <ToolTags tools={detail.tools} />
          <LiveCta detail={detail} />
        </Reveal>
        {cs && <Impact cs={cs} />}
      </Stratum>
    </div>
  );
}
