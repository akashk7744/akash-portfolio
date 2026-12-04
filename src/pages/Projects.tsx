import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import { ArrowLeft } from 'lucide-react';
import ProjectCard from '@/components/ProjectCard';
import { useCardScrollRestore } from '@/hooks/useCardReturn';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { PROJECTS } from '@/data/projects';
import './Projects.css';

export default function Projects() {
  const { ref: heroRef, inView: heroInView } = useInView({ threshold: 0.1, triggerOnce: true });

  useCardScrollRestore();

  return (
    <>
      <Helmet>
        <title>Projects - Akash Khangare</title>
        <meta
          name="description"
          content="Every project by Akash Khangare - UI/UX case studies across mobile apps, web platforms and design systems."
        />
      </Helmet>
      <Nav dark />
      <main id="main" tabIndex={-1} className="projects">
        <section className="projects-hero" ref={heroRef}>
          <div className={`projects-hero__content ${heroInView ? 'in-view' : ''}`}>
            <Link to="/" className="projects-hero__back" data-cursor>
              <ArrowLeft size={14} strokeWidth={2} />
              Back
            </Link>

            <p className="projects-hero__eyebrow">Selected Work</p>

            <h1 className="projects-hero__title">PROJECTS</h1>

            <p className="projects-hero__intro">
              {PROJECTS.length} projects spanning mobile apps, web platforms and design systems -
              each one a problem worth solving.
            </p>
          </div>
        </section>

        <section className="projects-grid-section">
          <div className="projects-grid">
            {PROJECTS.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
