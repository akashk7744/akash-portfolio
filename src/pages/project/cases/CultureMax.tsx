import { useEffect, useRef, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { observeReveal } from '@/hooks/useReveal';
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
  StudySection,
  StudySub,
} from '../study';
import './CultureMax.css';

/* Culture Max - "the game".

   A card-puzzle game for every age, so the page plays: the display face the
   store art itself is set in, a scoreboard for the facts, the screens dealt
   out as a hand of cards when they scroll in, the brief set as a question and
   its answer, and the process as four levels. Loud, but with one idea per
   section. */

export default function CultureMax({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const facts = [...factsOf(detail), { label: 'Year', value: detail.year }];
  const cs = detail.caseStudy;

  return (
    <>
      {/* ── Hero: a title screen ──────────────────────────────────────── */}
      <section className="cm-hero pd-wrap" id="overview">
        <Enter>
          <BackLink back={back} />
        </Enter>

        <div className="cm-hero__stage">
          <h1 className="cm-hero__title">
            <MaskWords text={detail.title} delay={0.1} stagger={0.12} />
          </h1>
          <Enter className="cm-hero__piece" delay={0.35} y={30}>
            <Mark detail={detail} priority />
          </Enter>
        </div>

        <div className="cm-hero__foot">
          <Enter className="cm-hero__meta" delay={0.3}>
            <span className="cm-hero__issue">{issue}</span>
            {detail.category}
          </Enter>
          <Enter delay={0.4}>
            <p className="cm-hero__desc">{detail.heroDesc}</p>
          </Enter>
          <Enter delay={0.5}>
            <LiveCta detail={detail} />
          </Enter>
        </div>

        {/* Scoreboard */}
        <Reveal className="cm-score">
          <dl>
            {facts.map((f) => (
              <div key={f.label} className="cm-score__cell">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* ── Player one: what the game is, and my part in it ──────────── */}
      {cs && (
        <StudySection id="role" label="Overview & Role" title="The game, and my part in it" className="cm-study">
          <div className="st-intro">
            <Overview cs={cs} />
            <div>
              <StudySub>My role</StudySub>
              <Role cs={cs} />
            </div>
          </div>
        </StudySection>
      )}

      {/* ── The hand ──────────────────────────────────────────────────── */}
      {shots.length > 0 && (
        <section className="cm-deal" id="screens">
          <Reveal className="pd-wrap cm-deal__head">
            <p className="cm-label">Project Screenshots</p>
            <h2 className="cm-heading">A look inside</h2>
          </Reveal>
          <Hand shots={shots} title={detail.title} open={open} captions={cs?.captions} />
          {cs && <ScreenNotes cs={cs} open={open} className="pd-wrap" />}
        </section>
      )}

      {/* ── Question and answer ───────────────────────────────────────── */}
      <section className="cm-qa pd-wrap" id="challenge">
        <Reveal as="article" className="cm-qa__card cm-qa__card--q">
          <span className="cm-qa__glyph" aria-hidden="true">
            Q
          </span>
          <p className="cm-label">The Problem</p>
          <h2 className="cm-qa__title">Challenge</h2>
          <p className="cm-qa__text">{detail.challenge}</p>
          {cs && <Problems cs={cs} />}
        </Reveal>
        <Reveal as="article" className="cm-qa__card cm-qa__card--a" delay={0.12}>
          <span id="approach" className="cm-qa__anchor" />
          <span className="cm-qa__glyph" aria-hidden="true">
            A
          </span>
          <p className="cm-label">The Solution</p>
          <h2 className="cm-qa__title">Approach</h2>
          <p className="cm-qa__text">{detail.approach}</p>
        </Reveal>
      </section>

      {/* ── Win conditions, rules and players ─────────────────────────── */}
      {cs && (
        <StudySection id="goals" label="Project Goals" title="What winning looks like" className="cm-study">
          <Goals cs={cs} />
          <StudySub id="research">Research &amp; discovery</StudySub>
          <Discovery cs={cs} />
          <StudySub id="audience">Who’s playing</StudySub>
          <Audience cs={cs} />
        </StudySection>
      )}

      {/* ── Levels ────────────────────────────────────────────────────── */}
      <section className="cm-levels" id="process">
        <div className="pd-wrap">
          <Reveal className="cm-levels__head">
            <p className="cm-label">Design Process</p>
            <h2 className="cm-heading">How we got there</h2>
          </Reveal>
          <ol className="cm-levels__grid">
            {detail.process.map((step, i) => (
              <Reveal as="li" key={step.title} className="cm-level" delay={i * 0.1}>
                <span className="cm-level__num">{pad2(i + 1)}</span>
                <span
                  className="cm-level__bar"
                  style={{ '--fill': (i + 1) / detail.process.length } as CSSProperties}
                  aria-hidden="true"
                />
                <h3 className="cm-level__title">{step.title}</h3>
                <p className="cm-level__desc">{step.desc}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {cs && (
        <>
          {/* ── Game modes ───────────────────────────────────────────── */}
          <StudySection id="features" label="Key Features" title="Game modes" layout="stack" className="cm-study">
            <Features cs={cs} look="cards" />
          </StudySection>

          {/* ── The board: structure, then the colours it is printed in ── */}
          <StudySection
            id="structure"
            label="Information Architecture"
            title="The map of the game"
            layout="stack"
            className="cm-study"
          >
            <div className="st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </StudySection>
          <StudySection id="system" label="Design System" title="The colours on the board" className="cm-study">
            <Palette cs={cs} />
          </StudySection>
        </>
      )}

      {/* ── Outcome ───────────────────────────────────────────────────── */}
      <section className="cm-outcome pd-wrap" id="outcome">
        <Reveal className="cm-outcome__head">
          <p className="cm-label">The Impact</p>
          <h2 className="cm-outcome__title">Outcome</h2>
        </Reveal>
        <Reveal className="cm-outcome__body" delay={0.1}>
          <p className="cm-outcome__text">{detail.outcome}</p>
          <LiveStatus detail={detail} />
          <ToolTags tools={detail.tools} />
        </Reveal>
        {cs && <Impact cs={cs} className="cm-outcome__impact" />}
      </section>
    </>
  );
}

/**
 * The screens as a hand of cards. They arrive stacked and fan out when the
 * hand scrolls into view - one CSS transition per card, staggered, triggered
 * by the site's shared reveal observer. Each card is a lightbox button.
 */
function Hand({
  shots,
  title,
  open,
  captions,
}: {
  shots: string[];
  title: string;
  open: (i: number) => void;
  captions?: string[];
}) {
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const mid = (shots.length - 1) / 2;

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    return observeReveal(el);
  }, [reduce]);

  return (
    <ul className="cm-hand" ref={ref} style={{ '--count': shots.length } as CSSProperties}>
      {shots.map((src, i) => {
        const o = mid === 0 ? 0 : (i - mid) / mid;
        return (
          <li
            key={src}
            className="cm-hand__card"
            style={{ '--o': o, '--o2': o * o, '--i': i } as CSSProperties}
          >
            <ShotButton
              src={src}
              index={i}
              title={title}
              open={open}
              caption={captions?.[i]}
              className="cm-hand__shot"
            />
          </li>
        );
      })}
    </ul>
  );
}
