import { startTransition, useEffect, useState } from 'react';
import { INTRO_PLAYS } from '@/components/Intro/plays';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useReveal } from '@/hooks/useReveal';
import Nav from '@/components/Nav';
import Marquee from '@/components/Marquee';
import Footer from '@/components/Footer';
import ScrollDrawnPath from '@/components/ScrollDrawnPath';
import Hero from '@/sections/Hero';
import Work from '@/sections/Work';
import About from '@/sections/About';
import Experience from '@/sections/Experience';
import Process from '@/sections/Process';
import Testimonials from '@/sections/Testimonials';
import Contact from '@/sections/Contact';

/**
 * True once the sections below the hero should be there. Only while the opening
 * curtain is up is that later than the hero itself: built all together, the
 * page kept a phone busy for well over a second before the hero's footage was
 * even asked for. The hero goes in first, and the rest follows a frame later,
 * in steps the browser can work between, before the curtain has lifted.
 */
function useBelowHero() {
  // the class is Intro's: on a later visit to this page there is no curtain
  const [ready, setReady] = useState(
    () => !INTRO_PLAYS || !document.documentElement.classList.contains('intro-holding'),
  );
  useEffect(() => {
    if (ready) return;
    const show = () => startTransition(() => setReady(true));
    // a background tab paints no frames
    const fallback = window.setTimeout(show, 300);
    let task = 0;
    const frame = requestAnimationFrame(() => {
      task = window.setTimeout(show);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(task);
      window.clearTimeout(fallback);
    };
  }, [ready]);
  return ready;
}

export default function Home() {
  usePageMeta('/');
  const ready = useBelowHero();

  return (
    <>
      {/* both look the sections up as they mount */}
      <Nav key={String(ready)} />
      {ready && <ScrollDrawnPath />}
      <main id="main" tabIndex={-1}>
        <Hero />
        {ready && <BelowHero />}
      </main>
      {ready && <Footer />}
    </>
  );
}

function BelowHero() {
  useReveal();

  return (
    <>
      {/* Each band hands off into whatever sits under it, so the ribbon reads
          as the boundary between two sections rather than as an object
          floating in the one above. --panel-dark because .about is held out
          of the theme inversion and stays that colour in both. */}
      <Marquee below="var(--panel-dark)" />
      <About />
      <Work />
      <Experience />
      {/* Process is an ordinary section, so its surface follows the theme -
          which is why the band reads --mist live rather than holding it. */}
      <Marquee below="var(--mist)" />
      <Process />
      <Testimonials />
      <Contact />
    </>
  );
}
