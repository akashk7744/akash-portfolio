import { PROJECTS } from '@/data/projects';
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
  StudySection,
  StudySub,
} from '../study';
import './LandRecords.css';

/* LandRecords.ai - "the sheet".

   A GIS platform with no screenshots to show, so the page is drawn as a map
   sheet instead: a framed sheet with grid references along its edges, the
   project facts in the title block every survey sheet carries in its corner,
   the brief as two stacked layers, and the four process steps laid out in
   the sheet's own grid squares. The structure is the illustration. */

const COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const ROWS = ['1', '2', '3', '4'];

export default function LandRecords({ detail, back, issue }: CaseProps) {
  const block = [
    ...factsOf(detail),
    { label: 'Category', value: detail.category },
    { label: 'Year', value: detail.year },
    { label: 'Sheet', value: `${issue} of ${pad2(PROJECTS.length)}` },
  ];

  /* Grid squares for the process, read across then down: A1 B1 / A2 B2. */
  const ref = (i: number) => `${COLS[i % 2]}${ROWS[Math.floor(i / 2)]}`;
  const cs = detail.caseStudy;

  /* More layers under the brief: the problem in detail, the goals, what
     informed them and who they serve. Stacked like the first two, offset
     left and right, but never covering one another. */
  const layers = cs
    ? [
        { id: 'problems', tab: 'The Problem, in Detail', title: 'Problems', body: <Problems cs={cs} /> },
        { id: 'goals', tab: 'Project Goals', title: 'Goals', body: <Goals cs={cs} /> },
        { id: 'research', tab: 'Research & Discovery', title: 'Discovery', body: <Discovery cs={cs} /> },
        { id: 'audience', tab: 'Target Audience', title: 'Audience', body: <Audience cs={cs} /> },
      ]
    : [];

  return (
    <>
      {/* ── The sheet ─────────────────────────────────────────────────── */}
      <section className="lr-hero pd-wrap" id="overview">
        <Enter className="lr-hero__back">
          <BackLink back={back} />
        </Enter>

        <div className="lr-sheet">
          <ol className="lr-sheet__cols" aria-hidden="true">
            {COLS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
          <ol className="lr-sheet__rows" aria-hidden="true">
            {ROWS.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ol>

          <div className="lr-sheet__field">
            <div className="lr-sheet__copy">
              <h1 className="lr-hero__title">
                <MaskWords text={detail.title} delay={0.12} />
              </h1>
              <Enter delay={0.3}>
                <p className="lr-hero__desc">{detail.heroDesc}</p>
              </Enter>
              <Enter delay={0.4}>
                <LiveCta detail={detail} />
              </Enter>
            </div>

            {/* Title block */}
            <Enter className="lr-block" delay={0.35} y={24}>
              <div className="lr-block__logo">
                <Mark detail={detail} priority />
              </div>
              <dl className="lr-block__rows">
                {block.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Enter>
          </div>
        </div>
      </section>

      {/* ── The legend: what the platform is, and my part in it ───────── */}
      {cs && (
        <StudySection id="role" label="Overview & Role" title="The legend" className="lr-study">
          <div className="st-intro">
            <Overview cs={cs} />
            <div>
              <StudySub>My role</StudySub>
              <Role cs={cs} />
            </div>
          </div>
        </StudySection>
      )}

      {/* ── Layers ────────────────────────────────────────────────────── */}
      <section className="lr-layers pd-wrap">
        <Reveal as="article" className="lr-layer lr-layer--base">
          <span id="challenge" className="lr-anchor" />
          <header className="lr-layer__tab">
            <span>Layer {pad2(1)}</span>
            <span>The Problem</span>
          </header>
          <h2 className="lr-layer__title">
            <MaskWords text="Challenge" />
          </h2>
          <FadeWords text={detail.challenge} className="lr-layer__text" />
        </Reveal>

        <Reveal as="article" className="lr-layer lr-layer--top" delay={0.12}>
          <span id="approach" className="lr-anchor" />
          <header className="lr-layer__tab">
            <span>Layer {pad2(2)}</span>
            <span>The Solution</span>
          </header>
          <h2 className="lr-layer__title">
            <MaskWords text="Approach" />
          </h2>
          <FadeWords text={detail.approach} className="lr-layer__text" />
        </Reveal>
      </section>

      {layers.length > 0 && (
        <section className="lr-stack pd-wrap" aria-label="More layers">
          {layers.map((l, i) => (
            <Reveal
              as="article"
              key={l.id}
              className={`lr-layer lr-layer--stack lr-layer--${i % 2 ? 'right' : 'left'}`}
            >
              <span id={l.id} className="lr-anchor" />
              <header className="lr-layer__tab">
                <span>Layer {pad2(i + 3)}</span>
                <span>{l.tab}</span>
              </header>
              <h2 className="lr-layer__title">{l.title}</h2>
              {l.body}
            </Reveal>
          ))}
        </section>
      )}

      {/* ── Process in grid squares ───────────────────────────────────── */}
      <section className="lr-process pd-wrap" id="process">
        <Reveal className="lr-process__head">
          <p className="lr-kicker">Design Process</p>
          <h2 className="lr-section-title">How we got there</h2>
        </Reveal>
        <ol className="lr-grid">
          {detail.process.map((step, i) => (
            <Reveal as="li" key={step.title} className="lr-square" delay={(i % 2) * 0.1}>
              <span className="lr-square__ref">{ref(i)}</span>
              <h3 className="lr-square__title">{step.title}</h3>
              <p className="lr-square__desc">{step.desc}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {cs && (
        <>
          <StudySection id="features" label="Key Features" title="What the tools do" className="lr-study">
            <Features cs={cs} />
          </StudySection>

          <StudySection
            id="structure"
            label="Information Architecture"
            title="The lie of the land"
            layout="stack"
            className="lr-study"
          >
            <div className="st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </StudySection>

          <StudySection id="system" label="Design System" title="Tokens on the sheet" className="lr-study">
            <Palette cs={cs} />
          </StudySection>
        </>
      )}

      {/* ── Outcome ───────────────────────────────────────────────────── */}
      <section className="lr-outcome pd-wrap" id="outcome">
        <Reveal>
          <p className="lr-kicker">The Impact</p>
          <h2 className="lr-section-title">Outcome</h2>
        </Reveal>
        <FadeWords text={detail.outcome} className="lr-outcome__text" />
        <Reveal className="lr-outcome__foot" delay={0.1}>
          <LiveCta detail={detail} />
          <LiveStatus detail={detail} />
          <ToolTags tools={detail.tools} />
        </Reveal>
        {cs && <Impact cs={cs} />}
      </section>
    </>
  );
}
