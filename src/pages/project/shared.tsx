import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Scan } from 'lucide-react';
import type { ProjectDetail } from '@/types';
import { EASE, liveWhere, type BackTarget } from './utils';
import { observeReveal } from '@/hooks/useReveal';
import Picture from '@/components/Picture';

/* ────────────────────────────────────────────────────────────────────────────
   The shared layer every case study is composed from.

   The nine compositions differ in layout, rhythm and how they present their
   screens - not in vocabulary. Type, the motion curve, the back pill, the CTA,
   the screenshot button and the tool tags all come from here, so a visitor
   paging between projects meets a new arrangement of the same brand.
   ──────────────────────────────────────────────────────────────────────────── */

/* ── Text primitives ───────────────────────────────────────────────────── */

/**
 * Words rise out of a clipped line box - the site's signature entrance. The
 * split words are hidden from assistive tech and the intact string set
 * beside them for it to read (see .pd-sr[data-text]). The observer watches the unclipped wrapper: each word parks
 * below its own overflow-hidden box, where an observer on the word would see a
 * ratio of zero forever.
 */
export function MaskWords({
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
  const inView = useInView(ref, { once: true, amount: 0.3 });

  if (reduce || import.meta.env.SSR) return <span className={className}>{text}</span>;

  return (
    <span ref={ref} className={className}>
      <span className="pd-sr" data-text={text} />
      {text.split(' ').map((word, i) => (
        <span className="pd-word" key={`${word}-${i}`} aria-hidden="true">
          <motion.span
            className="pd-word__inner"
            initial={{ y: '115%' }}
            animate={inView ? { y: '0%' } : { y: '115%' }}
            transition={{ duration: 1, ease: EASE, delay: delay + i * stagger }}
          >
            {/* the space keeps the words apart in the page's text; at the
                end of its box it takes no room */}
            {word}{' '}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/**
 * Long-form reveal: words brighten in reading order once the paragraph is
 * seen. Opacity only, one shared observer, a CSS transition staggered by --i.
 */
export function FadeWords({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    return observeReveal(el);
  }, [reduce]);

  if (reduce || import.meta.env.SSR) return <p className={className}>{text}</p>;

  return (
    <p ref={ref} className={`pd-fadewords ${className ?? ''}`}>
      <span className="pd-sr" data-text={text} />
      {text.split(' ').map((word, i) => (
        <span
          className="pd-fadeword"
          key={`${word}-${i}`}
          aria-hidden="true"
          style={{ '--i': i } as CSSProperties}
        >
          {word}{' '}
        </span>
      ))}
    </p>
  );
}

/** Fade-and-lift entrance for whole blocks. Opacity and y only - they composite. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  amount = 0.2,
  as = 'div',
  style,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** How much of the block has to be on screen before it enters. */
  amount?: number;
  as?: 'div' | 'li' | 'figure' | 'header' | 'article';
  style?: CSSProperties;
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];

  return (
    <Tag
      className={className}
      style={style}
      initial={reduce ? undefined : { opacity: 0, y }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
}

/** Hero entrance for elements already on screen at load - plays immediately. */
export function Enter({
  children,
  className,
  delay = 0,
  y = 18,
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
      animate={reduce ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Small tracked-caps label with the accent rule - the site's section marker. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={`pd-eyebrow ${className ?? ''}`}>
      <span className="pd-eyebrow__line" aria-hidden="true" />
      {children}
    </p>
  );
}

/** Counts a figure up once it is seen. The moving figure is drawn from an
    attribute, so the page's text only ever holds the real one. */
export function CountUp({ value }: { value: string }) {
  const match = /^(\d+(?:\.\d+)?)(.*)$/.exec(value.trim());
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const numeric = Boolean(match);
  const target = match ? Number(match[1]) : 0;
  const decimals = match && match[1].includes('.') ? match[1].split('.')[1].length : 0;
  const suffix = match?.[2] ?? '';

  useEffect(() => {
    if (!numeric || !inView || reduce) return;
    const controls = animate(0, target, {
      duration: 1.4,
      ease: EASE,
      onUpdate: (v) => {
        if (ref.current) ref.current.dataset.text = v.toFixed(decimals) + suffix;
      },
    });
    return () => controls.stop();
  }, [numeric, inView, reduce, target, decimals, suffix]);

  if (!match) return <>{value}</>;

  return (
    <>
      <span
        ref={ref}
        className="pd-count"
        aria-hidden="true"
        data-text={(reduce ? target : 0).toFixed(decimals) + suffix}
      />
      <span className="pd-sr">{value}</span>
    </>
  );
}

/* ── Controls ──────────────────────────────────────────────────────────── */

export function BackLink({ back, className }: { back: BackTarget; className?: string }) {
  return (
    <Link to={back.to} state={back.state} className={`pd-back ${className ?? ''}`} data-cursor>
      <span className="pd-back__icon" aria-hidden="true">
        <ArrowLeft size={14} strokeWidth={2} />
      </span>
      {back.label}
    </Link>
  );
}

/** The one primary action a case study has: open the shipped product. */
export function LiveCta({ detail, className }: { detail: ProjectDetail; className?: string }) {
  if (!detail.link) return null;
  return (
    <a
      className={`pd-cta ${className ?? ''}`}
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
  );
}

/** "Live on the App Store" with the status dot. Green on every project. */
export function LiveStatus({ detail, className }: { detail: ProjectDetail; className?: string }) {
  if (!detail.link) return null;
  return (
    <p className={`pd-status ${className ?? ''}`}>
      <span className="pd-status__dot" aria-hidden="true" />
      {liveWhere(detail.link)}
    </p>
  );
}

/** Tools as flat labels - not buttons, so no hover. */
export function ToolTags({ tools, className }: { tools: string[]; className?: string }) {
  return (
    <ul className={`pd-tags ${className ?? ''}`} aria-label="Made with">
      {tools.map((tool) => (
        <li className="pd-tag" key={tool}>
          {tool}
        </li>
      ))}
    </ul>
  );
}

/* How wide a phone screenshot is drawn on almost every page: about 240px, a
   third more on screens past 2200px, where the root font size steps up. */
const SHOT_SIZES = '(min-width: 2200px) 340px, 240px';

/* The page draws a reduced copy of each screenshot; the lightbox opens the
   original. It is asked for as soon as a mouse or keyboard focus reaches the
   button, so it is on its way before the click. Not on touch, where a finger
   on a screenshot is more often scrolling past it than opening it. */
const warmed = new Set<string>();
function warm(src: string) {
  if (warmed.has(src)) return;
  warmed.add(src);
  new Image().src = src;
}

/**
 * A screenshot that opens the lightbox. Every composition frames its screens
 * differently, but they all open the same way, with the same hover cue - so
 * "this image is explorable" reads identically on every page.
 */
export function ShotButton({
  src,
  index,
  title,
  open,
  className,
  caption,
  priority = false,
  sizes = SHOT_SIZES,
  style,
}: {
  src: string;
  index: number;
  title: string;
  open: (i: number) => void;
  className?: string;
  /** Names the screen when the composition knows what it shows. */
  caption?: string;
  priority?: boolean;
  /** How wide the composition draws the screen, where it isn't SHOT_SIZES. */
  sizes?: string;
  style?: CSSProperties;
}) {
  const label = caption ? `${title} - ${caption}` : `${title} screen ${index + 1}`;
  return (
    <button
      type="button"
      className={`pd-shotbtn ${className ?? ''}`}
      onClick={() => open(index)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && warm(src)}
      onFocus={() => warm(src)}
      style={style}
      data-cursor
    >
      <Picture
        src={src}
        sizes={sizes}
        alt={label}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
      />
      <span className="pd-shotbtn__veil" aria-hidden="true">
        <Scan size={16} strokeWidth={1.7} />
      </span>
      <span className="pd-sr">Open {caption ?? `screen ${index + 1}`} full size</span>
    </button>
  );
}

/** The product's own mark on its tile - cover for an app icon, contained for a
    web logo. */
export function Mark({
  detail,
  className,
  decorative = false,
  priority = false,
  sizes = '(min-width: 2200px) 130px, 96px',
}: {
  detail: ProjectDetail;
  className?: string;
  decorative?: boolean;
  priority?: boolean;
  /** How wide the composition draws the mark, where it isn't a small tile. */
  sizes?: string;
}) {
  return (
    <span className={`pd-mark pd-mark--${detail.imageType} ${className ?? ''}`}>
      <Picture
        src={detail.image}
        sizes={sizes}
        alt={decorative ? '' : `${detail.title} logo`}
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
      />
    </span>
  );
}
