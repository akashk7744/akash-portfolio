import { Helmet } from 'react-helmet-async';
import { useCardScrollRestore } from '@/hooks/useCardReturn';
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

export default function Home() {
  useCardScrollRestore();
  useReveal();

  return (
    <>
      <Helmet>
        <title>Akash Khangare · UI/UX Designer</title>
        <meta
          name="description"
          content="Akash Khangare - UI/UX Designer crafting digital experiences that matter. Portfolio showcasing user-centered design, interaction design, and product thinking."
        />
      </Helmet>
      <Nav />
      <ScrollDrawnPath />
      <main id="main" tabIndex={-1}>
        <Hero />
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
      </main>
      <Footer />
    </>
  );
}
