import type { ReactNode } from 'react';
import {
  BackLink,
  Enter,
  LiveCta,
  LiveStatus,
  Mark,
  MaskWords,
  Reveal,
  ShotButton,
  ToolTags,
} from '../shared';
import { pad2, type CaseProps } from '../utils';
import { intrinsicValueCaptions } from './meta';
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
} from '../study';
import './IntrinsicValue.css';

/* IntrinsicValue.ai - "the broadsheet".

   An investing platform built on "facts over advice" is presented the way
   financial facts are: as a broadsheet. A nameplate and dateline, a deck,
   the lead figure across the full measure, the brief set in two ruled
   columns with an "in brief" sidebar, numbered figures, and the process as a
   ledger. Sober, dense where it should be, generous in the margins. */

/** The phrase the product is built on, lifted from its own description. */
function pullQuote(text: string) {
  const m = /[“"]([^”"]+)[”"]/.exec(text);
  return m ? m[1] : null;
}

/** A broadsheet section: the heavy-ruled caps head the page already uses for
    its figures and its ledger, over whatever the section holds. */
function Column({ id, head, children }: { id: string; head: string; children: ReactNode }) {
  return (
    <section className="iv-study pd-wrap" id={id}>
      <Reveal>
        <h2 className="iv-section">{head}</h2>
      </Reveal>
      {children}
    </section>
  );
}

