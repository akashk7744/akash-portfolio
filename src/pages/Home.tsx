import { Helmet } from 'react-helmet-async';
import { useCardScrollRestore } from '@/hooks/useCardReturn';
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
      <main>
        <Hero />
        <Marquee />
        <About />
        <Work />
        <Experience />
        <Marquee />
        <Process />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
