import { Helmet } from 'react-helmet-async';
import Nav from '@/components/Nav';
import Marquee from '@/components/Marquee';
import Footer from '@/components/Footer';
import Hero from '@/sections/Hero';
import Work from '@/sections/Work';
import About from '@/sections/About';
import Process from '@/sections/Process';
import Testimonials from '@/sections/Testimonials';
import Contact from '@/sections/Contact';

export default function Home() {
  return (
    <>
      <Helmet>
        <title>Akash Khangare · UI/UX Designer</title>
        <meta
          name="description"
          content="Akash Khangare — UI/UX Designer crafting digital experiences that matter. Portfolio showcasing user-centered design, interaction design, and product thinking."
        />
      </Helmet>
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Work />
        <About />
        <Marquee />
        <Process />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
