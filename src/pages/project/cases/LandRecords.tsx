import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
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
  StudySub,
} from '../study';
import './LandRecords.css';

/* LandRecords.ai - "topographic survey".

   A web GIS platform with nothing to screenshot, so the page is drawn as a
   map. The hero is a contour field with one pin on its summit: the product's
   wordmark rides the pin as its badge, the name is the callout a leader line
   ties to it, and the facts sit in the map's legend. Below, every chapter is
   a labelled feature - a drop pin and a leader into its title - the brief is
   two callouts on the terrain, and the four process steps are the vertices of
   a parcel being plotted, its boundary drawing itself as it is read. */

export default function LandRecords({ detail, back, issue }: CaseProps) {
  const cs = detail.caseStudy;
  const legend = [
    ...factsOf(detail),
    { label: 'Year', value: detail.year },
    { label: 'Project', value: `${issue} of ${pad2(PROJECTS.length)}` },
  ];

  return (
    <>
      {/* ── The map: a pin on the summit, its callout, the legend ───────── */}
      <section className="lr-terrain lr-hero" id="overview">
        <div className="pd-wrap lr-hero__inner">
          <Enter className="lr-hero__back">
            <BackLink back={back} />
          </Enter>

          <div className="lr-locator">
            <div className="lr-site">
              <Contours field="site" className="lr-site__terrain" />
              <span className="lr-site__ring" aria-hidden="true" />
              <span className="lr-site__point" aria-hidden="true" />
              <div className="lr-pin">
                <Enter className="lr-pin__drop" delay={0.2} y={-24}>
                  <span className="lr-pin__badge">
                    <span className="lr-glyph lr-glyph--light" aria-hidden="true" />
                    <Mark detail={detail} className="lr-pin__mark" priority />
                  </span>
                </Enter>
              </div>
            </div>

            <span className="lr-locator__leader" aria-hidden="true" />

            <Enter className="lr-callout-label" delay={0.08}>
              <h1 className="lr-hero__title">
                <MaskWords text={detail.title} delay={0.14} />
              </h1>
              <p className="lr-hero__type">{detail.category}</p>
            </Enter>
          </div>

          <Enter className="lr-legend" delay={0.3} y={24}>
            <p className="lr-legend__cap">
              <span>Legend</span>
              <span className="lr-scalebar" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </span>
            </p>
            <div className="lr-legend__body">
              <div className="lr-legend__lede">
                <p className="lr-hero__desc">{detail.heroDesc}</p>
                <LiveCta detail={detail} />
              </div>
              <dl className="lr-keys">
                {legend.map((f, i) => (
                  <div className="lr-keys__row" key={f.label}>
                    <span className={`lr-key lr-key--${i % 6}`} aria-hidden="true" />
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Enter>
        </div>
      </section>

      {/* ── Overview, with my part in it as an inset ──────────────────── */}
      {cs && (
        <section className="lr-sec pd-wrap" id="role">
          <Head kicker="Overview & Role" title="The lay of the land" />
          <div className="lr-role">
            <Reveal>
              <Overview cs={cs} />
            </Reveal>
            <Reveal className="lr-inset" delay={0.08}>
              <StudySub>My role</StudySub>
              <Role cs={cs} />
            </Reveal>
          </div>
        </section>
      )}

      {/* ── The brief: two callouts on the terrain ────────────────────── */}
      <div className="lr-terrain lr-band lr-brief">
        <Contours field="band" className="lr-band__terrain" />
        <div className="pd-wrap lr-brief__grid">
          <Reveal as="article" className="lr-note lr-note--problem">
            <span id="challenge" className="lr-anchor" />
            <span className="lr-note__leader" aria-hidden="true" />
            <Head kicker="The Problem" title="Challenge" />
            <FadeWords text={detail.challenge} className="lr-note__text" />
          </Reveal>
          <Reveal as="article" className="lr-note lr-note--solution" delay={0.1}>
            <span id="approach" className="lr-anchor" />
            <span className="lr-note__leader" aria-hidden="true" />
            <Head kicker="The Solution" title="Approach" />
            <FadeWords text={detail.approach} className="lr-note__text" />
          </Reveal>
        </div>
      </div>

      {cs && (
        <>
          {/* ── What the challenge meant, and what we set out to do ───── */}
          <Split
            id="problems"
            kicker="The Problem, in Detail"
            title="Problems"
            className="lr-problems"
          >
            <Problems cs={cs} />
          </Split>

          <Split id="goals" kicker="Project Goals" title="Goals" className="lr-goals">
            <Goals cs={cs} />
          </Split>

          {/* ── What informed it, and who it serves, side by side ──────── */}
          <div className="pd-wrap lr-pair">
            <section className="lr-sec lr-research" id="research">
              <Head kicker="Research & Discovery" title="Discovery" />
              <Reveal>
                <Discovery cs={cs} />
              </Reveal>
            </section>
            <section className="lr-sec lr-audience" id="audience">
              <Head kicker="Target Audience" title="Audience" />
              <Reveal>
                <Audience cs={cs} />
              </Reveal>
            </section>
          </div>
        </>
      )}

      {/* ── The process, plotted as a parcel ──────────────────────────── */}
      <section className="lr-sec pd-wrap" id="process">
        <Head kicker="Design Process" title="How we got there" />
        <Plot steps={detail.process} />
      </section>

      {cs && (
        <>
          <section className="lr-sec pd-wrap lr-features" id="features">
            <Head kicker="Key Features" title="What the tools do" />
            <Reveal>
              <Features cs={cs} look="table" />
            </Reveal>
          </section>

          <section className="lr-sec pd-wrap lr-structure" id="structure">
            <Head kicker="Information Architecture" title="The lie of the land" />
            <div className="st-structure">
              <SiteMap cs={cs} />
              <Flows cs={cs} />
            </div>
          </section>

          <Split id="system" kicker="Design System" title="Map colours" className="lr-system">
            <Palette cs={cs} />
          </Split>
        </>
      )}

      {/* ── Outcome: the legend box on the terrain ────────────────────── */}
      <section className="lr-terrain lr-band lr-outcome" id="outcome">
        <Contours field="band" className="lr-band__terrain lr-band__terrain--flip" />
        <div className="pd-wrap">
          <Reveal className="lr-neat">
            <div className="lr-neat__grid">
              <div>
                <Head kicker="The Impact" title="Outcome" />
                <FadeWords text={detail.outcome} className="lr-outcome__text" />
              </div>
              <div className="lr-outcome__status">
                <dl className="lr-outcome__keys">
                  <div>
                    <dt>Status</dt>
                    <dd>
                      <LiveStatus detail={detail} />
                    </dd>
                  </div>
                  <div>
                    <dt>Made with</dt>
                    <dd>
                      <ToolTags tools={detail.tools} />
                    </dd>
                  </div>
                </dl>
                <LiveCta detail={detail} />
              </div>
            </div>
            {cs && <Impact cs={cs} className="lr-impact" />}
          </Reveal>
        </div>
      </section>
    </>
  );
}

/* ── Heading idiom ─────────────────────────────────────────────────────── */

/** A labelled feature: the kicker, then a drop pin with a leader into the title. */
function Head({ kicker, title }: { kicker: string; title: string }) {
  return (
    <Reveal className="lr-head" y={16}>
      <p className="lr-head__kicker">{kicker}</p>
      <h2 className="lr-head__title">
        <span className="lr-head__mark" aria-hidden="true">
          <span className="lr-glyph" />
          <span className="lr-head__leader" />
        </span>
        <MaskWords text={title} />
      </h2>
    </Reveal>
  );
}

/** A chapter with its head in the left column and its body in the right. */
function Split({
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
    <section className={`lr-sec lr-split pd-wrap ${className ?? ''}`} id={id}>
      <Head kicker={kicker} title={title} />
      <Reveal className="lr-split__body" delay={0.06}>
        {children}
      </Reveal>
    </section>
  );
}

/* ── The process as a parcel being plotted ─────────────────────────────── */

/* Corners of the parcel as fractions of the stage, clockwise from top left:
   just outside the four labels, a little off square, as a surveyed boundary
   is. The steps are plotted in reading order around it. */
const VERTICES: [number, number][] = [
  [0.03, 0.08],
  [0.965, 0.035],
  [0.982, 0.93],
  [0.018, 0.965],
];

function Plot({ steps }: { steps: { title: string; desc: string }[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start 85%', 'end 70%'] });
  const draw = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const fill = useTransform(draw, [0.8, 1], [0, 1]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pts = box ? VERTICES.map(([x, y]) => [x * box.w, y * box.h] as const) : [];
  const d = pts.length
    ? `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`
    : '';

  return (
    <div className="lr-plot" ref={stage}>
      {box && (
        <svg
          className="lr-plot__svg"
          viewBox={`0 0 ${box.w} ${box.h}`}
          width={box.w}
          height={box.h}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <pattern
              id="lr-hatch"
              width="14"
              height="14"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="14" className="lr-plot__hatch" />
            </pattern>
          </defs>
          <motion.path d={d} className="lr-plot__area" style={{ opacity: reduce ? 1 : fill }} />
          <path d={d} className="lr-plot__guide" />
          <motion.path d={d} className="lr-plot__edge" style={{ pathLength: reduce ? 1 : draw }} />
        </svg>
      )}
      {/* On a phone the parcel unfolds into a traverse: one line down the
          vertices, drawn by the same progress. */}
      <span className="lr-plot__line" aria-hidden="true">
        <motion.span
          className="lr-plot__fill"
          style={{ '--draw': reduce ? 1 : draw } as unknown as MotionStyle}
        />
      </span>
      <ol className="lr-plot__steps">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className={`lr-vertex lr-vertex--${i}`}
            style={
              {
                '--vx': VERTICES[i % 4][0],
                '--vy': VERTICES[i % 4][1],
              } as CSSProperties
            }
          >
            <span className="lr-vertex__mark" aria-hidden="true">
              {pad2(i + 1)}
            </span>
            <Reveal className="lr-vertex__label" delay={i * 0.08} y={16}>
              <h3 className="lr-vertex__title">{step.title}</h3>
              <p className="lr-vertex__desc">{step.desc}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── Contours ──────────────────────────────────────────────────────────── */

/* Decorative terrain, traced once from a few smooth hills with marching
   squares, so the lines nest and never cross the way drawn rings would. Each
   level is joined into runs and smoothed through its midpoints; every fifth
   is an index contour, drawn a little heavier. No heights are labelled: it is
   texture, not data. */

type Hill = readonly [x: number, y: number, height: number, rx: number, ry: number];
interface Field {
  w: number;
  h: number;
  levels: number;
  hills: Hill[];
}

const FIELDS: Record<'site' | 'band', Field> = {
  /* The pin stands on the summit at the centre. */
  site: {
    w: 1600,
    h: 1000,
    levels: 17,
    hills: [
      [800, 500, 1, 300, 230],
      [250, 230, 0.62, 260, 190],
      [1360, 790, 0.7, 300, 220],
      [1290, 170, 0.42, 230, 160],
      [380, 860, 0.5, 280, 170],
      [1040, 640, -0.18, 160, 120],
    ],
  },
  /* Hills off to the corners, so text in the middle sits on gentle ground. */
  band: {
    w: 1600,
    h: 700,
    levels: 13,
    hills: [
      [120, 600, 0.95, 330, 250],
      [1480, 110, 1, 330, 240],
      [860, 380, 0.45, 280, 160],
      [560, 40, 0.38, 220, 140],
      [1260, 660, 0.4, 240, 150],
    ],
  },
};

const traced = new Map<string, { minor: string; index: string }>();

function trace(name: 'site' | 'band') {
  const cached = traced.get(name);
  if (cached) return cached;
  const { w, h, levels, hills } = FIELDS[name];
  const S = 25;
  const nx = Math.round(w / S) + 1;
  const ny = Math.round(h / S) + 1;
  const z = new Float64Array(nx * ny);
  let max = 0;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = i * S;
      const y = j * S;
      let v = 0.05 * Math.sin(x / 95 + y / 160) * Math.cos(y / 120 - x / 240);
      for (const [hx, hy, hh, rx, ry] of hills) {
        v += hh * Math.exp(-(((x - hx) / rx) ** 2) - ((y - hy) / ry) ** 2);
      }
      z[j * nx + i] = v;
      if (v > max) max = v;
    }
  }

  const at = (i: number, j: number) => z[j * nx + i];
  const minor: string[] = [];
  const index: string[] = [];
  const r = (n: number) => Math.round(n * 10) / 10;

  for (let k = 1; k <= levels; k++) {
    const L = (k / (levels + 1)) * max;
    /* Edge keys: 2 * vertex index, +0 for the edge running right, +1 down. */
    const pos = new Map<number, [number, number]>();
    const adj = new Map<number, number[]>();
    const point = (key: number) => {
      let p = pos.get(key);
      if (p) return p;
      const v = key >> 1;
      const i = v % nx;
      const j = (v - i) / nx;
      const down = key & 1;
      const a = at(i, j);
      const b = down ? at(i, j + 1) : at(i + 1, j);
      const t = (L - a) / (b - a);
      p = down ? [i * S, (j + t) * S] : [(i + t) * S, j * S];
      pos.set(key, p);
      return p;
    };
    const link = (a: number, b: number) => {
      point(a);
      point(b);
      (adj.get(a) ?? adj.set(a, []).get(a)!).push(b);
      (adj.get(b) ?? adj.set(b, []).get(b)!).push(a);
    };

    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = at(i, j);
        const b = at(i + 1, j);
        const c = at(i + 1, j + 1);
        const d = at(i, j + 1);
        const T = (j * nx + i) * 2;
        const B = ((j + 1) * nx + i) * 2;
        const Lf = (j * nx + i) * 2 + 1;
        const R = (j * nx + i + 1) * 2 + 1;
        const cross: number[] = [];
        if (a > L !== b > L) cross.push(T);
        if (b > L !== c > L) cross.push(R);
        if (c > L !== d > L) cross.push(B);
        if (d > L !== a > L) cross.push(Lf);
        if (cross.length === 2) link(cross[0], cross[1]);
        else if (cross.length === 4) {
          const m = (a + b + c + d) / 4;
          if (a > L === m > L) {
            link(T, R);
            link(B, Lf);
          } else {
            link(Lf, T);
            link(R, B);
          }
        }
      }
    }

    /* Walk the links into runs: open ones from their loose ends first. */
    const seen = new Set<number>();
    const starts = [...adj.keys()].sort((p, q) => adj.get(p)!.length - adj.get(q)!.length);
    const out = k % 5 === 0 ? index : minor;
    for (const start of starts) {
      if (seen.has(start)) continue;
      const run = [start];
      seen.add(start);
      let cur = start;
      for (;;) {
        const next = adj.get(cur)!.find((n) => !seen.has(n));
        if (next === undefined) break;
        run.push(next);
        seen.add(next);
        cur = next;
      }
      if (run.length < 3) continue;
      const closed = adj.get(cur)!.includes(start);
      const p = run.map(point);
      const mid = (u: [number, number], v: [number, number]) =>
        `${r((u[0] + v[0]) / 2)} ${r((u[1] + v[1]) / 2)}`;
      let s: string;
      if (closed) {
        s = `M${mid(p[p.length - 1], p[0])}`;
        for (let n = 0; n < p.length; n++)
          s += `Q${r(p[n][0])} ${r(p[n][1])} ${mid(p[n], p[(n + 1) % p.length])}`;
        s += 'Z';
      } else {
        s = `M${r(p[0][0])} ${r(p[0][1])}`;
        for (let n = 1; n < p.length - 1; n++)
          s += `Q${r(p[n][0])} ${r(p[n][1])} ${mid(p[n], p[n + 1])}`;
        s += `L${r(p[p.length - 1][0])} ${r(p[p.length - 1][1])}`;
      }
      out.push(s);
    }
  }

  const result = { minor: minor.join(''), index: index.join('') };
  traced.set(name, result);
  return result;
}

function Contours({ field, className }: { field: 'site' | 'band'; className?: string }) {
  const { w, h } = FIELDS[field];
  const { minor, index } = trace(field);
  return (
    <svg
      className={`lr-contours ${className ?? ''}`}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <path className="lr-contours__minor" d={minor} />
      <path className="lr-contours__index" d={index} />
    </svg>
  );
}
