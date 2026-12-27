import type { CSSProperties, ReactNode } from 'react';
import {
  BackLink,
  CountUp,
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
import { factsOf, type CaseProps } from '../utils';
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
import './Soul33.css';

/* Soul33 - "lunar calendar".

   The Beacon tracks mood by the phase of the moon, so the page is read as
   one lunar month. It is set on the app's own blush ground in plum ink (a
   deep plum night with blush ink in dark mode), calm and centred. The store
   art opens the page through a tall sanctuary arch, and every chapter head
   carries a small moon drawn in CSS that waxes from new to full and wanes
   again as the page goes down. Grouped content sits in arch-topped cards;
   the four steps of the process are the four principal phases on one line;
   the outcome closes in a plum sanctum under a full moon.

   The first two store graphics are halves of one image and are shown joined. */

/* A store rating is the one figure worth setting large; the other published
   facts sit beside it. */
const isRating = (label: string) => /rating/i.test(label);

/* Where each chapter head sits in the month: 0 new, 0.25 first quarter,
   0.5 full, 0.75 last quarter. */
const PHASE = {
  role: 0,
  challenge: 0.125,
  approach: 0.25,
  goals: 0.375,
  screens: 0.5,
  process: 0.625,
  features: 0.75,
  structure: 0.875,
  system: 0.94,
} as const;

/* The process walks the four principal phases. */
const stepPhase = (i: number, n: number) => (n === 4 ? [0, 0.25, 0.5, 0.75][i] : i / n);

/* The screens hang on a gentle arc: the outer frames sit lower. */
const arcOf = (i: number, n: number) => {
  const mid = (n - 1) / 2;
  return mid === 0 ? 0 : Math.pow((i - mid) / mid, 2);
};

export default function Soul33({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const pano = shots.slice(0, 2);
  const rest = shots.slice(2);
  const facts = factsOf(detail);
  const rating = facts.find((f) => isRating(f.label));
  const otherFacts = facts.filter((f) => !isRating(f.label));
  const steps = detail.process.length;
  const cs = detail.caseStudy;

  return (
    <>
      {/* ── Hero: the copy beside the store art in an arched window ───── */}
      <section className="sl-hero pd-wrap" id="overview">
        <Enter className="sl-hero__back">
          <BackLink back={back} />
        </Enter>

        <div className="sl-hero__copy">
          <Enter className="sl-kicker" delay={0.08}>
            {issue} · {detail.category} · {detail.year}
          </Enter>
          <h1 className="sl-hero__title">
            <MaskWords text={detail.title} delay={0.14} />
          </h1>
          <Enter delay={0.28}>
            <p className="sl-hero__desc">{detail.heroDesc}</p>
          </Enter>

          <section className="sl-rating" id="rating" aria-label="Project facts">
            <Enter className="sl-rating__row" delay={0.36}>
              {rating && (
                <div className="sl-rating__score">
                  <p className="sl-rating__value">
                    <CountUp value={rating.value} />
                  </p>
                  <p className="sl-rating__label">{rating.label}</p>
                </div>
              )}
              <dl className="sl-facts">
                {otherFacts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Enter>
          </section>

          <Enter className="sl-hero__cta" delay={0.44}>
            <LiveCta detail={detail} />
          </Enter>
        </div>

        {pano.length === 2 && (
          <Enter className="sl-window" delay={0.2} y={36}>
            <div className="sl-window__arch">
              <div className="sl-pano">
                {pano.map((src, i) => (
                  <ShotButton
                    key={src}
                    src={src}
                    index={i}
                    title={detail.title}
                    open={open}
                    className="sl-pano__half"
                    caption={cs?.captions?.[i]}
                    priority
                  />
                ))}
              </div>
            </div>
          </Enter>
        )}
      </section>

      {/* ── A companion between sessions: what it is, and my part ──────── */}
      {cs && (
        <section className="sl-sec pd-wrap" id="role">
          <Head phase={PHASE.role} kicker="Overview & Role" title="A companion between sessions" />
          <Reveal className="sl-column sl-overview">
            <Overview cs={cs} />
          </Reveal>
          <Reveal className="sl-arch-card sl-role" delay={0.08}>
            <StudySub>My role</StudySub>
            <Role cs={cs} />
          </Reveal>
        </section>
      )}

      {/* ── Challenge and approach, facing each other ───────────────────── */}
      <section className="sl-sec sl-pair pd-wrap">
        <div className="sl-pair__faces">
          <article className="sl-face sl-face--left" id="challenge">
            <Head phase={PHASE.challenge} kicker="The Problem" title="Challenge" />
            <FadeWords text={detail.challenge} className="sl-face__text" />
          </article>
          <span className="sl-pair__axis" aria-hidden="true" />
          <article className="sl-face sl-face--right" id="approach">
            <Head phase={PHASE.approach} kicker="The Solution" title="Approach" />
            <FadeWords text={detail.approach} className="sl-face__text" />
          </article>
        </div>
        {cs && <Problems cs={cs} className="sl-problems" />}
      </section>

      {/* ── Intentions: goals, what shaped them, and who it serves ─────── */}
      {cs && (
        <section className="sl-sec pd-wrap" id="goals">
          <Head phase={PHASE.goals} kicker="Project Goals" title="Intentions" />
          <div className="sl-goals">
            <Goals cs={cs} />
          </div>
          <StudySub id="research">Research &amp; discovery</StudySub>
          <div className="sl-discovery">
            <Discovery cs={cs} />
          </div>
          <StudySub id="audience">Who it’s for</StudySub>
          <div className="sl-audience">
            <Audience cs={cs} />
          </div>
        </section>
      )}

      {/* ── Screens: arched frames on a gentle arc ──────────────────────── */}
      {rest.length > 0 && (
        <section className="sl-sec sl-screens" id="screens">
          <div className="pd-wrap">
            <Head phase={PHASE.screens} kicker="Project Screenshots" title="A look inside" />
          </div>
          <ul className="sl-arcade" style={{ '--n': rest.length } as CSSProperties}>
            {rest.map((src, i) => (
              <li
                key={src}
                className="sl-arcade__item"
                style={{ '--arc': arcOf(i, rest.length) } as CSSProperties}
              >
                <Reveal delay={i * 0.08}>
                  <ShotButton
                    src={src}
                    index={i + 2}
                    title={detail.title}
                    open={open}
                    caption={cs?.captions?.[i + 2]}
                    className="sl-arcade__shot"
                  />
                </Reveal>
              </li>
            ))}
          </ul>
          {cs && <ScreenNotes cs={cs} open={open} className="pd-wrap sl-notes" />}
        </section>
      )}

      {/* ── Process: the four principal phases on one line ──────────────── */}
      <section className="sl-sec pd-wrap" id="process">
        <Head phase={PHASE.process} kicker="Design Process" title="How we got there" />
        <ol className="sl-phases" style={{ '--n': steps } as CSSProperties}>
          {detail.process.map((step, i) => (
            <Reveal as="li" key={step.title} className="sl-phase" delay={i * 0.1}>
              <Moon phase={stepPhase(i, steps)} className="sl-phase__moon" />
              <div className="sl-phase__body">
                <h3 className="sl-phase__title">{step.title}</h3>
                <p className="sl-phase__desc">{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {cs && (
        <>
          {/* ── The rituals it offers ──────────────────────────────────── */}
          <section className="sl-sec pd-wrap" id="features">
            <Head phase={PHASE.features} kicker="Key Features" title="The rituals it offers" />
            <div className="sl-features">
              <Features cs={cs} />
            </div>
          </section>

          {/* ── Paths through the app ──────────────────────────────────── */}
          <section className="sl-sec pd-wrap" id="structure">
            <Head phase={PHASE.structure} kicker="Information Architecture" title="Paths through the app" />
            <div className="st-structure sl-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </section>

          {/* ── The palette ────────────────────────────────────────────── */}
          <section className="sl-sec pd-wrap" id="system">
            <Head phase={PHASE.system} kicker="Design System" title="Colours of the night sky" />
            <div className="sl-system">
              <Palette cs={cs} />
            </div>
          </section>
        </>
      )}

      {/* ── Outcome: a plum sanctum under a full moon ───────────────────── */}
      <section className="sl-sec sl-outcome pd-wrap" id="outcome">
        <div className="sl-sanctum">
          <Reveal className="sl-head sl-head--sanctum">
            <span className="sl-fullmoon" aria-hidden="true" />
            <p className="sl-kicker">The Impact</p>
            <h2 className="sl-title">
              <MaskWords text="Outcome" />
            </h2>
          </Reveal>
          <FadeWords text={detail.outcome} className="sl-outcome__text" />
          <Reveal className="sl-outcome__badge" delay={0.08}>
            <Mark detail={detail} className="sl-outcome__mark" decorative />
            <LiveStatus detail={detail} />
          </Reveal>
          <Reveal className="sl-outcome__foot" delay={0.12}>
            <ToolTags tools={detail.tools} />
            <LiveCta detail={detail} />
          </Reveal>
          {cs && <Impact cs={cs} className="sl-impact" />}
        </div>
      </section>
    </>
  );
}

/**
 * A moon at `phase` (0 new, 0.5 full, 1 new again), drawn with two halves and
 * an ellipse over the terminator: the ellipse narrows to nothing at the
 * quarters and is dark while the moon is a crescent, lit while it is gibbous.
 */
function Moon({ phase, className }: { phase: number; className?: string }) {
  const p = ((phase % 1) + 1) % 1;
  const c = Math.cos(2 * Math.PI * p);
  return (
    <span
      aria-hidden="true"
      className={`sl-moon ${p <= 0.5 ? 'is-waxing' : 'is-waning'} ${c > 0 ? 'is-crescent' : 'is-gibbous'} ${className ?? ''}`}
      style={{ '--sl-w': Math.abs(c).toFixed(3) } as CSSProperties}
    />
  );
}

/** A chapter head: its moon, the kicker, the title, centred. */
function Head({ phase, kicker, title }: { phase: number; kicker: ReactNode; title: string }) {
  return (
    <Reveal className="sl-head">
      <Moon phase={phase} className="sl-head__moon" />
      <p className="sl-kicker">{kicker}</p>
      <h2 className="sl-title">
        <MaskWords text={title} />
      </h2>
    </Reveal>
  );
}
