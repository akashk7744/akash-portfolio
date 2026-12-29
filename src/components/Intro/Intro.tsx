import { useCallback, useEffect, useState } from 'react';
import { INTRO_PLAYS, introFont, markIntroLift } from './plays';
import './Intro.css';

/* Opening curtain: the name sets, a rule fills, and the whole panel lifts away.
   Nothing moves until the name's typeface is in hand, so it is never seen in a
   fallback face and then swapped.

   The timing lives in the stylesheet, not here - the fill animation ending is
   what starts the exit, and the panel finishing its slide is what unmounts it.
   Reading the clock off the animations themselves keeps the two from drifting
   apart the next time the easing is retuned. */

const NAME = ['Akash', 'Khangare'];

/* Backstop only. Animations are paused while the tab is in the background, so a
   visitor who opens the site in a background tab could otherwise come back to a
   curtain that never got its animationend. */
const MAX_MS = 5000;

type Phase = 'wait' | 'run' | 'exit' | 'done';

export default function Intro() {
  const [phase, setPhase] = useState<Phase>(INTRO_PLAYS ? 'wait' : 'done');

  useEffect(() => {
    if (phase !== 'wait') return;
    let live = true;
    introFont().then(() => {
      if (live) setPhase('run');
    });
    return () => {
      live = false;
    };
  }, [phase]);

  /* The hero's entrance is held until the curtain lifts. 'done' releases it as
     well as 'exit', for when the backstop below skips the exit. */
  useEffect(() => {
    const holding = phase === 'wait' || phase === 'run';
    document.documentElement.classList.toggle('intro-holding', holding);
    if (!holding) markIntroLift();
  }, [phase]);

  useEffect(() => {
    if (phase === 'done') {
      document.documentElement.classList.remove('intro-open');
      return;
    }
    document.documentElement.classList.add('intro-open');
    return () => document.documentElement.classList.remove('intro-open');
  }, [phase]);

  useEffect(() => {
    if (phase === 'done') return;
    const bail = setTimeout(() => setPhase('done'), MAX_MS);
    return () => clearTimeout(bail);
  }, [phase]);

  const onFilled = useCallback((e: React.AnimationEvent) => {
    if (e.animationName.includes('intro-fill')) setPhase('exit');
  }, []);

  /* Only the panel's own slide ends the intro - the inner content transitions
     bubble up to this same handler. */
  const onLifted = useCallback((e: React.TransitionEvent) => {
    if (e.target === e.currentTarget && e.propertyName === 'transform') setPhase('done');
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      className={`intro ${phase === 'wait' ? 'intro--wait' : phase === 'exit' ? 'intro--out' : ''}`}
      onTransitionEnd={onLifted}
      aria-hidden="true"
    >
      <div className="intro__inner">
        <p className="intro__eyebrow">// This is me</p>

        <h1 className="intro__name">
          {NAME.map((line, i) => (
            <span key={line} className="intro__line">
              <span style={{ animationDelay: `${0.05 + i * 0.12}s` }}>
                {line}
                {i === NAME.length - 1 && <em className="intro__dot">.</em>}
              </span>
            </span>
          ))}
        </h1>

        <div className="intro__bar">
          <span className="intro__bar-fill" onAnimationEnd={onFilled} />
        </div>
      </div>
    </div>
  );
}
