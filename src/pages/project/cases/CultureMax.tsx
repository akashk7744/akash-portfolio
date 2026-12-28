import type { CSSProperties, ReactNode } from 'react';
import { Trophy } from 'lucide-react';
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
import './CultureMax.css';

/* Culture Max - "the game board".

   A word and script game for every age, so the page is its board: a deep
   navy ground ruled in faint squares, every chapter set out on chunky
   bevelled tiles in the game's own teal, deep blue and coin gold. Each
   section title is a round, counted on a gold coin; the screens are dealt as
   a board of tiles; the process is a winding path of four squares; the
   outcome is the winner's tile, edged in gold. Loud, but one idea a section. */

const MARK_SIZES =
  '(min-width: 2200px) 492px, (min-width: 1600px) 370px, (min-width: 700px) 25vw, 33vw';

export default function CultureMax({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const facts = [...factsOf(detail), { label: 'Year', value: detail.year }];
  const cs = detail.caseStudy;

  /* Rounds are counted in the order they are read, so the coins follow
     whatever chapters this project has. */
  let n = 0;
  const round = () => ++n;

  return (
    <>
      {/* ── Start: the hero ───────────────────────────────────────────── */}
      <section className="cm-hero pd-wrap" id="overview">
        <Enter>
          <BackLink back={back} />
        </Enter>

        <div className="cm-hero__grid">
          <Enter className="cm-tile cm-tile--teal cm-hero__piece" delay={0.1} y={30}>
            <span className="cm-hero__dots" aria-hidden="true" />
            <Mark detail={detail} priority className="cm-hero__mark" sizes={MARK_SIZES} />
          </Enter>

          <div className="cm-tile cm-tile--blue cm-hero__card">
            <Enter className="cm-hero__meta" delay={0.2}>
              <span className="cm-hero__issue">{issue}</span>
              <span>{detail.category}</span>
            </Enter>
            <h1 className="cm-hero__title">
              <MaskWords text={detail.title} delay={0.15} stagger={0.12} />
            </h1>
            <Enter delay={0.35}>
              <p className="cm-hero__desc">{detail.heroDesc}</p>
            </Enter>
            <Enter delay={0.45}>
              <LiveCta detail={detail} />
            </Enter>
          </div>

          <Reveal className="cm-hero__stats" delay={0.2}>
            <dl className="cm-stats">
              {facts.map((f) => (
                <div key={f.label} className="cm-tile cm-tile--raise cm-stat">
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ── The game, and my part in it ───────────────────────────────── */}
      {cs && (
        <section className="cm-sec pd-wrap" id="role">
          <Head round={round()} kicker="Overview & Role" title="The game, and my part in it" />
          <div className="cm-role">
            <Reveal className="cm-tile cm-tile--blue cm-role__over">
              <Overview cs={cs} />
            </Reveal>
            <Reveal className="cm-tile cm-tile--teal cm-role__mine" delay={0.08}>
              <StudySub>My role</StudySub>
              <Role cs={cs} />
            </Reveal>
          </div>
        </section>
      )}

      {/* ── The screens, dealt out as a board of tiles ────────────────── */}
      {shots.length > 0 && (
        <section className="cm-sec cm-screens" id="screens">
          <div className="pd-wrap">
            <Head round={round()} kicker="Project Screenshots" title="A look inside" />
          </div>
          <div className="pd-wrap">
            <div className="cm-screens__board">
              <ul className="cm-shots">
                {shots.map((src, i) => (
                  <Reveal as="li" key={src} className="cm-shot" delay={(i % 4) * 0.07}>
                    <div className={`cm-tile cm-shot__tile ${i % 2 ? 'cm-tile--raise' : 'cm-tile--blue'}`}>
                      <ShotButton
                        src={src}
                        index={i}
                        title={detail.title}
                        open={open}
                        caption={cs?.captions?.[i]}
                        className="cm-shot__btn"
                      />
                    </div>
                    <span className="cm-shot__n" aria-hidden="true">
                      {pad2(i + 1)}
                    </span>
                  </Reveal>
                ))}
              </ul>
              {cs && <ScreenNotes cs={cs} open={open} className="cm-tile cm-tile--raise cm-notes" />}
            </div>
          </div>
        </section>
      )}

      {/* ── Challenge, then the move that answers it ──────────────────── */}
      <section className="cm-sec pd-wrap cm-qa" id="challenge">
        <Reveal as="article" className="cm-tile cm-tile--blue cm-qa__q">
          <Head round={round()} kicker="The Problem" title="Challenge" />
          <p className="cm-text">{detail.challenge}</p>
          {cs && <Problems cs={cs} className="cm-problems" />}
        </Reveal>
        <article className="cm-qa__a" id="approach">
          <Reveal className="cm-tile cm-tile--teal cm-qa__card" delay={0.1}>
            <Head round={round()} kicker="The Solution" title="Approach" />
            <p className="cm-text">{detail.approach}</p>
          </Reveal>
        </article>
      </section>

      {/* ── What winning looks like, the research, and who's playing ──── */}
      {cs && (
        <section className="cm-sec pd-wrap cm-goals" id="goals">
          <Head round={round()} kicker="Project Goals" title="What winning looks like" />
          <Reveal>
            <Goals cs={cs} />
          </Reveal>
          <div className="cm-goals__more">
            <div className="cm-research">
              <StudySub id="research">Product context</StudySub>
              <Discovery cs={cs} />
            </div>
            <div className="cm-players">
              <StudySub id="audience">Who’s playing</StudySub>
              <Reveal className="cm-tile cm-tile--raise cm-players__tile">
                <Audience cs={cs} />
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* ── The process: a winding path of four squares ───────────────── */}
      <section className="cm-sec pd-wrap cm-path" id="process">
        <Head round={round()} kicker="Design Process" title="How we got there" />
        <ol className="cm-path__list" style={{ '--steps': detail.process.length } as CSSProperties}>
          {detail.process.map((step, i) => (
            <Reveal as="li" key={step.title} className="cm-step" delay={i * 0.1}>
              {i < detail.process.length - 1 && (
                <svg
                  className="cm-step__link"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d={i % 2 ? 'M0 80 L0 36 Q0 20 14 20 L100 20' : 'M0 20 L86 20 Q100 20 100 36 L100 80'}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}
              <span className="cm-tile cm-step__sq" aria-hidden="true">
                {pad2(i + 1)}
              </span>
              <div className="cm-step__copy">
                <h3 className="cm-step__title">{step.title}</h3>
                <p className="cm-step__desc">{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {cs && (
        <>
          {/* ── Game modes, set out as a checkerboard ───────────────────── */}
          <section className="cm-sec pd-wrap cm-modes" id="features">
            <Head round={round()} kicker="Key Features" title="Game modes" />
            <Features cs={cs} look="cards" />
          </section>

          {/* ── The map of the game: its spaces, then two journeys ──────── */}
          <section className="cm-sec pd-wrap cm-map" id="structure">
            <Head round={round()} kicker="Information Architecture" title="The map of the game" />
            <div className="cm-map__grid">
              <Reveal className="cm-tile cm-tile--raise cm-map__tree">
                <SiteMap cs={cs} />
              </Reveal>
              <Reveal className="cm-map__flows" delay={0.08}>
                <Flows cs={cs} />
              </Reveal>
            </div>
          </section>

          {/* ── The colours the board is printed in ─────────────────────── */}
          <section className="cm-sec pd-wrap cm-system" id="system">
            <Head round={round()} kicker="Design System" title="The colours on the board" />
            <Reveal>
              <Palette cs={cs} />
            </Reveal>
          </section>
        </>
      )}

      {/* ── The winner's tile ─────────────────────────────────────────── */}
      <section className="cm-sec pd-wrap" id="outcome">
        <Reveal className="cm-tile cm-win">
          <div className="cm-win__lead">
            <Head
              coin={<Trophy size={26} strokeWidth={2} />}
              kicker="The Impact"
              title="Outcome"
            />
            <p className="cm-win__text">{detail.outcome}</p>
            <div className="cm-win__foot">
              <LiveStatus detail={detail} />
              <ToolTags tools={detail.tools} />
            </div>
          </div>
          {cs && <Impact cs={cs} className="cm-win__impact" />}
        </Reveal>
      </section>
    </>
  );
}

/**
 * A section's head: a gold coin counting the round, the kicker, the title.
 * The coin is decoration - the h2 beside it is the section's real title.
 */
function Head({
  round,
  coin,
  kicker,
  title,
}: {
  round?: number;
  coin?: ReactNode;
  kicker: string;
  title: string;
}) {
  return (
    <Reveal className="cm-head" y={20}>
      <span className="cm-coin" aria-hidden="true">
        {coin ?? (
          <>
            <span className="cm-coin__k">Round</span>
            <span className="cm-coin__n">{round}</span>
          </>
        )}
      </span>
      <div className="cm-head__text">
        <p className="cm-kicker">{kicker}</p>
        <h2 className="cm-title">
          <MaskWords text={title} />
        </h2>
      </div>
    </Reveal>
  );
}
