import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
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
import { EASE, factsOf, pad2, type CaseProps } from '../utils';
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
  StudySub,
} from '../study';
import './IntrinsicValue.css';

/* IntrinsicValue.ai - "the chart".

   An equities research platform built on "facts over advice", set the way a
   good research terminal is: a strict twelve-column grid, a sans face at
   full weight, one blue, and green kept for the one thing that rises. The
   hero draws a single line across the page - a price-like trace with no
   axis, no figures, no dates - and the dashboard sits on it in a browser
   window. Below, every chapter is a Swiss row: a kicker in the margin
   columns with an up-tick, the content across the other nine. The process
   is a column chart of four rising bars; the outcome closes on a panel of
   the product's primary blue. */

/** The phrase the product is built on, lifted from its own description. */
function pullQuote(text: string) {
  const m = /[“"]([^”"]+)[”"]/.exec(text);
  return m ? m[1] : null;
}

/* ── The trace ─────────────────────────────────────────────────────────── */

/* A decorative random walk with an upward drift, seeded so it is the same on
   every visit. Normalised to 0-1 on both axes (y down); drawn at the
   container's real size so the stroke never stretches. It plots nothing. */
const TRACE: [number, number][] = (() => {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const n = 72;
  const raw: number[] = [];
  let v = 0;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    /* a dip a third of the way in, a pull-back near the end */
    const swing = -Math.sin(t * Math.PI * 2.2) * 0.9 - (t > 0.78 && t < 0.88 ? 0.5 : 0);
    v += 0.18 + (rand() - 0.5) * 1.15;
    raw.push(v + swing);
  }
  const lo = Math.min(...raw);
  const hi = Math.max(...raw);
  return raw.map((r, i) => [(i / (n - 1)) * 0.985, 0.9 - ((r - lo) / (hi - lo)) * 0.8]);
})();
const TRACE_END = TRACE[TRACE.length - 1];

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 1200, h: 220 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width > 0 && height > 0) setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/** The line across the hero. It draws itself once, on load; it is static
    when motion is reduced. Purely decorative. */
function Trace({ className, still = false }: { className?: string; still?: boolean }) {
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const pts = TRACE.map(([x, y]) => `${(x * w).toFixed(1)} ${(y * h).toFixed(1)}`);
  const line = `M${pts.join('L')}`;
  const area = `${line}L${(TRACE_END[0] * w).toFixed(1)} ${h}L0 ${h}Z`;
  const gid = still ? 'iv-trace-fill-still' : 'iv-trace-fill';

  return (
    <div
      ref={ref}
      className={`iv-trace ${still ? 'is-still' : ''} ${className ?? ''}`}
      aria-hidden="true"
      style={{ '--end-x': TRACE_END[0], '--end-y': TRACE_END[1] } as CSSProperties}
    >
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} focusable="false">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="iv-trace__stop-a" />
            <stop offset="1" className="iv-trace__stop-b" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} className="iv-trace__grid" x1="0" x2={w} y1={g * h} y2={g * h} />
        ))}
        <path className="iv-trace__area" d={area} fill={`url(#${gid})`} />
        <path className="iv-trace__line" d={line} pathLength={1} />
      </svg>
      <span className="iv-trace__dot" />
    </div>
  );
}

/* ── Furniture ─────────────────────────────────────────────────────────── */

/** The up-tick that opens every kicker. */
function Tick() {
  return (
    <svg className="iv-tick" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true" focusable="false">
      <path d="M5 1.5 9.2 8.5H.8Z" />
    </svg>
  );
}

function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="iv-kicker">
      <Tick />
      {children}
    </p>
  );
}

/** The name, in the mask entrance every case title uses. One line on a wide
    screen; on a narrow one it stacks at its camel hump the way the product's
    own logo does ("Intrinsic / Value.ai"), so it can stay large. */
function Title({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const m = /^(.+?)([A-Z][^A-Z\s]*\.\S+)$/.exec(text);
  const parts = m ? [m[1], m[2]] : [text];
  if (import.meta.env.SSR) return <h1>{text}</h1>;
  return (
    <h1 className="iv-hero__title">
      <span className="pd-sr" data-text={text} />
      <span className="pd-word iv-hero__word" aria-hidden="true">
        <motion.span
          className="pd-word__inner"
          initial={reduce ? undefined : { y: '115%' }}
          animate={reduce ? undefined : { y: '0%' }}
          transition={{ duration: 1, ease: EASE, delay: 0.12 }}
        >
          {parts.map((p) => (
            <span key={p} className="iv-hero__part">
              {p}
            </span>
          ))}
        </motion.span>
      </span>
    </h1>
  );
}

/** A browser window, drawn in CSS: three dots and, for the lead, the address. */
function Browser({ host, children }: { host?: string; children: ReactNode }) {
  return (
    <div className="iv-browser">
      <div className="iv-browser__bar" aria-hidden="true">
        <span className="iv-browser__dots">
          <i />
          <i />
          <i />
        </span>
        {host && <span className="iv-browser__url">{host}</span>}
      </div>
      {children}
    </div>
  );
}

/** A Swiss row: the kicker in the three margin columns, the title and the
    content across the other nine. */
function Row({
  id,
  kicker,
  title,
  className,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`iv-row pd-wrap ${className ?? ''}`}>
      <Reveal className="iv-row__side">
        <Kicker>{kicker}</Kicker>
      </Reveal>
      <div className="iv-row__main">
        <Reveal>
          <h2 className="iv-title">
            <MaskWords text={title} />
          </h2>
        </Reveal>
        {children}
      </div>
    </section>
  );
}

