import {
  memo,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { MARQUEE_ITEMS } from '@/data/marquee';
import { useOffscreenPause } from '@/hooks/useOffscreenPause';
import './Marquee.css';

/* A ribbon, not a ticker.

   One SVG path is the whole thing: stroked thickly it is the rust ribbon, and
   the same path carries the words as <textPath>, so the text cannot drift off
   the curve - it is placed along it by the renderer rather than approximated by
   rotating each word. Letters bank into the slope for free.

   The loop is the interesting part. The path is a sine of period P, so it maps
   onto itself under a shift of P. The words repeat every N of arc length. Shift
   the whole group left by exactly one repetition and the picture is identical
   to where it started - provided the two periods agree, which means

       N = CYCLES x A          A = arc length of one wave period

   for a whole number of CYCLES. N is measured from the rendered text and A is
   whatever the browser says getTotalLength() is, so the only free variable is
   P: solve it until one period of the wave measures exactly N / CYCLES, and the
   loop is seamless by construction rather than by tuning. */

const SEPARATOR = '✦';
/* The data's separator is a filled star; the band has always drawn it as the
   outlined diamond the reference uses, previously via a lucide icon. Inside a
   textPath it has to be a character so it flows along the curve with everything
   else, and it gets its own tspan so it can sit back in weight. */
const SEPARATOR_GLYPH = '◇';
/* U+2003 EM SPACE rather than a plain space: XML collapses runs of whitespace,
   and a trailing normal space - which is what joins one repetition to the next -
   would simply vanish, closing the gap at every seam. */
const GAP = ' ';

/* Bezier segments per wave period. Eight puts the approximation error far under
   a pixel at any wavelength this thing uses, and keeps the `d` string short. */
const SAMPLES_PER_CYCLE = 8;

/* Ribbon travel, in CSS pixels per second. Set as a speed rather than a
   duration so the band reads the same on a phone and on a widescreen, where one
   repetition can be three times longer. */
const SPEED = 46;

/* Vertical clearance above and below the stroked wave, per side. Four pixels
   total was not enough: the stroke reaches its widest at the crest and trough,
   and with two pixels to spare the trough landed on the band edge and was cut
   off flat - clearest on phones, where the ribbon is thick relative to the
   swing. Six a side leaves the curve visibly clear of the clip. */
const BLEED = 6;

/* One repetition, ending in a separator so repetitions butt together cleanly -
   the data starts and ends on a word. */
const UNIT = [...MARQUEE_ITEMS, SEPARATOR];

function unitNodes(): ReactNode[] {
  const nodes: ReactNode[] = [];
  UNIT.forEach((item, i) => {
    nodes.push(
      item === SEPARATOR ? (
        <tspan key={`s${i}`} className="marquee__sep">
          {SEPARATOR_GLYPH}
        </tspan>
      ) : (
        item
      ),
    );
    nodes.push(GAP);
  });
  return nodes;
}

/** A sine from x0 to x1, as cubics. Control points come from the exact
 *  derivative, so each segment is a Hermite curve rather than a guess. */
function sinePath(x0: number, x1: number, period: number, amp: number, cy: number) {
  const k = (2 * Math.PI) / period;
  const y = (x: number) => cy + amp * Math.sin(k * x);
  const slope = (x: number) => amp * k * Math.cos(k * x);
  const step = period / SAMPLES_PER_CYCLE;

  let d = `M${x0.toFixed(2)},${y(x0).toFixed(2)}`;
  for (let x = x0; x < x1 - 1e-6; x += step) {
    const xn = Math.min(x + step, x1);
    const h = xn - x;
    d +=
      `C${(x + h / 3).toFixed(2)},${(y(x) + (slope(x) * h) / 3).toFixed(2)}` +
      ` ${(xn - h / 3).toFixed(2)},${(y(xn) - (slope(xn) * h) / 3).toFixed(2)}` +
      ` ${xn.toFixed(2)},${y(xn).toFixed(2)}`;
  }
  return d;
}

interface Geometry {
  d: string;
  /** the section below, clipped to the underside of the ribbon - null unless `below` is set */
  fill: string | null;
  /** arc length of one repetition of the word list */
  unit: number;
  /** how far the group travels per loop, in x */
  shift: number;
  reps: number;
  height: number;
}

interface MarqueeProps {
  /** Colour of the section this band hands off to underneath.
   *
   *  Set it and the ribbon stops being an object floating in the section above
   *  and becomes the boundary between two: the band paints this colour from the
   *  underside of the ribbon down to its own bottom edge, so the next section
   *  appears to begin along the curve rather than at a straight line below it.
   *
   *  The fill travels inside the same animated group as the ribbon, which is the
   *  only way the two can stay welded together while it scrolls. Pass a value
   *  that resolves the same way here as it does on the section itself - `.marquee`
   *  and the always-dark panels are both held out of the theme inversion, so
   *  `var(--ink)` means #0d0d0d in both places and in both themes. */
  below?: string;
}

const Marquee = memo(function Marquee({ below }: MarqueeProps) {
  /* The ribbon is SVG, which the browser animates on the main thread and
     repaints every frame - and an infinite animation keeps ticking off screen.
     The host doubles as the offscreen-pause target, so the loop is held while
     the band is out of view; it is seamless, so resuming where it stopped is
     indistinguishable from never having stopped. */
  const hostRef = useRef<HTMLDivElement>(null);
  useOffscreenPause(hostRef);
  const probeTextRef = useRef<SVGTextElement>(null);
  const probePathRef = useRef<SVGPathElement>(null);
  const lastWidth = useRef(0);
  const [geom, setGeom] = useState<Geometry | null>(null);

  const rawId = useId();
  const pathId = `marquee-wave-${rawId.replace(/:/g, '')}`;

  const measure = useCallback((force = false) => {
    const host = hostRef.current;
    const probeText = probeTextRef.current;
    const probePath = probePathRef.current;
    if (!host || !probeText || !probePath) return;

    const width = host.clientWidth;
    if (!width) return;
    if (!force && width === lastWidth.current) return;
    lastWidth.current = width;

    /* Measured off the real text in the real font. Before the webfont lands
       this is the fallback's width and every number below is wrong, which is
       why the effect re-runs on document.fonts.ready. */
    const unit = probeText.getComputedTextLength();
    if (!unit) return;

    const style = getComputedStyle(host);
    const amp = parseFloat(style.getPropertyValue('--marquee-amp')) || 24;
    const ribbon = parseFloat(style.getPropertyValue('--marquee-ribbon')) || 44;

    /* Cycles per repetition, chosen so a wavelength lands near one viewport.
       A fixed count would tie the wavelength to the length of the word list
       instead of the screen: the same two humps that read as a wave on a
       desktop become a barely-bent diagonal across a phone. */
    const cycles = Math.max(1, Math.round(unit / width));
    const targetArc = unit / cycles;

    /* Solve the period. A sine is longer than its own span, so a period of
       targetArc always measures too long; scaling by the ratio converges in a
       couple of passes. */
    let period = targetArc;
    for (let i = 0; i < 8; i += 1) {
      probePath.setAttribute('d', sinePath(0, period, period, amp, 0));
      const arc = probePath.getTotalLength();
      if (!arc) break;
      const next = period * (targetArc / arc);
      const settled = Math.abs(next - period) < 0.02;
      period = next;
      if (settled) break;
    }

    const shift = cycles * period;
    const reps = Math.ceil((width + period) / shift) + 2;
    const height = Math.ceil(amp * 2 + ribbon + BLEED * 2);

    const x0 = -period;
    const x1 = -period + (reps * cycles + 2) * period;
    const cy = height / 2;

    /* The underside of the ribbon, closed off against the bottom of the band.
       Offset by a little less than half the stroke, and painted before the
       ribbon so the overlap is hidden: a stroke's true edge is offset
       perpendicular to the curve, not straight down, which leaves it about a
       pixel higher than a vertical shift predicts at the steepest part of the
       wave. Tucking under by 3px means the section below can never show a
       sliver of the section above along that seam. */
    /* Closed a few pixels past the band's own bottom edge, not level with it.
       The band rarely lands on a whole device pixel - its height comes out of a
       clamp, so 173.547 is typical - and a fill that stops exactly at the edge
       leaves that last part-covered row blending with whatever is behind the
       band, which is the page background. Measured at rgb(90, 88, 85) between
       two rows of rgb(13, 13, 13): a hairline of cream drawn across the join,
       visible in the light theme and hidden in the dark one only because the
       page behind it is nearly black there. Overshooting lets .marquee's own
       overflow do the cutting, against the identical colour below. */
    const fill = below
      ? `${sinePath(x0, x1, period, amp, cy + ribbon / 2 - 3)}` +
        `L${x1.toFixed(2)},${height + 6} L${x0.toFixed(2)},${height + 6} Z`
      : null;

    setGeom({
      d: sinePath(x0, x1, period, amp, cy),
      fill,
      unit,
      shift,
      reps,
      height,
    });
  }, [below]);

  /* A plain effect rather than a layout effect. Measured before the first paint,
     reading the host's width forced the whole page through layout early, and
     the geometry it set was rendered - every textPath of it - in that same
     blocking task: the longest one of the page load. After the paint, the
     layout it reads is already done. The band reserves its own height
     (min-height in Marquee.css), so the ribbon arriving a frame later moves
     nothing, and on load it all happens behind the intro curtain anyway. */
  useEffect(() => {
    measure(true);

    const observer = new ResizeObserver(() => measure());
    if (hostRef.current) observer.observe(hostRef.current);

    /* The display face is a webfont, so the first measurement is of whatever the fallback
       happened to be. One re-measure once it has loaded corrects the wavelength
       and, more importantly, the seam. */
    let live = true;
    document.fonts?.ready.then(() => {
      if (live) measure(true);
    });

    return () => {
      live = false;
      observer.disconnect();
    };
  }, [measure]);

  const words = MARQUEE_ITEMS.filter((item) => item !== SEPARATOR).join(', ');

  return (
    <div
      className={`marquee ${below ? 'marquee--divider' : ''}`}
      ref={hostRef}
      role="img"
      aria-label={words}
    >
      {/* Metrics only. Parked off-screen rather than hidden, because a display:
          none or visibility:hidden subtree is not guaranteed to report text
          metrics, and this one has to. */}
      <svg className="marquee__probe" aria-hidden="true" focusable="false">
        <text className="marquee__text" ref={probeTextRef}>
          {unitNodes()}
        </text>
        <path ref={probePathRef} />
      </svg>

      {geom && (
        <svg
          className="marquee__svg"
          width="100%"
          height={geom.height}
          aria-hidden="true"
          focusable="false"
          style={
            {
              '--marquee-shift': `${geom.shift}px`,
              '--marquee-duration': `${(geom.shift / SPEED).toFixed(2)}s`,
            } as CSSProperties
          }
        >
          <defs>
            <path id={pathId} d={geom.d} />
          </defs>

          <g className="marquee__scroll">
            {/* First, so the ribbon paints over the few pixels it overlaps. */}
            {geom.fill && <path className="marquee__below" d={geom.fill} fill={below} />}
            <use href={`#${pathId}`} className="marquee__ribbon" />
            {Array.from({ length: geom.reps }, (_, k) => (
              <text key={k} className="marquee__text">
                <textPath href={`#${pathId}`} startOffset={k * geom.unit}>
                  {unitNodes()}
                </textPath>
              </text>
            ))}
          </g>
        </svg>
      )}
    </div>
  );
});

export default Marquee;
