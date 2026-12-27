import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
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
import './YokeYoga.css';

/* Yoke Yoga - "the feed".

   The product reframed yoga as short vertical video you scroll through, so the
   case study is read the same way: one screen held in frame while the story
   scrolls past it, beat by beat, with the segmented progress bar a short-form
   player wears across the top. The six beats - challenge, approach and the
   four process steps - meet the six in-app screens one to one.

   The first two store graphics are the two halves of a single illustration;
   the hero puts them back together. */

interface Beat {
  id?: string;
  kicker: string;
  title: string;
  body: string;
  /** Lists that follow the beat's text, such as the challenge's problems. */
  more?: ReactNode;
  /** Rendered as a section heading (h2) or as a process step (h3). */
  level: 2 | 3;
  shot: number;
}

export default function YokeYoga({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const facts = factsOf(detail);
  const wide = useMediaQuery('(min-width: 900px)');
  const cs = detail.caseStudy;

  const beats = useMemo<Beat[]>(() => {
    const at = (i: number) => Math.min(i + 2, Math.max(shots.length - 1, 0));
    return [
      {
        id: 'challenge',
        kicker: 'The Problem',
        title: 'Challenge',
        body: detail.challenge,
        more: cs && <Problems cs={cs} />,
        level: 2,
        shot: at(0),
      },
      {
        id: 'approach',
        kicker: 'The Solution',
        title: 'Approach',
        body: detail.approach,
        level: 2,
        shot: at(1),
      },
      ...detail.process.map<Beat>((step, i) => ({
        id: i === 0 ? 'process' : undefined,
        kicker: `Process · Step ${pad2(i + 1)}`,
        title: step.title,
        body: step.desc,
        level: 3,
        shot: at(i + 2),
      })),
    ];
  }, [detail, shots.length, cs]);

  return (
    <>
      {/* ── Hero: copy beside the reunited panorama ─────────────────── */}
      <section className="yk-hero pd-wrap" id="overview">
        <div className="yk-hero__copy">
          <Enter>
            <BackLink back={back} />
          </Enter>

          <Enter className="yk-hero__kicker" delay={0.1}>
            <span className="yk-hero__issue">{issue}</span>
            <span>{detail.category}</span>
            <span aria-hidden="true">·</span>
            <span>{detail.year}</span>
          </Enter>

          <h1 className="yk-hero__title">
            <MaskWords text={detail.title} delay={0.15} />
          </h1>

          <Enter delay={0.3}>
            <p className="yk-hero__desc">{detail.heroDesc}</p>
          </Enter>

          <Enter delay={0.4}>
            <LiveCta detail={detail} />
          </Enter>

          <Enter delay={0.5}>
            <dl className="yk-facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </Enter>
        </div>

        {shots.length >= 2 && (
          <Enter className="yk-pano" delay={0.2} y={36}>
            <ShotButton
              src={shots[0]}
              index={0}
              title={detail.title}
              open={open}
              priority
              caption={cs?.captions?.[0]}
              className="yk-pano__half"
            />
            <ShotButton
              src={shots[1]}
              index={1}
              title={detail.title}
              open={open}
              priority
              caption={cs?.captions?.[1]}
              className="yk-pano__half"
            />
          </Enter>
        )}
      </section>

      {cs && (
        <>
          {/* ── Before the first video: the product, my part, its aims ── */}
          <StudySection id="role" label="Overview & Role" title="Yoga, one short video at a time" className="yk-study">
            <div className="st-intro">
              <Overview cs={cs} />
              <div>
                <StudySub>My role</StudySub>
                <Role cs={cs} />
              </div>
            </div>
          </StudySection>

          <StudySection id="goals" label="Project Goals" title="What the practice is for" className="yk-study">
            <Goals cs={cs} />
            <StudySub id="research">Research &amp; discovery</StudySub>
            <Discovery cs={cs} />
            <StudySub id="audience">Who it’s for</StudySub>
            <Audience cs={cs} />
          </StudySection>
        </>
      )}

      {/* ── The feed ─────────────────────────────────────────────────── */}
      {wide ? (
        <FeedWide beats={beats} shots={shots} title={detail.title} open={open} />
      ) : (
        <FeedNarrow beats={beats} shots={shots} title={detail.title} open={open} captions={cs?.captions} />
      )}

      {cs && (
        <>
          {/* ── Every screen, named ────────────────────────────────────── */}
          <div className="pd-wrap yk-notes" id="screens">
            <ScreenNotes cs={cs} open={open} />
          </div>

          {/* ── The features, as a set of practice cards ─────────────── */}
          <StudySection id="features" label="Key Features" title="Built for a daily habit" layout="stack" className="yk-study">
            <Features cs={cs} look="cards" />
          </StudySection>

          <StudySection
            id="structure"
            label="Information Architecture"
            title="How the app is laid out"
            layout="stack"
            className="yk-study"
          >
            <div className="st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </StudySection>

          <StudySection id="system" label="Design System" title="Saffron and parchment" className="yk-study">
            <Palette cs={cs} />
          </StudySection>
        </>
      )}

      {/* ── Outcome ──────────────────────────────────────────────────── */}
      <section className="yk-outcome" id="outcome">
        <div className="pd-wrap yk-outcome__inner">
          <Reveal className="yk-outcome__label">
            <Mark detail={detail} className="yk-outcome__mark" />
            <p className="yk-beat__kicker">The Impact</p>
            <h2 className="yk-outcome__title">Outcome</h2>
          </Reveal>
          <div className="yk-outcome__body">
            <FadeWords text={detail.outcome} className="yk-outcome__text" />
            <Reveal className="yk-outcome__foot" delay={0.1}>
              <LiveStatus detail={detail} />
              <ToolTags tools={detail.tools} />
            </Reveal>
            {cs && <Impact cs={cs} />}
          </div>
        </div>
      </section>
    </>
  );
}

function BeatText({ beat, index, total }: { beat: Beat; index: number; total: number }) {
  const Heading = beat.level === 2 ? 'h2' : 'h3';
  return (
    <>
      <p className="yk-beat__kicker">
        <span className="yk-beat__count">
          {pad2(index + 1)}/{pad2(total)}
        </span>
        {beat.kicker}
      </p>
      <Heading className={`yk-beat__title yk-beat__title--${beat.level}`}>{beat.title}</Heading>
      <p className="yk-beat__body">{beat.body}</p>
      {beat.more}
    </>
  );
}

/**
 * Desktop: the screen holds in a sticky frame while the beats scroll past it.
 * A band across the middle of the viewport decides which beat is being read,
 * and the frame cross-fades to that beat's screen.
 */
function FeedWide({
  beats,
  shots,
  title,
  open,
}: {
  beats: Beat[];
  shots: string[];
  title: string;
  open: (i: number) => void;
}) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = Array.from(listRef.current?.children ?? []);
    if (items.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.beat));
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const current = beats[active];

  return (
    <section className="yk-feed pd-wrap" aria-label="The story, screen by screen">
      <div className="yk-feed__stage">
        <div className="yk-player">
          {/* Story-style progress: one segment per beat, filled up to the one
              being read. */}
          <div className="yk-player__bars" aria-hidden="true">
            {beats.map((b, i) => (
              <span key={b.title} className={`yk-player__bar ${i <= active ? 'is-on' : ''}`} />
            ))}
          </div>

          <div className="yk-player__screen">
            {beats.map((b, i) => (
              <img
                key={b.title}
                src={shots[b.shot]}
                alt=""
                loading="lazy"
                decoding="async"
                className={i === active ? 'is-active' : ''}
              />
            ))}
            <button
              type="button"
              className="yk-player__open"
              onClick={() => open(current.shot)}
              data-cursor
            >
              <span className="pd-sr">
                Open {title} screen {current.shot + 1} full size
              </span>
            </button>
          </div>

          <p className="yk-player__caption" aria-live="polite">
            <span>{pad2(current.shot + 1)}</span>
            {current.title}
          </p>
        </div>
      </div>

      <ol className="yk-feed__beats" ref={listRef}>
        {beats.map((beat, i) => (
          <li
            key={beat.title}
            id={beat.id}
            data-beat={i}
            className={`yk-beat ${i === active ? 'is-active' : ''}`}
          >
            <BeatText beat={beat} index={i} total={beats.length} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Phones and tablets: no pinning - each beat carries its own screen inline. */
function FeedNarrow({
  beats,
  shots,
  title,
  open,
  captions,
}: {
  beats: Beat[];
  shots: string[];
  title: string;
  open: (i: number) => void;
  captions?: string[];
}) {
  return (
    <section className="yk-feed yk-feed--narrow pd-wrap" aria-label="The story, screen by screen">
      <ol className="yk-feed__beats">
        {beats.map((beat, i) => (
          <Reveal as="li" key={beat.title} className="yk-beat yk-beat--narrow">
            <div id={beat.id} className="yk-beat__anchor" />
            <ShotButton
              src={shots[beat.shot]}
              index={beat.shot}
              title={title}
              open={open}
              caption={captions?.[beat.shot]}
              className="yk-beat__shot"
            />
            <div className="yk-beat__text">
              <BeatText beat={beat} index={i} total={beats.length} />
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
