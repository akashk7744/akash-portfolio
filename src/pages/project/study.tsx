import type { CSSProperties, ReactNode } from 'react';
import type { CaseStudy } from '@/types';
import { Eyebrow, MaskWords, Reveal } from './shared';
import { pad2 } from './utils';
import './study.css';

/* ────────────────────────────────────────────────────────────────────────────
   The case-study chapters added to every project: overview and role, goals,
   discovery, audience, structure, design system, features, screen notes and
   impact.

   These are building blocks, not a template. Each case decides where they sit,
   which are grouped, and which look they take (`look` props, and its own
   stylesheet under its own prefix), so the long-form story runs through each
   composition in that page's own order and rhythm. All text comes from
   src/data/caseStudies.ts.
   ──────────────────────────────────────────────────────────────────────────── */

/* ── Frame ─────────────────────────────────────────────────────────────── */

/**
 * A titled band. `split` holds the heading in a sticky column beside the
 * content; `stack` sets it above. Cases that already have a heading idiom for
 * a chapter use the body parts below inside their own markup instead.
 */
export function StudySection({
  id,
  label,
  title,
  lede,
  layout = 'split',
  className,
  children,
}: {
  id?: string;
  label: string;
  title: string;
  lede?: string;
  layout?: 'split' | 'stack';
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`st st--${layout} pd-wrap ${className ?? ''}`}>
      <header className="st__head">
        <Eyebrow>{label}</Eyebrow>
        <h2 className="st__title">
          <MaskWords text={title} />
        </h2>
        {lede && <p className="st__lede">{lede}</p>}
      </header>
      <div className="st__body">{children}</div>
    </section>
  );
}

/** A heading inside a band, for chapters that share one. Carries the anchor. */
export function StudySub({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 className="st-sub" id={id}>
      {children}
    </h3>
  );
}

/* ── 01 · 02  Overview and role ────────────────────────────────────────── */

