import type { ReactNode } from 'react';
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
  label,
  children,
  className,
}: {
  id: string;
  depth: number;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`pn-stratum pn-stratum--${depth} ${className ?? ''}`} id={id}>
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
      <Stratum id="challenge" depth={1} label="The Problem">
        <Reveal>
          <h2 className="pn-title">
            <MaskWords text="Challenge" />
          </h2>
        </Reveal>
        <FadeWords text={detail.challenge} className="pn-statement" />
      </Stratum>

      <Stratum id="approach" depth={2} label="The Solution">
        <Reveal>
          <h2 className="pn-title">
            <MaskWords text="Approach" />
          </h2>
        </Reveal>
        <FadeWords text={detail.approach} className="pn-statement" />
      </Stratum>

      <Stratum id="process" depth={3} label="Design Process">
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

      <Stratum id="outcome" depth={4} label="The Impact" className="pn-bedrock">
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
      </Stratum>
    </div>
  );
}
