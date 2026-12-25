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

export default function IntrinsicValue({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const [lead, ...figures] = shots;
  const quote = pullQuote(detail.heroDesc);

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
          </figcaption>
        </Reveal>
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
                  </figcaption>
                </Reveal>
              );
            })}
          </div>
        </section>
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
      </section>
    </>
  );
}
