import type { CSSProperties } from 'react';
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
import { type CaseProps } from '../utils';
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
import './Soul33.css';

/* Soul33 - "the beacon".

   The app is called The Beacon and lives inside a violet night sky, so the
   page is read as a night that turns to day. It opens in the dark: the name
   set enormous with the app icon hung beside it like a moon, the store art
   rising out of the type. Challenge and Approach answer each other as two
   staggered voices. The screens climb a staircase as the sky lightens behind
   them, and the process keeps climbing in daylight - an ascent, for an app
   about spiritual growth.

   The first two store graphics are halves of one image and are shown joined. */

/* A store rating is the one figure worth setting large; the other published
   facts sit beside it. */
const isRating = (label: string) => /rating/i.test(label);

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export default function Soul33({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const pano = shots.slice(0, 2);
  const rest = shots.slice(2);
  const rating = detail.metrics.find((m) => isRating(m.label));
  const otherFacts = detail.metrics.filter((m) => !isRating(m.label));
  const steps = detail.process.length;
  const cs = detail.caseStudy;

  return (
    <>
      <div className="sl-night">
        {/* ── Hero ────────────────────────────────────────────────────── */}
        <section className="sl-hero pd-wrap" id="overview">
          <Enter className="sl-hero__back">
            <BackLink back={back} />
          </Enter>

          <div className="sl-hero__top">
            <Enter className="sl-kicker" delay={0.08}>
              {issue} · {detail.category} · {detail.year}
            </Enter>
            <h1 className="sl-hero__title">
              <MaskWords text={detail.title} delay={0.14} />
            </h1>
            <Enter className="sl-hero__moon" delay={0.32}>
              <Mark detail={detail} className="sl-hero__mark" priority />
            </Enter>
          </div>

          <div className="sl-hero__body">
            <Enter className="sl-hero__intro" delay={0.38}>
              <p className="sl-hero__desc">{detail.heroDesc}</p>
              <LiveCta detail={detail} />
            </Enter>

            {pano.length === 2 && (
              <Enter className="sl-pano" delay={0.26} y={48}>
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
              </Enter>
            )}

            <Enter className="sl-hero__facts" delay={0.46}>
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
              </dl>
            </Enter>
          </div>
        </section>

        {/* ── Rating ──────────────────────────────────────────────────── */}
        <section className="sl-rating pd-wrap" id="rating" aria-label="Project facts">
          <Reveal className="sl-rating__row">
            {rating && (
              <div className="sl-rating__score">
                <p className="sl-rating__value">
                  <CountUp value={rating.value} />
                </p>
                <p className="sl-rating__label">{rating.label}</p>
              </div>
            )}
            <dl className="sl-rating__facts">
              {otherFacts.map((m) => (
                <div key={m.label}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>

        {/* ── A companion between sessions: what it is, and my part ───── */}
        {cs && (
          <StudySection
            id="role"
            label="Overview & Role"
            title="A companion between sessions"
            className="sl-study"
          >
            <div className="st-intro">
              <Overview cs={cs} />
              <div>
                <StudySub>My role</StudySub>
                <Role cs={cs} />
              </div>
            </div>
          </StudySection>
        )}

        {/* ── Challenge / Approach: call and response ─────────────────── */}
        <section className="sl-dialogue pd-wrap">
          <article className="sl-voice" id="challenge">
            <Reveal>
              <p className="sl-kicker">The Problem</p>
              <h2 className="sl-h2">
                <MaskWords text="Challenge" />
              </h2>
            </Reveal>
            <FadeWords text={detail.challenge} className="sl-voice__text" />
            {cs && <Problems cs={cs} />}
          </article>

          <article className="sl-voice sl-voice--answer" id="approach">
            <Reveal>
              <p className="sl-kicker">The Solution</p>
              <h2 className="sl-h2">
                <MaskWords text="Approach" />
              </h2>
            </Reveal>
            <FadeWords text={detail.approach} className="sl-voice__text" />
          </article>
        </section>

        {/* ── Intentions: goals, what shaped them, and who it serves ──── */}
        {cs && (
          <StudySection id="goals" label="Project Goals" title="Intentions" className="sl-study">
            <Goals cs={cs} />
            <StudySub id="research">Research &amp; discovery</StudySub>
            <Discovery cs={cs} />
            <StudySub id="audience">Who it’s for</StudySub>
            <Audience cs={cs} />
          </StudySection>
        )}

        {/* ── Screens: a staircase into the light ─────────────────────── */}
        {rest.length > 0 && (
          <section className="sl-horizon" id="screens">
            <Reveal className="pd-wrap sl-horizon__head">
              <p className="sl-kicker">Project Screenshots</p>
              <h2 className="sl-h2">A look inside</h2>
            </Reveal>
            <ul className="sl-rise" style={{ '--n': rest.length } as CSSProperties}>
              {rest.map((src, i) => (
                <li
                  key={src}
                  className="sl-rise__item"
                  style={{ '--step': rest.length - 1 - i } as CSSProperties}
                >
                  <Reveal delay={i * 0.1}>
                    <ShotButton
                      src={src}
                      index={i + 2}
                      title={detail.title}
                      open={open}
                      caption={cs?.captions?.[i + 2]}
                      className="sl-rise__shot"
                    />
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="sl-day">
        {/* The names of the screens, read in daylight: the staircase's sky
            lightens toward its foot, where the night's light text would fade. */}
        {cs && <ScreenNotes cs={cs} open={open} className="pd-wrap sl-notes" />}

        {/* ── Process: the climb continues ────────────────────────────── */}
        <section className="sl-process pd-wrap" id="process">
          <Reveal className="sl-process__head">
            <p className="sl-kicker">Design Process</p>
            <h2 className="sl-h2">
              <MaskWords text="How we got there" />
            </h2>
          </Reveal>
          <ol className="sl-steps" style={{ '--n': steps } as CSSProperties}>
            {detail.process.map((step, i) => (
              <li
                key={step.title}
                className="sl-step"
                style={{ '--step': steps - 1 - i } as CSSProperties}
              >
                <Reveal className="sl-step__inner" delay={i * 0.1}>
                  <span className="sl-step__num" aria-hidden="true">
                    {ROMAN[i] ?? i + 1}
                  </span>
                  <h3 className="sl-step__title">{step.title}</h3>
                  <p className="sl-step__desc">{step.desc}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        {cs && (
          <>
            {/* ── The rituals it offers ──────────────────────────────── */}
            <StudySection id="features" label="Key Features" title="The rituals it offers" className="sl-study">
              <Features cs={cs} />
            </StudySection>

            {/* ── Paths through the app ──────────────────────────────── */}
            <StudySection
              id="structure"
              label="Information Architecture"
              title="Paths through the app"
              layout="stack"
              className="sl-study"
            >
              <div className="st-structure">
                <SiteMap cs={cs} />
                <Flows cs={cs} />
              </div>
            </StudySection>

            {/* ── The palette of the night sky ───────────────────────── */}
            <StudySection id="system" label="Design System" title="Colours of the night sky" className="sl-study">
              <Palette cs={cs} />
            </StudySection>
          </>
        )}

        {/* ── Outcome ─────────────────────────────────────────────────── */}
        <section className="sl-outcome pd-wrap" id="outcome">
          <Reveal className="sl-outcome__badge">
            <Mark detail={detail} className="sl-outcome__mark" decorative />
            <LiveStatus detail={detail} />
          </Reveal>
          <div className="sl-outcome__story">
            <Reveal>
              <p className="sl-kicker">The Impact</p>
              <h2 className="sl-h2">
                <MaskWords text="Outcome" />
              </h2>
            </Reveal>
            <FadeWords text={detail.outcome} className="sl-outcome__text" />
            <Reveal className="sl-outcome__foot" delay={0.1}>
              <ToolTags tools={detail.tools} />
              <LiveCta detail={detail} />
            </Reveal>
            {cs && <Impact cs={cs} />}
          </div>
        </section>
      </div>
    </>
  );
}