export function Overview({ cs }: { cs: CaseStudy }) {
  return (
    <div className="st-overview">
      <p className="st-overview__text">{cs.overview}</p>
      <dl className="st-context">
        {cs.context.map((c) => (
          <div className="st-context__row" key={c.label}>
            <dt>{c.label}</dt>
            <dd>{c.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Role({ cs }: { cs: CaseStudy }) {
  return (
    <div className="st-role">
      <p className="st-role__summary">{cs.role.summary}</p>
      <ul className="st-ticks">
        {cs.role.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

/* ── 03  Problems, inside each case's own challenge section ────────────── */

export function Problems({ cs, className }: { cs: CaseStudy; className?: string }) {
  return (
    <div className={`st-problems ${className ?? ''}`}>
      <p className="st-kicker">What that meant in practice</p>
      <ol className="st-numbered">
        {cs.problems.map((p, i) => (
          <li key={p}>
            <span className="st-numbered__n" aria-hidden="true">
              {pad2(i + 1)}
            </span>
            <span>{p}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── 04  Goals ─────────────────────────────────────────────────────────── */

export function Goals({ cs }: { cs: CaseStudy }) {
  return (
    <div className="st-goals">
      <div className="st-goals__col">
        <p className="st-kicker">For the people using it</p>
        <ul className="st-ticks">
          {cs.goals.users.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </div>
      <div className="st-goals__col">
        <p className="st-kicker">For the product</p>
        <ul className="st-ticks">
          {cs.goals.product.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── 05  Discovery ─────────────────────────────────────────────────────── */

export function Discovery({ cs }: { cs: CaseStudy }) {
  return (
    <ul className="st-notes">
      {cs.discovery.map((n) => (
        <li className="st-note" key={n.label}>
          <p className="st-note__label">{n.label}</p>
          <p className="st-note__text">{n.text}</p>
          {n.source && <p className="st-note__source">Source: {n.source}</p>}
        </li>
      ))}
    </ul>
  );
}

/* ── 06  Audience ──────────────────────────────────────────────────────── */

export function Audience({ cs }: { cs: CaseStudy }) {
  return (
    <dl className="st-audience">
      {cs.audience.map((a) => (
        <div className="st-audience__row" key={a.name}>
          <dt>{a.name}</dt>
          <dd>{a.need}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── 08  Structure and flows ───────────────────────────────────────────── */

const KIND_LABEL = {
  tabs: 'Bottom tab bar, as shipped',
  sidebar: 'Sidebar navigation, as shipped',
  modules: 'Main spaces',
} as const;

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

type Node = CaseStudy['structure']['nodes'][number];

/** One destination: its place in the navigation, its name, and what it holds. */
function NavCard({ node, index }: { node: Node; index: number }) {
  const count = node.children?.length ?? 0;
  return (
    <div className={`st-nav__card ${count ? '' : 'is-leaf'}`}>
      <p className="st-nav__head">
        <span className="st-nav__i" aria-hidden="true">
          {pad2(index + 1)}
        </span>
        <span className="st-nav__label">{node.label}</span>
        {count > 0 && <span className="st-nav__count">{count}</span>}
      </p>
      {node.children && (
        <ul className="st-nav__items" aria-label={`In ${node.label}`}>
          {node.children.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * The navigation drawn the way the product presents it. A phone app's tabs
 * (or a game's main spaces) hang from the app as a row of cards, each holding
 * what lives inside it. A web app's sidebar is drawn as a sidebar, in its own
 * order, with the destinations that open into more set out beside it. Real
 * lists underneath, so a screen reader gets the same map.
 */
export function SiteMap({ cs }: { cs: CaseStudy }) {
  const { root, kind, nodes, extras } = cs.structure;
  const rail = kind === 'sidebar';
  const inside = nodes.reduce((sum, n) => sum + (n.children?.length ?? 0), 0);
  const deep = nodes.map((n, i) => ({ n, i })).filter(({ n }) => n.children?.length);

  return (
    <figure
      className={`st-nav st-nav--${rail ? 'rail' : 'tree'} st-nav--${kind} st-nav--fan-${nodes.length <= 3 ? 's' : nodes.length === 4 ? 'm' : 'l'}`}
    >
      <figcaption className="st-nav__caption">
        <span className="st-kicker">{KIND_LABEL[kind]}</span>
        <span className="st-nav__summary">
          {plural(nodes.length, 'destination')}
          {inside > 0 && ` · ${plural(inside, 'section')} inside`}
        </span>
      </figcaption>

      {rail ? (
        <div className="st-nav__railwrap">
          <div className="st-nav__sidebar">
            <p className="st-nav__brand">{root}</p>
            <ol className="st-nav__menu" aria-label={`${root} sidebar, in order`}>
              {nodes.map((n, i) => (
                <li key={n.label} className={i === 0 ? 'is-current' : undefined}>
                  <span className="st-nav__i" aria-hidden="true">
                    {pad2(i + 1)}
                  </span>
                  {n.label}
                  {n.children && <span className="st-nav__more" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          </div>
          {deep.length > 0 && (
            <ul className="st-nav__details" aria-label="Destinations with sections inside">
              {deep.map(({ n, i }) => (
                <li key={n.label}>
                  <NavCard node={n} index={i} />
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <>
          <p className="st-nav__root">
            <span className="st-nav__app">{root}</span>
          </p>
          <ol
            className="st-nav__nodes"
            style={{ '--n': Math.min(nodes.length, 5) } as CSSProperties}
          >
            {nodes.map((n, i) => (
              <li className="st-nav__node" key={n.label}>
                <NavCard node={n} index={i} />
              </li>
            ))}
          </ol>
        </>
      )}

      {extras && extras.length > 0 && (
        <div className="st-nav__extras">
          <p className="st-nav__extras-label">Outside the main navigation</p>
          <ul>
            {extras.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}
    </figure>
  );
}

/**
 * Each journey as a stepper: a card per flow, numbered stops on one track,
 * the first marked as where it starts and the last as what it reaches.
 * Across on wide screens, down on narrow ones.
 */
export function Flows({ cs }: { cs: CaseStudy }) {
  return (
    <div className="st-journeys">
      {cs.structure.flows.map((flow, f) => (
        <figure className="st-journey" key={flow.name}>
          <figcaption className="st-journey__head">
            <span className="st-journey__tag">Journey {pad2(f + 1)}</span>
            <span className="st-journey__name">{flow.name}</span>
            <span className="st-journey__meta">{plural(flow.steps.length, 'step')}</span>
          </figcaption>
          <ol
            className="st-journey__steps"
            style={{ '--steps': flow.steps.length } as CSSProperties}
          >
            {flow.steps.map((step, i) => {
              const end = i === flow.steps.length - 1;
              return (
                <li
                  key={step}
                  className={`st-journey__step ${i === 0 ? 'is-start' : ''} ${end ? 'is-end' : ''}`}
                >
                  <span className="st-journey__dot" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="st-journey__text">
                    {(i === 0 || end) && (
                      <span className="st-journey__mark">{i === 0 ? 'Start' : 'Goal'}</span>
                    )}
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </figure>
      ))}
    </div>
  );
}

/* ── 09  Design system ─────────────────────────────────────────────────── */

export function Palette({ cs }: { cs: CaseStudy }) {
  const { colors, colorSource, type, patterns } = cs.system;
  return (
    <div className="st-system">
      <div className="st-system__colors">
        <ul className="st-swatches" aria-label="Colour palette">
          {colors.map((c) => (
            <li className="st-swatch" key={c.hex + c.name}>
              <span className="st-swatch__chip" style={{ background: c.hex }} aria-hidden="true" />
              <span className="st-swatch__name">{c.name}</span>
              <code className="st-swatch__hex">{c.hex}</code>
              <span className="st-swatch__role">{c.role}</span>
            </li>
          ))}
        </ul>
        <p className="st-note__source">{colorSource}</p>
      </div>
      {type && (
        <dl className="st-type">
          {type.map((t) => (
            <div className="st-type__row" key={t.family}>
              <dt>{t.family}</dt>
              <dd>{t.use}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="st-system__patterns">
        <p className="st-kicker">Patterns in the interface</p>
        <ul className="st-ticks">
          {patterns.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── 10  Features ──────────────────────────────────────────────────────── */

export function Features({ cs, look = 'rows' }: { cs: CaseStudy; look?: 'rows' | 'cards' | 'table' }) {
  if (look === 'table') {
    return (
      <div className="st-ftable-wrap">
        <table className="st-ftable">
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">Problem</th>
              <th scope="col">Solution</th>
              <th scope="col">Benefit</th>
            </tr>
          </thead>
          <tbody>
            {cs.features.map((f, i) => (
              <tr key={f.name}>
                <th scope="row">
                  <span className="st-feature__n" aria-hidden="true">
                    {pad2(i + 1)}
                  </span>
                  {f.name}
                </th>
                <td data-label="Problem">{f.problem}</td>
                <td data-label="Solution">{f.solution}</td>
                <td data-label="Benefit">{f.benefit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div
      className={`st-features st-features--${look}`}
      /* three across only when they fill the row; otherwise two, never an orphan */
      style={{ '--st-cols': cs.features.length % 3 === 0 ? 3 : 2 } as CSSProperties}
    >
      {cs.features.map((f, i) => (
        <Reveal as="article" className="st-feature" key={f.name} delay={look === 'cards' ? (i % 2) * 0.08 : 0}>
          <h3 className="st-feature__name">
            <span className="st-feature__n" aria-hidden="true">
              {pad2(i + 1)}
            </span>
            {f.name}
          </h3>
          <dl className="st-feature__dl">
            <div>
              <dt>Problem</dt>
              <dd>{f.problem}</dd>
            </div>
            <div>
              <dt>Solution</dt>
              <dd>{f.solution}</dd>
            </div>
            <div>
              <dt>Benefit</dt>
              <dd>{f.benefit}</dd>
            </div>
          </dl>
        </Reveal>
      ))}
    </div>
  );
}

/* ── 11  Screen notes, beside each case's own gallery ──────────────────── */

/** What each screenshot shows, each line opening that screen in the viewer. */
export function ScreenNotes({
  cs,
  open,
  className,
}: {
  cs: CaseStudy;
  open: (i: number) => void;
  className?: string;
}) {
  if (!cs.captions?.length) return null;
  return (
    <div className={`st-screens ${className ?? ''}`}>
      <p className="st-kicker">Screen by screen</p>
      <ol className="st-screens__list">
        {cs.captions.map((c, i) => (
          <li key={c}>
            <button type="button" className="st-screens__btn" onClick={() => open(i)} data-cursor>
              <span className="st-screens__n" aria-hidden="true">
                {pad2(i + 1)}
              </span>
              <span>{c}</span>
              <span className="pd-sr">, open full size</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── 12  Impact, learnings and next steps, inside each case's outcome ──── */

export function Impact({ cs, className }: { cs: CaseStudy; className?: string }) {
  return (
    <div className={`st-impact ${className ?? ''}`}>
      {cs.impact.length > 0 && (
        <ul className="st-impact__facts">
          {cs.impact.map((f) => (
            <li className="st-impact__fact" key={f.label}>
              <span className="st-impact__value">{f.value}</span>
              <span className="st-impact__label">{f.label}</span>
              <span className="st-note__source">{f.source}</span>
            </li>
          ))}
        </ul>
      )}
      {cs.quotes && cs.quotes.length > 0 && (
        <div className="st-quotes">
          {cs.quotes.map((q) => (
            <figure className="st-quote" key={q.cite}>
              <blockquote>
                <p>“{q.text}”</p>
              </blockquote>
              <figcaption>{q.cite}</figcaption>
            </figure>
          ))}
        </div>
      )}
      <div className="st-impact__cols">
        <div>
          <p className="st-kicker">Learnings</p>
          <ul className="st-ticks">
            {cs.learnings.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="st-kicker">Next steps</p>
          <ul className="st-ticks st-ticks--open">
            {cs.next.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
