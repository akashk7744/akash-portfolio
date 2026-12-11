import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarRange,
  Globe,
  Monitor,
  Scan,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Tag,
  UserRound,
} from 'lucide-react';
import { PROJECT_DETAILS } from '@/data/projectDetails';
import { PROJECTS } from '@/data/projects';
import { useCardOrigin, type CardReturn } from '@/hooks/useCardReturn';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { observeReveal } from '@/hooks/useReveal';
import Footer from '@/components/Footer';
import Lightbox from '@/components/Lightbox';
import './ProjectDetail.css';

/* The page speaks one motion language: expo-out for everything that enters,
   a soft spring for anything that tracks the pointer or the scrollbar. */
const EASE = [0.16, 1, 0.3, 1] as const;
const SOFT_SPRING = { stiffness: 110, damping: 22, mass: 0.6 } as const;
const SCRUB_SPRING = { stiffness: 140, damping: 30, mass: 0.4 } as const;

const WIDE = '(min-width: 1280px)';

/* Chapter rail geometry, in px: the arc's radius, how much of a circle it
   spans (degrees), and the square hit target centred on each dot. */
const RAIL_R = 64;
const RAIL_SPAN = 150;
const RAIL_HIT = 26;

type Detail = (typeof PROJECT_DETAILS)[string];

/* ────────────────────────────────────────────────────────────────────────────
   Text primitives
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * Words rise out of a clipped line box - the page's signature entrance, used
 * only on the two headlines that deserve it. The rendered words are hidden from
 * assistive tech and the intact string is restored via aria-label, so splitting
 * never reaches the accessibility tree.
 */
function MaskWords({
  text,
  className,
  delay = 0,
  stagger = 0.055,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  /* The observer watches the unclipped wrapper, never the words themselves.
     Each word parks a full line below its own overflow-hidden box, and an
     IntersectionObserver clips against that ancestor - so a whileInView bound
     to the word sees a ratio of zero, waits forever, and the headline simply
     never arrives. */
  const inView = useInView(ref, { once: true, amount: 0.3 });

  if (reduce) return <span className={className}>{text}</span>;

  return (
    <span ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <span className="pd-word" key={`${word}-${i}`} aria-hidden="true">
          <motion.span
            className="pd-word__inner"
            initial={{ y: '115%' }}
            animate={inView ? { y: '0%' } : { y: '115%' }}
            transition={{ duration: 1, ease: EASE, delay: delay + i * stagger }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/**
 * Long-form reveal: words brighten in sequence as the block enters. Opacity only
 * - a per-word blur or transform on a 60-word paragraph is what turns a reveal
 * into a stutter. The words are plain spans: one shared observer marks the
 * paragraph once, and a CSS transition staggered by each word's --i does the
 * rest, so a paragraph costs one observed element instead of a component and
 * an observer per word.
 */
function FadeWords({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    return observeReveal(el);
  }, [reduce]);

  if (reduce) return <p className={className}>{text}</p>;

  return (
    <p ref={ref} className={`pd-fadewords ${className ?? ''}`} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <span
          className="pd-fadeword"
          key={`${word}-${i}`}
          aria-hidden="true"
          style={{ '--i': i } as React.CSSProperties}
        >
          {word}{' '}
        </span>
      ))}
    </p>
  );
}

/** Fade-and-lift entrance for whole blocks. No blur: animating `filter`
    repaints the block's text on every frame, where opacity and y composite. */
function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? undefined : { opacity: 0, y }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="pd-eyebrow">
      <span className="pd-eyebrow__line" aria-hidden="true" />
      {children}
    </p>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Chapter rail - reading progress + anchor navigation
   ──────────────────────────────────────────────────────────────────────────── */

interface Chapter {
  id: string;
  label: string;
}

