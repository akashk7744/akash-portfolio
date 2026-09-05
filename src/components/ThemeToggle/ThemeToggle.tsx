import { memo, useId } from 'react';
import { useTheme, toggleTheme } from '@/hooks/useTheme';
import './ThemeToggle.css';

/* A day/night switch, built to the reference's anatomy rather than its palette.

   What the reference actually does - and what the stylesheet reproduces - is
   four things moving on four different clocks: the thumb crosses the track, a
   set of concentric arcs follows it a beat later so the light appears to ripple
   outward, one scene leaves while the other arrives, and the thumb's own
   surface changes from a cratered moon to a solid disc. Take any one of them
   away and it collapses back into a checkbox.

   Its colours, though, are cyan sky and canary sun, which on a cream-and-ink
   portfolio would be the only saturated thing on the page. So the sky is warm
   taupe, the sun is --rust and the moon is --cream: the same object, dressed
   from this site's palette. Everything here is markup and CSS - the scenes are
   two small inline SVGs, and nothing animates in JavaScript.

   The toggle sits inside .nav, which holds the light palette in both themes, so
   these tokens resolve to the same values whichever way the page is set. */

const Scenery = memo(function Scenery({ uid }: { uid: string }) {
  const star = `${uid}-star`;

  return (
    <>
      {/* Night. Sparkles rather than round dots: a four-point star reads as a
          star at 5px, where a circle just reads as dust. */}
      <svg className="theme-toggle__scene theme-toggle__scene--night" viewBox="0 0 62 32">
        <defs>
          <path
            id={star}
            d="M0,-1C.12,-.38.38,-.12 1,0 .38,.12 .12,.38 0,1 -.12,.38 -.38,.12 -1,0 -.38,-.12 -.12,-.38 0,-1Z"
          />
        </defs>
        {/* x, y, scale - hand-placed rather than random, so nothing clusters
            and nothing sits where the thumb will land. */}
        {[
          [11, 10, 2.9],
          [20, 19, 1.7],
          [26, 8, 2.1],
          [15, 24, 1.3],
          [32, 21, 1.8],
          [34, 12, 1.1],
        ].map(([x, y, s]) => (
          <use key={`${x}-${y}`} href={`#${star}`} transform={`translate(${x} ${y}) scale(${s})`} />
        ))}
      </svg>

      {/* Day. A scalloped bank along the floor plus one taller cloud against the
          far cap, which stops the right-hand end reading as an empty shoulder
          once the sun has moved away from it.

          Lobes are small and overlapping on purpose: two or three big circles
          merge into one amorphous blob at this size, and it is the scalloped
          ridge line - not the mass - that says "cloud". The rect is the floor
          they all sit on, so the bank has a flat underside to be cut off by. */}
      <svg className="theme-toggle__scene theme-toggle__scene--day" viewBox="0 0 62 32">
        <circle cx="55" cy="22" r="8" />
        <circle cx="27" cy="29" r="5" />
        <circle cx="33" cy="26.5" r="6.5" />
        <circle cx="40" cy="28.5" r="5.5" />
        <circle cx="46" cy="26" r="7" />
        {/* Runs the full width, not just under the lobes: stopped short it left
            a hard vertical step where the floor began, which at this size read
            as a rendering seam rather than as weather. */}
        <rect x="0" y="29.5" width="62" height="5" />
      </svg>
    </>
  );
});

const ThemeToggle = memo(function ThemeToggle() {
  const isDark = useTheme() === 'dark';
  const uid = useId().replace(/:/g, '');

  return (
    <button
      type="button"
      className="theme-toggle"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      onClick={toggleTheme}
      data-cursor
    >
      <span className="theme-toggle__track" aria-hidden="true">
        {/* The ripple. Three rings centred on the thumb, clipped by the track,
            each leaving a beat later than the one inside it - so the light
            lags the body that casts it instead of moving as one rigid block. */}
        <span className="theme-toggle__arc theme-toggle__arc--1" />
        <span className="theme-toggle__arc theme-toggle__arc--2" />
        <span className="theme-toggle__arc theme-toggle__arc--3" />

        <Scenery uid={uid} />

        <span className="theme-toggle__thumb">
          {/* Craters. They belong to the moon, so they leave before the disc
              has finished crossing - by the time it arrives it is a sun. */}
          <span className="theme-toggle__crater theme-toggle__crater--1" />
          <span className="theme-toggle__crater theme-toggle__crater--2" />
          <span className="theme-toggle__crater theme-toggle__crater--3" />
        </span>
      </span>
    </button>
  );
});

export default ThemeToggle;
