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