function ChapterRail({ chapters }: { chapters: Chapter[] }) {
  const [active, setActive] = useState(chapters[0]?.id ?? '');
  const [atFooter, setAtFooter] = useState(false);
  const wide = useMediaQuery(WIDE);

  /* The footer is dark; a rail of ink-coloured dots would vanish into it. */
  useEffect(() => {
    if (!wide) return;
    const footer = document.getElementById('footer');
    if (!footer) return;
    const io = new IntersectionObserver((entries) => setAtFooter(entries[0].isIntersecting), {
      rootMargin: '-30% 0px 0px 0px',
    });
    io.observe(footer);
    return () => io.disconnect();
  }, [wide]);

  useEffect(() => {
    if (!wide) return;
    const els = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    /* A band across the middle of the viewport decides which chapter is being
       read, so the marker changes at the point the eye is actually looking. */
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-42% 0px -42% 0px', threshold: [0, 0.2, 0.6, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [chapters, wide]);

  const jump = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    // 80px clears the fixed nav
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  if (!wide) return null;

  /* The chapters sit on a half-circle arc that bulges in from the screen edge,
     evenly spaced along it, with a thin track drawn through them that fills to
     the chapter being read - so the rail doubles as a progress meter. Every
     position comes from the chapter count, so any case study gets an even arc. */
  const n = chapters.length;
  const activeIndex = Math.max(0, chapters.findIndex((c) => c.id === active));
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const half = RAIL_SPAN / 2;
  const angleAt = (i: number) => (n > 1 ? -half + (RAIL_SPAN * i) / (n - 1) : 0);
  const width = RAIL_R + RAIL_HIT;
  const height = Math.ceil(2 * RAIL_R * Math.sin(toRad(half))) + RAIL_HIT;
  const cx = width - RAIL_HIT / 2;
  const cy = height / 2;
  const at = (deg: number) => ({
    x: cx - RAIL_R * Math.cos(toRad(deg)),
    y: cy + RAIL_R * Math.sin(toRad(deg)),
  });
  const start = at(-half);
  const end = at(half);
  // sweep 0: from the top round through the left to the bottom
  const arc = `M ${start.x} ${start.y} A ${RAIL_R} ${RAIL_R} 0 0 0 ${end.x} ${end.y}`;
  const progress = n > 1 ? activeIndex / (n - 1) : 1;

  return (
    <nav
      className={`pd-rail ${atFooter ? 'is-hidden' : ''}`}
      aria-label="Case study sections"
      style={{ width, height }}
    >
      <svg className="pd-rail__arc" width={width} height={height} aria-hidden="true">
        <path className="pd-rail__track" d={arc} pathLength={1} />
        <path
          className="pd-rail__fill"
          d={arc}
          pathLength={1}
          style={{ strokeDashoffset: 1 - progress }}
        />
      </svg>
      <ul>
        {chapters.map((c, i) => {
          const p = at(angleAt(i));
          return (
            <li key={c.id} style={{ left: p.x - RAIL_HIT / 2, top: p.y - RAIL_HIT / 2 }}>
              <button
                type="button"
                className={`pd-rail__item ${active === c.id ? 'is-active' : ''} ${
                  i < activeIndex ? 'is-read' : ''
                }`}
                onClick={() => jump(c.id)}
                aria-current={active === c.id ? 'true' : undefined}
                data-cursor
              >
                <span className="pd-rail__dot" aria-hidden="true" />
                <span className="pd-rail__label">{c.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Hero
   ──────────────────────────────────────────────────────────────────────────── */

interface BackTarget {
  to: string;
  label: string;
  state?: CardReturn;
}

function ProjectHero({ detail, back, index }: { detail: Detail; back: BackTarget; index: string }) {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const glowFrame = useRef(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '32%']);
  const visualY = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const cueFade = useTransform(scrollYProgress, [0, 0.18], [1, 0]);

  /* Card tilt. Pointer position lives in motion values rather than state so the
     tilt never costs a React render. */
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [9, -9]), SOFT_SPRING);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-12, 12]), SOFT_SPRING);

  /* Pointer events fire faster than frames, and framer is writing transforms
     every frame - so measuring here would force a synchronous layout on each
     event. The handler only records coordinates; the single rect read happens
     inside the rAF, at most once per frame. */
  const pointer = useRef({ x: 0, y: 0 });

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      /* Mouse only: on a touchscreen there is no hover to follow, and a finger
         dragging to scroll would otherwise swing the card and the light around. */
      if (reduce || e.pointerType !== 'mouse') return;
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
      if (glowFrame.current) return;
      glowFrame.current = requestAnimationFrame(() => {
        glowFrame.current = 0;
        const el = sectionRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const lx = pointer.current.x - r.left;
        const ly = pointer.current.y - r.top;
        px.set(lx / r.width - 0.5);
        py.set(ly / r.height - 0.5);
        /* The ambient light rides a translate3d fed by two custom properties -
           written straight to the node, so no state and no re-render. */
        el.style.setProperty('--mx', `${lx}px`);
        el.style.setProperty('--my', `${ly}px`);
      });
    },
    [px, py, reduce],
  );

  const onPointerLeave = useCallback(() => {
    px.set(0);
    py.set(0);
  }, [px, py]);

  useEffect(() => () => cancelAnimationFrame(glowFrame.current), []);

  return (
    <section
      className="pd-hero"
      ref={sectionRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <div className="pd-hero__light" aria-hidden="true" />
      <div className="pd-hero__grid" aria-hidden="true" />

      {/* The way out is nav, not copy - it holds its own row above both columns
          so the mark and the project name can sit one directly under the other. */}
      <motion.div className="pd-hero__nav" style={reduce ? undefined : { y: copyY, opacity: fade }}>
        <motion.div
          initial={reduce ? undefined : { opacity: 0, x: -14 }}
          animate={reduce ? undefined : { opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <Link to={back.to} state={back.state} className="pd-back" data-cursor>
            <span className="pd-back__icon" aria-hidden="true">
              <ArrowLeft size={14} strokeWidth={2} />
            </span>
            {back.label}
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        className="pd-hero__copy"
        style={reduce ? undefined : { y: copyY, opacity: fade }}
      >
        {/* The name comes first - it is what the visitor clicked through for.
            The issue number, category and year read as a caption beneath it. */}
        <h1 className="pd-hero__title">
          <MaskWords text={detail.title} delay={0.12} />
        </h1>

        <motion.div
          className="pd-hero__meta"
          initial={reduce ? undefined : { opacity: 0, y: 12 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
        >
          <span className="pd-hero__index">{index}</span>
          <span className="pd-hero__cat">{detail.category}</span>
          <span className="pd-hero__rule" aria-hidden="true" />
          <span className="pd-hero__year">{detail.year}</span>
        </motion.div>

        <motion.p
          className="pd-hero__desc"
          initial={reduce ? undefined : { opacity: 0, y: 20 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.38 }}
        >
          {detail.heroDesc}
        </motion.p>

        {detail.link && (
          <motion.div
            initial={reduce ? undefined : { opacity: 0, y: 20 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.48 }}
          >
            <a
              className="pd-cta"
              href={detail.link}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor
            >
              <span className="pd-cta__fill" aria-hidden="true" />
              <span className="pd-cta__label">{detail.linkLabel ?? 'View Live'}</span>
              <span className="pd-cta__arrow" aria-hidden="true">
                <ArrowUpRight size={16} strokeWidth={2} />
              </span>
            </a>
          </motion.div>
        )}
      </motion.div>

      <motion.div
        className="pd-hero__visual"
        style={reduce ? undefined : { y: visualY, opacity: fade }}
      >
        <motion.div
          className="pd-hero__tilt"
          style={reduce ? undefined : { rotateX, rotateY }}
          initial={reduce ? undefined : { opacity: 0, scale: 0.92, y: 40 }}
          animate={reduce ? undefined : { opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.2 }}
        >
          <span className="pd-hero__halo" aria-hidden="true" />
          <div className={`pd-hero__tile pd-hero__tile--${detail.imageType}`}>
            {/* The mark is the detail page LCP candidate - it sits at the top of the
                hero, so it is fetched eagerly and at high priority rather than
                queued behind the gallery. */}
            <img
              src={detail.image}
              alt={`${detail.title} logo`}
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <span className="pd-hero__plinth" aria-hidden="true" />
        </motion.div>
      </motion.div>

      <motion.p className="pd-hero__cue" style={reduce ? undefined : { opacity: cueFade }}>
        <span>Scroll</span>
        <ArrowDown size={13} strokeWidth={2} aria-hidden="true" />
      </motion.p>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Fact sheet - role, duration and every published statistic
   ──────────────────────────────────────────────────────────────────────────── */

const FACT_GLYPHS: { test: RegExp; icon: ReactNode }[] = [
  { test: /rating|star|score/i, icon: <Star size={15} strokeWidth={1.7} /> },
  {
    test: /ios|android|mobile|app store|google play/i,
    icon: <Smartphone size={15} strokeWidth={1.7} />,
  },
  { test: /web|site|saas|platform/i, icon: <Monitor size={15} strokeWidth={1.7} /> },
  { test: /category|genre/i, icon: <Tag size={15} strokeWidth={1.7} /> },
  { test: /access|physician|security|privacy/i, icon: <ShieldCheck size={15} strokeWidth={1.7} /> },
  { test: /role|designer/i, icon: <UserRound size={15} strokeWidth={1.7} /> },
  { test: /client|company/i, icon: <Building2 size={15} strokeWidth={1.7} /> },
  { test: /duration|timeline|year|scope/i, icon: <CalendarRange size={15} strokeWidth={1.7} /> },
  { test: /market|region|global/i, icon: <Globe size={15} strokeWidth={1.7} /> },
];

function glyphFor(label: string, value: string): ReactNode {
  const haystack = `${label} ${value}`;
  const hit = FACT_GLYPHS.find((g) => g.test.test(haystack));
  return hit ? hit.icon : <Sparkles size={15} strokeWidth={1.7} />;
}

/** Splits "4.8★" into the number to count and the glyph to keep. */
function splitNumeric(value: string) {
  const match = /^(\d+(?:\.\d+)?)(.*)$/.exec(value.trim());
  if (!match) return null;
  const [, num, suffix] = match;
  return {
    target: Number(num),
    decimals: num.includes('.') ? num.split('.')[1].length : 0,
    suffix,
  };
}

function CountUp({ target, decimals }: { target: number; decimals: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, target, {
      duration: 1.4,
      ease: EASE,
      onUpdate: (v) => {
        const node = ref.current?.firstChild;
        /* Writing nodeValue rather than textContent matters: textContent
           replaces the text node, and the cursor watches document.body for
           childList mutations - it would re-scan every hoverable on every
           frame of the count. */
        if (node) node.nodeValue = v.toFixed(decimals);
      },
    });
    return () => controls.stop();
  }, [inView, reduce, target, decimals]);

  return <span ref={ref}>{reduce ? target.toFixed(decimals) : (0).toFixed(decimals)}</span>;
}

function FactCard({ label, value, index }: { label: string; value: string; index: number }) {
  const numeric = splitNumeric(value);
  const cardRef = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();

  /* Glow chases the pointer across the card. Same deal as the hero: coordinates
     on the event, the one rect read on the frame. */
  const pointer = useRef({ x: 0, y: 0 });
  const frame = useRef(0);

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLLIElement>) => {
      if (reduce) return;
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
      if (frame.current) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        const el = cardRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--gx', `${((pointer.current.x - r.left) / r.width) * 100}%`);
        el.style.setProperty('--gy', `${((pointer.current.y - r.top) / r.height) * 100}%`);
      });
    },
    [reduce],
  );

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <motion.li
      ref={cardRef}
      className={`pd-fact ${numeric ? 'pd-fact--stat' : ''}`}
      onPointerMove={onMove}
      initial={reduce ? undefined : { opacity: 0, y: 26 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.8, ease: EASE, delay: index * 0.07 }}
    >
      <span className="pd-fact__glow" aria-hidden="true" />
      <span className="pd-fact__head">
        <span className="pd-fact__icon" aria-hidden="true">
          {glyphFor(label, value)}
        </span>
        <span className="pd-fact__label">{label}</span>
      </span>

      {numeric ? (
        <>
          <span className="pd-fact__value pd-fact__value--num" aria-hidden="true">
            <CountUp target={numeric.target} decimals={numeric.decimals} />
            {numeric.suffix}
          </span>
          <span className="pd-sr">{value}</span>
        </>
      ) : (
        <span className="pd-fact__value">{value}</span>
      )}
    </motion.li>
  );
}

function FactSheet({ facts }: { facts: { label: string; value: string }[] }) {
  return (
    <section className="pd-facts" id="facts">
      <div className="pd-facts__inner">
        <Reveal>
          <Eyebrow>Project Info</Eyebrow>
        </Reveal>
        <ul className="pd-facts__grid">
          {facts.map((f, i) => (
            <FactCard key={f.label} label={f.label} value={f.value} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Narrative - challenge and approach
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * Two-column editorial block. The label column sticks while the prose scrolls
 * past it, and a hairline beside the text draws itself down as you read.
 */
function NarrativeSection({
  id,
  eyebrow,
  title,
  body,
  variant,
  ordinal,
}: {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  variant: 'challenge' | 'approach';
  ordinal: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 78%', 'end 62%'],
  });
  const draw = useSpring(scrollYProgress, SCRUB_SPRING);

  return (
    <section className={`pd-narrative pd-narrative--${variant}`} id={id} ref={ref}>
      <div className="pd-narrative__inner">
        <div className="pd-narrative__aside">
          <div className="pd-narrative__sticky">
            <Reveal>
              <Eyebrow>{eyebrow}</Eyebrow>
              <h2 className="pd-narrative__title">
                <MaskWords text={title} />
              </h2>
            </Reveal>
            <span className="pd-narrative__ordinal" aria-hidden="true">
              {ordinal}
            </span>
          </div>
        </div>

        <div className="pd-narrative__body">
          <span className="pd-narrative__track" aria-hidden="true">
            <motion.span
              className="pd-narrative__track-fill"
              style={reduce ? { scaleY: 1 } : { scaleY: draw }}
            />
          </span>
          <FadeWords text={body} className="pd-lead" />
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Screens - one adaptive stagger system, not a layout per screenshot count
   ──────────────────────────────────────────────────────────────────────────── */

/* How small the outermost panel gets, as a share of the centre one. Deep enough
   to read as a step, shallow enough that the ends of the line still carry the
   same visual weight as its middle. */
const SHOT_FLOOR = 0.76;

type Panel = {
  src: string;
  index: number;
  /** Share of the gallery's full panel size, 1 at the centre of the line. */
  scale: number;
  /** Multiples of the nudge that keeps the line from marching in lockstep. */
  sway: number;
};

/**
 * The entire composition in one function. Every screenshot sits on a single
 * line, and its size and nudge fall out of where it sits along that line - so
 * adding or removing one recomposes the gallery instead of needing a layout of
 * its own. Widths are the CSS's job: it divides the line by the count, which is
 * what keeps any number of screens on one line without overflowing the page.
 */
function composeLine(screenshots: string[]): Panel[] {
  const size = screenshots.length;

  /* The line needs an interior before it can taper: with one or two panels
     there is no middle to raise, so the arch term drops out and the nudge
     carries the rhythm instead - hence the larger amplitude. */
  const tapers = size > 2;
  const rhythm = tapers ? 1 : size === 2 ? 2.6 : 0;
  /* On an even count the peak falls between two panels; normalising the taper
     against it is what stops an even line from having no full-size panel. */
  const peak = size % 2 === 0 ? 1 - 1 / (size - 1) : 1;

  return screenshots.map((src, j) => {
    /* -1 at the left end, 0 dead centre, +1 at the right end. */
    const t = size > 1 ? (j - (size - 1) / 2) / ((size - 1) / 2) : 0;
    /* A linear taper rather than a curve: it steps the panels the way the
       reference does instead of leaving the middle three near-identical. */
    const arch = (1 - Math.abs(t)) / peak;

    return {
      src,
      index: j,
      scale: tapers ? SHOT_FLOOR + (1 - SHOT_FLOOR) * arch : 1,
      /* Counted inward from whichever end is nearer, so the alternation mirrors
         about the centre and the line stays symmetric. */
      sway: ((tapers ? Math.min(j, size - 1 - j) : j) % 2) * rhythm,
    };
  });
}

/**
 * The panel shape is taken from the artwork rather than guessed, so a project
 * shot at 9:19.5, one shot at 9:16 and one made of 2:1 desktop captures each get
 * a container that fits it and no screen is cropped to make the composition
 * work. The ratio bounds are wide enough to admit a real landscape gallery and
 * narrow enough to reject a broken measurement; the natural width is what a
 * web capture is sized at, since shrinking a dashboard to phone-panel width
 * renders it unreadable.
 */
function useShotMetrics(src: string | undefined): { ratio: number; width: number } {
  const [metrics, setMetrics] = useState({ ratio: 0.5, width: 0 });

  useEffect(() => {
    if (!src) return;
    let live = true;

    const probe = new Image();
    probe.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = probe;
      if (!live || !w || !h) return;
      setMetrics({ ratio: Math.min(2.4, Math.max(0.4, w / h)), width: w });
    };
    probe.src = src;

    return () => {
      live = false;
    };
  }, [src]);

  return metrics;
}

function GallerySection({
  screenshots,
  title,
  onOpen,
}: {
  screenshots: string[];
  title: string;
  onOpen: (i: number) => void;
}) {
  const { ratio, width } = useShotMetrics(screenshots[0]);
  const panels = useMemo(() => composeLine(screenshots), [screenshots]);

  /* A gallery of desktop captures is sized at the artwork's own width rather
     than at whatever share of the line it would otherwise get: a dashboard
     shrunk to the width of a phone panel is a smudge. It costs the line more
     room than it has, so a web project's line scrolls - the page never does. */
  const wide = ratio >= 1 && width > 0;

  return (
    <section className="pd-gallery" id="screens">
      <div className="pd-gallery__head">
        <Reveal>
          <Eyebrow>Project Screenshots</Eyebrow>
          <h2 className="pd-gallery__title">A look inside</h2>
        </Reveal>
      </div>

      <div
        className="pd-gallery__line"
        style={
          {
            '--shot-ar': ratio,
            '--cols': panels.length,
            /* A gallery of only one or two panels would otherwise sit marooned
               in the middle of a wide page, so it earns a taller ceiling.
               Same system, one term. */
            '--sparse': panels.length >= 3 ? 1 : panels.length === 2 ? 1.22 : 1.5,
            /* Never wider than the line itself, so one capture can still fit a
               phone even when six of them cannot. */
            ...(wide && { '--shot-w-min': `min(${width}px, 100%)` }),
          } as React.CSSProperties
        }
      >
        {panels.map((panel) => (
          <Shot key={panel.src} {...panel} title={title} onOpen={() => onOpen(panel.index)} />
        ))}
      </div>
    </section>
  );
}

function Shot({
  src,
  index,
  scale,
  sway,
  title,
  onOpen,
}: Panel & { title: string; onOpen: () => void }) {
  const reduce = useReducedMotion();

  return (
    <motion.figure
      className="pd-shot"
      style={{ '--scale': scale, '--sway': sway } as React.CSSProperties}
      initial={reduce ? undefined : { opacity: 0, y: 28 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: EASE, delay: (index % 6) * 0.07 }}
    >
      <button type="button" className="pd-shot__btn" onClick={onOpen} data-cursor>
        <img src={src} alt={`${title} screen ${index + 1}`} loading="lazy" decoding="async" />
        <span className="pd-shot__veil" aria-hidden="true">
          <Scan size={16} strokeWidth={1.7} />
        </span>
        <span className="pd-sr">Open screen {index + 1} full size</span>
      </button>
      <figcaption className="pd-shot__num" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </figcaption>
    </motion.figure>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Design process - timeline that draws with the scroll
   ──────────────────────────────────────────────────────────────────────────── */

function ProcessSection({ steps }: { steps: { title: string; desc: string }[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 72%', 'end 68%'],
  });
  const fill = useSpring(scrollYProgress, SCRUB_SPRING);

  return (
    <section className="pd-process" id="process">
      <div className="pd-process__inner">
        <Reveal className="pd-process__head">
          <Eyebrow>Design Process</Eyebrow>
          <h2 className="pd-section-title">
            <MaskWords text="How we got there" />
          </h2>
        </Reveal>

        <ol className="pd-timeline" ref={listRef}>
          <span className="pd-timeline__line" aria-hidden="true">
            <motion.span
              className="pd-timeline__line-fill"
              style={reduce ? { scaleY: 1 } : { scaleY: fill }}
            />
          </span>

          {steps.map((step, i) => (
            <motion.li
              className="pd-step"
              key={step.title}
              initial={reduce ? undefined : { opacity: 0, y: 34 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              <span className="pd-step__node" aria-hidden="true">
                <span className="pd-step__node-core" />
              </span>
              <article className="pd-step__card">
                <span className="pd-step__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="pd-step__title">{step.title}</h3>
                <p className="pd-step__desc">{step.desc}</p>
              </article>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Outcome + tools
   ──────────────────────────────────────────────────────────────────────────── */

/** Where the live product sits, read from its link rather than kept as copy. */
function liveWhere(link: string) {
  let host = '';
  try {
    host = new URL(link).hostname;
  } catch {
    return 'Live';
  }
  if (host === 'apps.apple.com') return 'Live on the App Store';
  if (host === 'play.google.com') return 'Live on Google Play';
  return 'Live on the web';
}

/**
 * The case study's last word: what shipped, and where to see it. The statement
 * reads on the left; on the right the product's own mark returns from the hero
 * as a release card - so the page closes on the thing itself, where it lives
 * and what it was made with. One entrance for the card, the words fade
 * as the statement is read; the tags are labels, so they hold still.
 */
function OutcomeSection({ detail }: { detail: Detail }) {
  return (
    <section className="pd-outcome" id="outcome">
      <span className="pd-outcome__aura" aria-hidden="true" />
      <div className="pd-outcome__inner">
        <div className="pd-outcome__story">
          <Reveal>
            <Eyebrow>The Impact</Eyebrow>
            <h2 className="pd-outcome__title">
              <MaskWords text="Outcome" />
            </h2>
          </Reveal>
          <FadeWords text={detail.outcome} className="pd-outcome__text" />
        </div>

        <Reveal className="pd-release" delay={0.15}>
          <div className="pd-release__head">
            <span className={`pd-release__mark pd-release__mark--${detail.imageType}`}>
              <img src={detail.image} alt="" loading="lazy" decoding="async" />
            </span>
            <span className="pd-release__name">
              <span className="pd-release__title">{detail.title}</span>
              <span className="pd-release__meta">
                {detail.category} · {detail.year}
              </span>
            </span>
          </div>

          {detail.link && (
            <p className="pd-release__status">
              <span className="pd-release__dot" aria-hidden="true" />
              {liveWhere(detail.link)}
            </p>
          )}

          <div className="pd-release__tools">
            <h3 className="pd-release__label">Made with</h3>
            <ul className="pd-tags">
              {detail.tools.map((tool) => (
                <li className="pd-tag" key={tool}>
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Page
   ──────────────────────────────────────────────────────────────────────────── */

/* The back link retraces the step that got here: a card opened from /projects
   goes back to /projects, one opened from the home grid goes back to that grid -
   in both cases landing on the card itself, not the top of the page. Opening a
   detail URL cold has no such step to retrace, so it falls back to home. */
function useBackTarget(): BackTarget {
  const { from, card } = useCardOrigin();
  const state = card ? { restoreCard: card } : undefined;

  if (from === '/projects') {
    return { to: '/projects', label: 'Back to Projects', state };
  }
  if (from === '/') {
    return { to: '/', label: 'Back to Work', state };
  }
  return { to: '/', label: 'Back to Home' };
}

/**
 * Editorial issue number - the project's position in the catalogue. The grid
 * owns that running order and every card already wears its id, so the hero
 * reads the same value rather than re-deriving one from the key order of
 * PROJECT_DETAILS, which differs.
 */
const ISSUE_BY_SLUG = new Map(PROJECTS.map((p) => [p.slug, p.id]));

/* ────────────────────────────────────────────────────────────────────────────
   Pager - where to go after the last paragraph
   ──────────────────────────────────────────────────────────────────────────── */

/* Ordered by the work grid rather than by PROJECT_DETAILS, which is keyed by
   slug and so has no running order of its own. The sequence a reader steps
   through should be the one they saw on the way in. Filtered to entries that
   actually have a case study, so listing a project without one can never
   produce a link to a "Project not found" page. */
const CASE_STUDIES = PROJECTS.filter((project) => PROJECT_DETAILS[project.slug]);

/**
 * One end of the pager.
 *
 * The direction alone ("Next →") makes the reader guess what they are about to
 * open, so the destination names itself: label, title and category. The
 * destination's own accent rides along too, which gives the card a different
 * colour from the page it is sitting on - a small preview of where the link
 * goes rather than a repeat of where you are.
 */
function PagerLink({ project, dir }: { project: (typeof PROJECTS)[number]; dir: 'prev' | 'next' }) {
  const isNext = dir === 'next';
  const Arrow = isNext ? ArrowRight : ArrowLeft;

  return (
    <Link
      to={`/project/${project.slug}`}
      className={`pd-pager__link pd-pager__link--${dir}`}
      style={{ '--pager-accent': project.color } as React.CSSProperties}
      /* rel gives the sequence to browsers and crawlers; aria-label carries the
         destination for screen readers, since the visible label is split across
         three elements. */
      rel={dir}
      aria-label={`${isNext ? 'Next' : 'Previous'} project: ${project.title}`}
      data-cursor
    >
      <span className="pd-pager__glow" aria-hidden="true" />
      <span className="pd-pager__dir">
        <Arrow className="pd-pager__arrow" size={13} strokeWidth={2.5} aria-hidden="true" />
        {isNext ? 'Next project' : 'Previous project'}
      </span>
      <span className="pd-pager__title">{project.title}</span>
      <span className="pd-pager__meta">{project.category}</span>
    </Link>
  );
}

/**
 * Wraps at both ends. With nine case studies in a loop there is no natural
 * last page, and stopping dead on one would leave a reader who got there by
 * paging with nowhere to go but the back button - while hiding the spent side
 * would drop half the row and shift the other half across the page.
 */
function ProjectPager({ slug }: { slug: string }) {
  const here = CASE_STUDIES.findIndex((project) => project.slug === slug);
  if (here === -1 || CASE_STUDIES.length < 2) return null;

  const count = CASE_STUDIES.length;
  const prev = CASE_STUDIES[(here - 1 + count) % count];
  const next = CASE_STUDIES[(here + 1) % count];

  return (
    <nav className="pd-pager" aria-label="More projects">
      <Reveal className="pd-pager__inner">
        <PagerLink project={prev} dir="prev" />
        <PagerLink project={next} dir="next" />
      </Reveal>
    </nav>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const back = useBackTarget();
  const [shotIndex, setShotIndex] = useState<number | null>(null);

  const detail = slug ? PROJECT_DETAILS[slug] : undefined;
  const screenshots = useMemo(() => detail?.screenshots ?? [], [detail]);

  const goHome = useCallback(() => navigate('/'), [navigate]);
  const closeShot = useCallback(() => setShotIndex(null), []);
  const shotAlt = useCallback(
    (i: number) => `${detail?.title ?? 'Project'} screen ${i + 1}`,
    [detail],
  );

  /* Role and duration are the same kind of fact as a published metric, so they
     share one card set rather than living in two different treatments. */
  const facts = useMemo(() => {
    if (!detail) return [];
    return [
      { label: 'Role', value: detail.role },
      { label: 'Type', value: detail.duration },
      ...detail.metrics,
    ];
  }, [detail]);

  const chapters = useMemo<Chapter[]>(() => {
    const list: Chapter[] = [
      { id: 'facts', label: 'Info' },
      { id: 'challenge', label: 'Challenge' },
      { id: 'approach', label: 'Approach' },
    ];
    if (screenshots.length > 0) list.push({ id: 'screens', label: 'Screens' });
    list.push({ id: 'process', label: 'Process' }, { id: 'outcome', label: 'Outcome' });
    return list;
  }, [screenshots.length]);

  /* Reset the viewer when navigating between projects. */
  useEffect(() => setShotIndex(null), [slug]);

  if (!detail) {
    return (
      <>
        <section className="pd-not-found">
          <h1>Project not found</h1>
          <button className="pd-not-found__btn" onClick={goHome} data-cursor>
            Back to Home
          </button>
        </section>
        <Footer />
      </>
    );
  }

  const issue = ISSUE_BY_SLUG.get(detail.slug) ?? '01';

  return (
    <>
      <Helmet>
        {/* one string child: react-helmet drops a <title> built from several */}
        <title>{`${detail.title} - Akash Khangare`}</title>
        <meta name="description" content={detail.heroDesc} />
      </Helmet>

      <main id="main" tabIndex={-1} className="pd" style={{ '--accent': detail.color } as React.CSSProperties}>
        <ChapterRail chapters={chapters} />

        <ProjectHero detail={detail} back={back} index={issue} />

        <FactSheet facts={facts} />

        <NarrativeSection
          id="challenge"
          eyebrow="The Problem"
          title="Challenge"
          body={detail.challenge}
          variant="challenge"
          ordinal="01"
        />

        <NarrativeSection
          id="approach"
          eyebrow="The Solution"
          title="Approach"
          body={detail.approach}
          variant="approach"
          ordinal="02"
        />

        {screenshots.length > 0 && (
          <GallerySection screenshots={screenshots} title={detail.title} onOpen={setShotIndex} />
        )}

        <ProcessSection steps={detail.process} />

        <OutcomeSection detail={detail} />

        <ProjectPager slug={detail.slug} />
      </main>

      <Lightbox
        images={screenshots}
        index={shotIndex}
        alt={shotAlt}
        onClose={closeShot}
        onNavigate={setShotIndex}
      />

      <Footer />
    </>
  );
}
