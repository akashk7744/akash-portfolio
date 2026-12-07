import { memo } from 'react';
import { useInView } from 'react-intersection-observer';
import { SKILLS } from '@/data/skills';
import { CERTIFICATIONS } from '@/data/certifications';
import CertMark from './CertMarks';
import ShaderPortraitReveal from '@/components/ShaderPortraitReveal';
import { useOffscreenPause } from '@/hooks/useOffscreenPause';
import './About.css';

const SkillGroup = memo(function SkillGroup({ cat, items }: { cat: string; items: string[] }) {
  return (
    <div className="skill-group">
      <h4 className="skill-group__cat">{cat}</h4>
      <div className="skill-group__items">
        {items.map((s) => (
          <span key={s} className="skill-pill">
            {s}
          </span>
        ))}
      </div>
    </div>
  );
});

export default function About() {
  const { ref, inView } = useInView({ threshold: 0.08, triggerOnce: true });
  const certsRef = useOffscreenPause<HTMLDivElement>();

  return (
    <section className="about" id="about" ref={ref}>
      <div className="about__inner">
        <header className="about__header">
          <p className={`section-eyebrow ${inView ? 'in-view' : ''}`}>
            <span className="eyebrow-line" />
            About Me
          </p>
          <h2 className={`section-title about__title ${inView ? 'in-view' : ''}`}>
            I turn chaos into <em>clarity</em>
          </h2>
        </header>

        <div className="about__grid">
          <div className="about__left">
            <figure className={`about__portrait ${inView ? 'in-view' : ''}`}>
              <div className="about__portrait-inner">
                <div className="about__initials" aria-hidden="true">
                  AK
                </div>
                <img
                  src="/akash-portrait.jpg"
                  alt="Akash Khangare"
                  className="about__photo"
                  loading="lazy"
                  decoding="async"
                />
                <span className="about__portrait-tint" aria-hidden="true" />
                {/* Rests on the drawing and resolves to the photo above under
                    the cursor. Drop this line and the plain <img> takes over
                    again. The %20 is the space in the filename. */}
                <ShaderPortraitReveal
                  src="/akash-portrait.jpg"
                  hiddenSrc="/before-reveal.webp"
                />
              </div>
              <span className="about__portrait-frame" aria-hidden="true" />
              <span className="about__portrait-badge">Pixel Alchemist</span>
            </figure>
          </div>

          <div className="about__right">
            <div className={`about__bio ${inView ? 'in-view' : ''}`}>
              <p className="about__lead">
              Hi, I'm <strong>Akash Khangare</strong> - a UI/UX Designer based in Pune, passionate
              about creating user-centered designs that are both aesthetically pleasing and
              functional. I believe great design is invisible: it just works.
            </p>
            <p>
              I turn ambiguity into <strong>clear product design direction</strong> and ship with
              cross-functional teams at speed - translating messy, complex problems into focused,
              buildable experiences.
            </p>
            <p>
              I build with <strong>AI</strong> too, prototyping ideas and exploring the edge of
              design and technology. I'm hands-on in <strong>Visual Studio Code</strong> and{' '}
              <strong>Claude Code</strong>, moving fluidly from design straight into working
              prototypes.
            </p>
            <p>
              Currently at <strong>EC Infosolutions Pvt Ltd</strong>, creating intuitive digital
              experiences for websites and mobile apps.
            </p>
          </div>

          <div className={`about__skills ${inView ? 'in-view' : ''}`}>
            {SKILLS.map(({ cat, items }) => (
              <SkillGroup key={cat} cat={cat} items={items} />
            ))}
          </div>

          <a href="#" className={`about__resume ${inView ? 'in-view' : ''}`} data-cursor>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M9 3v9M5 8l4 4 4-4M4 14h10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Download Résumé
          </a>
          </div>
        </div>

        <div ref={certsRef} className={`about__certs ${inView ? 'in-view' : ''}`}>
          <h4 className="about__certs-heading">Certifications</h4>
          <ul className="about__certs-list">
            {CERTIFICATIONS.map((cert, i) => (
              <li key={cert.credentialId} className="cert-card-item">
                <a
                  className="cert-card"
                  href={cert.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${cert.title}, ${cert.issuer}, issued ${cert.date}, credential ID ${cert.credentialId}. Opens verification in a new tab.`}
                  data-cursor
                >
                  <span className="cert-card__head">
                    <span className="cert-card__index" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="cert-card__title">{cert.title}</span>
                  </span>

                  <span className="cert-card__panel" aria-hidden="true">
                    <CertMark index={i} />
                  </span>

                  <span className="cert-card__foot">
                    <span className="cert-card__meta">
                      <span className="cert-card__issuer">{cert.issuer}</span>
                      <span className="cert-card__date">{cert.date}</span>
                    </span>
                    <span className="cert-card__id">
                      ID {cert.credentialId}
                      <svg
                        className="cert-card__arrow"
                        width="13"
                        height="13"
                        viewBox="0 0 14 14"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M4 10L10 4M10 4H5M10 4V9"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