/** Four steps as four rising columns. They grow in once, as the chart is
    reached; at phone width the columns lie down as a stacked list of bars. */
function Bars({ steps }: { steps: { title: string; desc: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduce = useReducedMotion();
  const last = Math.max(steps.length - 1, 1);

  return (
    <ol ref={ref} className={`iv-bars ${reduce || inView ? 'is-in' : ''}`}>
      {steps.map((step, i) => (
        <li
          key={step.title}
          className="iv-bar"
          style={{ '--v': 0.34 + (0.66 * i) / last, '--i': i } as CSSProperties}
        >
          <span className="iv-bar__plot">
            <span className="iv-bar__n">{pad2(i + 1)}</span>
            <span className="iv-bar__track" aria-hidden="true">
              <span className="iv-bar__fill" />
            </span>
          </span>
          <h3 className="iv-bar__title">{step.title}</h3>
          <p className="iv-bar__desc">{step.desc}</p>
        </li>
      ))}
    </ol>
  );
}

/* The browser windows: the lead, the pairs, and the closing one that is set
   nearly as wide as the lead. */
const LEAD_SIZES = '(min-width: 2200px) 1550px, (min-width: 1600px) 1162px, (min-width: 1024px) 75vw, 94vw';
const FIG_SIZES = '(min-width: 2200px) 915px, (min-width: 1600px) 686px, (min-width: 768px) 45vw, 94vw';
const WIDE_SIZES = '(min-width: 2200px) 1391px, (min-width: 1600px) 1043px, (min-width: 1024px) 67vw, 94vw';

export default function IntrinsicValue({ detail, back, issue, open }: CaseProps) {
  const shots = detail.screenshots ?? [];
  const [lead, ...figures] = shots;
  const quote = pullQuote(detail.heroDesc);
  const cs = detail.caseStudy;
  const facts = factsOf(detail);
  let host = '';
  try {
    host = detail.link ? new URL(detail.link).hostname : '';
  } catch {
    host = '';
  }
  const note = (i: number) =>
    cs?.captions?.[i] ? <span className="iv-fig__note">{cs.captions[i]}</span> : null;

  return (
    <>
      {/* ── Hero: the title, the tenet, the line, the dashboard ──────── */}
      <header className="iv-hero" id="overview">
        <div className="iv-guides" aria-hidden="true">
          <div className="pd-wrap iv-guides__grid">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>

        <div className="pd-wrap iv-hero__top">
          <Enter>
            <BackLink back={back} />
          </Enter>

          <Enter className="iv-meta" delay={0.08}>
            <span className="iv-meta__no">No. {issue}</span>
            <span>{detail.category}</span>
            <span>{detail.year}</span>
          </Enter>

          <Title text={detail.title} />

          <div className="iv-grid iv-hero__grid">
            {quote && (
              <Enter className="iv-tenet" delay={0.22}>
                <Tick />
                <p>“{quote}”</p>
              </Enter>
            )}
            <Enter className="iv-hero__copy" delay={0.3}>
              <p className="iv-hero__desc">{detail.heroDesc}</p>
              <div className="iv-hero__act">
                <Mark detail={detail} className="iv-hero__logo" priority />
                <LiveCta detail={detail} />
              </div>
            </Enter>
          </div>
        </div>

        <Trace className="iv-hero__trace" />

        {lead && (
          <Enter className="pd-wrap iv-lead" delay={0.35} y={32}>
            <figure className="iv-grid iv-lead__fig">
              <div className="iv-lead__frame">
                <Browser host={host}>
                  <ShotButton
                    src={lead}
                    index={0}
                    title={detail.title}
                    open={open}
                    caption={intrinsicValueCaptions[0]}
                    priority
                    sizes={LEAD_SIZES}
                    className="iv-fig__shot"
                  />
                </Browser>
              </div>
              <figcaption className="iv-fig__cap iv-lead__cap">
                <span className="iv-fig__no">Fig. 1</span>
                <span className="iv-fig__name">{intrinsicValueCaptions[0]}</span>
                {note(0)}
              </figcaption>
            </figure>
          </Enter>
        )}

        {/* The particulars, set as a quote header: label over value. */}
        <Reveal className="pd-wrap iv-grid iv-facts">
          <p className="iv-facts__title">
            <Tick />
            In brief
          </p>
          <dl className="iv-facts__list">
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
            <div className="iv-facts__tools">
              <dt>Made with</dt>
              <dd>
                <ToolTags tools={detail.tools} />
              </dd>
            </div>
          </dl>
        </Reveal>
      </header>

      {/* ── Overview and role ─────────────────────────────────────────── */}
      {cs && (
        <Row id="role" kicker="Overview & Role" title="Overview" className="iv-role">
          <div className="iv-role__grid">
            <Reveal>
              <Overview cs={cs} />
            </Reveal>
            <Reveal className="iv-role__mine" delay={0.08}>
              <StudySub>My role</StudySub>
              <Role cs={cs} />
            </Reveal>
          </div>
        </Row>
      )}

      {/* ── The brief: the problem and the solution, side by side ─────── */}
      <section className="iv-row pd-wrap iv-brief" id="challenge">
        <Reveal className="iv-row__side">
          <Kicker>The Brief</Kicker>
        </Reveal>
        <div className="iv-row__main">
          <div className="iv-brief__cols">
            <Reveal as="article" className="iv-brief__col">
              <p className="iv-label">The Problem</p>
              <h2 className="iv-title">Challenge</h2>
              <p className="iv-text">{detail.challenge}</p>
            </Reveal>
            <Reveal as="article" className="iv-brief__col" delay={0.08}>
              <p className="iv-label">The Solution</p>
              <h2 className="iv-title" id="approach">
                Approach
              </h2>
              <p className="iv-text">{detail.approach}</p>
            </Reveal>
          </div>
          {cs && (
            <Reveal>
              <Problems cs={cs} className="iv-problems" />
            </Reveal>
          )}
        </div>
      </section>

      {/* ── Goals, discovery and audience: modular blocks ─────────────── */}
      {cs && (
        <>
          <Row id="goals" kicker="Project Goals" title="Goals" className="iv-goals">
            <Reveal>
              <Goals cs={cs} />
            </Reveal>
          </Row>
          <Row id="research" kicker="Background" title="Product context" className="iv-discovery">
            <Reveal>
              <Discovery cs={cs} />
            </Reveal>
          </Row>
          <Row id="audience" kicker="Target Audience" title="Audience" className="iv-audience">
            <Reveal>
              <Audience cs={cs} />
            </Reveal>
          </Row>
        </>
      )}

      {/* ── Figures ───────────────────────────────────────────────────── */}
      {figures.length > 0 && (
        <section className="iv-figures pd-wrap" id="screens">
          <div className="iv-figures__head">
            <Reveal className="iv-row__side">
              <Kicker>Figures</Kicker>
            </Reveal>
            <Reveal className="iv-row__main">
              <h2 className="iv-title">
                <MaskWords text="Project Screenshots" />
              </h2>
            </Reveal>
          </div>
          <div className="iv-figures__grid">
            {figures.map((src, j) => {
              const i = j + 1;
              return (
                /* a low amount: on a phone only the edge of the next one shows */
                <Reveal as="figure" key={src} className="iv-fig" delay={(j % 2) * 0.08} amount={0.08}>
                  <Browser>
                    <ShotButton
                      src={src}
                      index={i}
                      title={detail.title}
                      open={open}
                      caption={intrinsicValueCaptions[i]}
                      sizes={j === figures.length - 1 ? WIDE_SIZES : FIG_SIZES}
                      className="iv-fig__shot"
                    />
                  </Browser>
                  <figcaption className="iv-fig__cap">
                    <span className="iv-fig__no">Fig. {i + 1}</span>
                    <span className="iv-fig__name">{intrinsicValueCaptions[i]}</span>
                    {note(i)}
                  </figcaption>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Features ──────────────────────────────────────────────────── */}
      {cs && (
        <Row id="features" kicker="Features" title="Key Features" className="iv-features">
          <Reveal>
            <Features cs={cs} look="table" />
          </Reveal>
        </Row>
      )}

      {/* ── Process: four rising columns ──────────────────────────────── */}
      <Row id="process" kicker="Process" title="Design Process" className="iv-process">
        <Bars steps={detail.process} />
      </Row>

      {cs && (
        <>
          <Row id="structure" kicker="Structure" title="Information Architecture" className="iv-structure">
            <Reveal className="st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </Reveal>
          </Row>
          <Row id="system" kicker="System" title="Design System" className="iv-system">
            <Reveal>
              <Palette cs={cs} />
            </Reveal>
          </Row>
        </>
      )}

      {/* ── Outcome: a panel in the primary blue ──────────────────────── */}
      <section className="iv-outcome pd-wrap" id="outcome">
        <div className="iv-panel">
          <div className="iv-panel__inner">
            <Reveal className="iv-row__side">
              <Kicker>The Impact</Kicker>
              <Trace className="iv-panel__trace" still />
            </Reveal>
            <div className="iv-row__main">
              <Reveal>
                <h2 className="iv-title">
                  <MaskWords text="Outcome" />
                </h2>
                <p className="iv-outcome__text">{detail.outcome}</p>
                <div className="iv-outcome__foot">
                  <LiveStatus detail={detail} />
                  <LiveCta detail={detail} />
                </div>
              </Reveal>
              {cs && <Impact cs={cs} className="iv-impact" />}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
