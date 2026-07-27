import { memo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import { ArrowLeft, MapPin } from 'lucide-react';
import { EXPERIENCES } from '@/data/experience';
import type { Experience as ExperienceType } from '@/types';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import './Experience.css';

export const ExperienceCard = memo(function ExperienceCard({
  exp,
  index,
}: {
  exp: ExperienceType;
  index: number;
}) {
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true });

  return (
    <article
      ref={ref}
      className={`exp-card ${inView ? 'in-view' : ''}`}
      style={{ '--delay': `${index * 0.15}s`, '--accent': exp.color } as React.CSSProperties}
    >
      <div className="exp-card__marker">
        <span className="exp-card__index">{exp.id}</span>
        <div className="exp-card__dot" />
        {index < EXPERIENCES.length - 1 && <div className="exp-card__stem" />}
      </div>

      <div className="exp-card__content">
        <div className="exp-card__top">
          <div className="exp-card__heading">
            {exp.logo && (
              <img src={exp.logo} alt={`${exp.company} logo`} className="exp-card__logo" />
            )}
            <div>
              <h3 className="exp-card__company">
                {exp.url ? (
                  <a
                    href={exp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="exp-card__company-link"
                    data-cursor
                  >
                    {exp.company}
                  </a>
                ) : (
                  exp.company
                )}
              </h3>
              <p className="exp-card__role">{exp.role}</p>
            </div>
          </div>
          <span className="exp-card__period">{exp.period}</span>
        </div>

        <span className="exp-card__location">
          <MapPin size={12} strokeWidth={2} />
          {exp.location}
        </span>

        <p className="exp-card__desc">{exp.desc}</p>

        <ul className="exp-card__highlights">
          {exp.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>

        <div className="exp-card__tags">
          {exp.tags.map((t) => (
            <span key={t} className="exp-card__tag">
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
});

export default function Experience() {
  const { ref: heroRef, inView: heroInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const { ref: statsRef, inView: statsInView } = useInView({ threshold: 0.3, triggerOnce: true });

  return (
    <>
      <Helmet>
        <title>Experience — Akash Khangare</title>
        <meta
          name="description"
          content="Career journey of Akash Khangare — UI/UX Designer with expertise in user-centered design and product thinking."
        />
      </Helmet>
      <Nav dark />
      <main className="experience">
        <section className="exp-hero" ref={heroRef}>
          <div className={`exp-hero__content ${heroInView ? 'in-view' : ''}`}>
            <Link to="/" className="exp-hero__back" data-cursor>
              <ArrowLeft size={14} strokeWidth={2} />
              Back
            </Link>

            <p className="exp-hero__eyebrow">Career Journey</p>

            <h1 className="exp-hero__title">
              EXPERIENCE
              <span>Where craft meets career</span>
            </h1>

            <p className="exp-hero__intro">
              Creating intuitive digital experiences for websites and mobile apps — passionate about
              user-centered designs that are both aesthetically pleasing and functional.
            </p>
          </div>
        </section>

        <div className="exp-stats-bar" ref={statsRef}>
          <div className={`exp-stats-bar__inner ${statsInView ? 'in-view' : ''}`}>
            <div className="exp-stat-item">
              <span className="exp-stat-item__value">3</span>
              <span className="exp-stat-item__label">Years Experience</span>
            </div>
            <div className="exp-stat-item">
              <span className="exp-stat-item__value">1</span>
              <span className="exp-stat-item__label">Company</span>
            </div>
            <div className="exp-stat-item">
              <span className="exp-stat-item__value">20+</span>
              <span className="exp-stat-item__label">Projects Delivered</span>
            </div>
          </div>
        </div>

        <section className="exp-timeline-section">
          <p className="exp-timeline-section__heading">Timeline</p>
          {EXPERIENCES.map((exp, i) => (
            <ExperienceCard key={exp.id} exp={exp} index={i} />
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