export default function IntrinsicValue({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const [lead, ...figures] = shots;
  const quote = pullQuote(detail.heroDesc);
  const cs = detail.caseStudy;
  const note = (i: number) =>
    cs?.captions?.[i] ? <span className="iv-fig__note">{cs.captions[i]}</span> : null;

  return (
    <>
      {/* ── Nameplate ─────────────────────────────────────────────────── */}
      <header className="iv-mast pd-wrap" id="overview">
        <Enter>
          <BackLink back={back} />
        </Enter>

        <Enter className="iv-dateline" delay={0.1}>
          <span>No. {issue}</span>
          <span>{detail.category}</span>
          <span>{detail.year}</span>
          <span>{detail.client}</span>
        </Enter>

        <h1 className="iv-mast__title">
          <MaskWords text={detail.title} delay={0.15} />
        </h1>

        <Enter className="iv-mast__rule" delay={0.25}>
          <span />
        </Enter>

        <Enter className="iv-deck" delay={0.3}>
          <p className="iv-deck__text">{detail.heroDesc}</p>
          <div className="iv-deck__side">
            <Mark detail={detail} className="iv-deck__logo" priority />
            <LiveCta detail={detail} />
          </div>
        </Enter>
      </header>

      {/* ── Lead figure ───────────────────────────────────────────────── */}
      {lead && (
        <Reveal as="figure" className="iv-lead pd-wrap">
          <ShotButton
            src={lead}
            index={0}
            title={detail.title}
            open={open}
            caption={intrinsicValueCaptions[0]}
            priority
            className="iv-fig__shot"
          />
          <figcaption className="iv-fig__cap">
            <span>Fig. 1</span> {intrinsicValueCaptions[0]}
            {note(0)}
          </figcaption>
        </Reveal>
      )}

      {/* ── Overview and role, in two columns ─────────────────────────── */}
      {cs && (
        <Column id="role" head="Overview & Role">
          <div className="iv-split">
            <Overview cs={cs} />
            <div>
              <p className="iv-head__kicker">My role</p>
              <Role cs={cs} />
            </div>
          </div>
        </Column>
      )}

      {/* ── The brief: two columns and a sidebar ──────────────────────── */}
      <section className="iv-brief pd-wrap">
        <article className="iv-columns">
          <Reveal>
            <h2 className="iv-head" id="challenge">
              <span className="iv-head__kicker">The Problem</span>
              Challenge
            </h2>
            <p className="iv-columns__text iv-columns__text--lede">{detail.challenge}</p>
            {cs && <Problems cs={cs} className="iv-columns__problems" />}
            <h2 className="iv-head" id="approach">
              <span className="iv-head__kicker">The Solution</span>
              Approach
            </h2>
            <p className="iv-columns__text">{detail.approach}</p>
          </Reveal>
        </article>

        <Reveal as="div" className="iv-sidebar" delay={0.1}>
          <p className="iv-sidebar__title">In brief</p>
          <dl>
            <div>
              <dt>Role</dt>
              <dd>{detail.role}</dd>
            </div>
            <div>
              <dt>Client</dt>
              <dd>{detail.client}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{detail.duration}</dd>
            </div>
            {detail.metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
            <div>
              <dt>Made with</dt>
              <dd>
                <ToolTags tools={detail.tools} />
              </dd>
            </div>
          </dl>
        </Reveal>
      </section>

      {quote && (
        <Reveal className="iv-quote pd-wrap">
          <blockquote>
            <p>“{quote}”</p>
          </blockquote>
        </Reveal>
      )}

      {/* ── Goals, discovery and readers: three ruled columns ─────────── */}
      {cs && (
        <Column id="goals" head="Goals · Discovery · Audience">
          <div className="iv-three">
            <div>
              <h3 className="iv-head">
                <span className="iv-head__kicker">Project Goals</span>
                Goals
              </h3>
              <Goals cs={cs} />
            </div>
            <div id="research">
              <h3 className="iv-head">
                <span className="iv-head__kicker">Research &amp; Discovery</span>
                Discovery
              </h3>
              <Discovery cs={cs} />
            </div>
            <div id="audience">
              <h3 className="iv-head">
                <span className="iv-head__kicker">Target Audience</span>
                Audience
              </h3>
              <Audience cs={cs} />
            </div>
          </div>
        </Column>
      )}

      {/* ── Figures ───────────────────────────────────────────────────── */}
      {figures.length > 0 && (
        <section className="iv-figures pd-wrap" id="screens">
          <Reveal className="iv-figures__head">
            <h2 className="iv-section">Project Screenshots</h2>
          </Reveal>
          <div className="iv-figures__grid">
            {figures.map((src, j) => {
              const i = j + 1;
              return (
                <Reveal as="figure" key={src} className="iv-fig" delay={(j % 2) * 0.08}>
                  <ShotButton
                    src={src}
                    index={i}
                    title={detail.title}
                    open={open}
                    caption={intrinsicValueCaptions[i]}
                    className="iv-fig__shot"
                  />
                  <figcaption className="iv-fig__cap">
                    <span>Fig. {i + 1}</span> {intrinsicValueCaptions[i]}
                    {note(i)}
                  </figcaption>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Features as a ledger of their own ─────────────────────────── */}
      {cs && (
        <Column id="features" head="Key Features">
          <Features cs={cs} look="table" />
        </Column>
      )}

      {/* ── Process as a ledger ───────────────────────────────────────── */}
      <section className="iv-ledger pd-wrap" id="process">
        <Reveal>
          <h2 className="iv-section">Design Process</h2>
        </Reveal>
        <Reveal>
          <table className="iv-ledger__table">
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Stage</th>
                <th scope="col">Work</th>
              </tr>
            </thead>
            <tbody>
              {detail.process.map((step, i) => (
                <tr key={step.title}>
                  <td className="iv-ledger__no">{pad2(i + 1)}</td>
                  <th scope="row" className="iv-ledger__stage">
                    {step.title}
                  </th>
                  <td className="iv-ledger__desc">{step.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      {cs && (
        <>
          <Column id="structure" head="Information Architecture">
            <div className="st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </Column>
          <Column id="system" head="Design System">
            <Palette cs={cs} />
          </Column>
        </>
      )}

      {/* ── Outcome ───────────────────────────────────────────────────── */}
      <section className="iv-outcome pd-wrap" id="outcome">
        <Reveal className="iv-outcome__inner">
          <h2 className="iv-head">
            <span className="iv-head__kicker">The Impact</span>
            Outcome
          </h2>
          <p className="iv-outcome__text">
            {detail.outcome}
            <span className="iv-endmark" aria-hidden="true" />
          </p>
          <div className="iv-outcome__foot">
            <LiveStatus detail={detail} />
            <LiveCta detail={detail} />
          </div>
        </Reveal>
        {cs && <Impact cs={cs} className="iv-outcome__impact" />}
      </section>
    </>
  );
}
