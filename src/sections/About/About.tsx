import { CERTIFICATIONS } from '@/data/certifications';
import CertMark from './CertMarks';
import ShaderPortraitReveal from '@/components/ShaderPortraitReveal';
import { RESUME, viewResume } from '@/components/ResumeViewer/open';
import { useOffscreenPause } from '@/hooks/useOffscreenPause';
import './About.css';

export default function About() {
  const certsRef = useOffscreenPause<HTMLDivElement>();

  return (
    <section className="about" id="about">
      <div className="about__inner">
        <header className="about__header">
          <p className="section-eyebrow" data-reveal>
            <span className="eyebrow-line" />
            About Me
          </p>
          <h2 className="section-title about__title" data-reveal>
            I turn chaos into <em>clarity</em>
          </h2>
        </header>

        <div className="about__grid">
          <div className="about__left">
            <figure className="about__portrait" data-reveal>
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
                <ShaderPortraitReveal src="/akash-portrait.jpg" hiddenSrc="/before-reveal.webp" />
              </div>
              <span className="about__portrait-frame" aria-hidden="true" />
              <span className="about__portrait-badge">Pixel Alchemist</span>
            </figure>
          </div>

          <div className="about__right">
            <div className="about__bio" data-reveal>
              <p className="about__lead">
                Hi, I'm <strong>Akash Khangare</strong>&nbsp;- a UI/UX Designer based in Pune,
                India, with <b>over 3 years of professional experience</b> creating intuitive,
                visually compelling, and user-centered digital experiences. I believe great design
                is invisible: it simplifies complexity and works effortlessly.
              </p>
              <p>
                My expertise spans the <strong>entire product design lifecycle</strong>, including
                user research, information architecture, wireframing, UI design, design systems,
                prototyping, usability testing, and developer handoff.
              </p>
              <p>
                I integrate <strong>AI-powered design and agentic workflows</strong> using{' '}
                <strong>
                  Figma MCP, Firecrawl MCP, Claude Code, Visual Studio Code, and Readdy.ai
                </strong>{' '}
                to accelerate research, explore creative solutions, and build functional prototypes,
                bridging the gap between design and development.
              </p>
              <p>
                I leverage <strong>Claude Skills</strong>&nbsp;- Unslop, Figma Use, Figma Generate
                Design, UI/UX Pro Max, Frontend Design, Mobile Native, Better UI, and Design Taste
                Frontend&nbsp;- to enhance design quality, usability, responsiveness, and
                design-to-code workflows.
              </p>
              <p>
                For design inspiration and industry best practices, I actively explore{' '}
                <strong>
                  Mobbin, Dribbble, Behance, Awwwards, Refero, and{' '}
                  <span className="about__keep">Land-book</span>
                </strong>{' '}
                while maintaining originality in my work.
              </p>
              <p>
                I currently work at{' '}
                <strong>
                  EC Infosolutions <span className="about__keep">Pvt. Ltd.</span>
                </strong>
                , contributing to{' '}
                <strong>8+ production applications across 7 industry domains</strong>&nbsp;- AI,
                FinTech, SaaS, Wellness, Maritime, Enterprise, and Utilities.
              </p>
              <p>
                I completed my UI/UX design training at{' '}
                <strong>
                  <span className="about__keep">Felix-IT</span> Systems
                </strong>{' '}
                and hold an <strong>M.Sc. in Zoology (2022)</strong>, bringing an analytical and
                multidisciplinary perspective to design.
              </p>
              <p>
                I'm open to{' '}
                <strong>
                  full-time opportunities, freelance projects, and remote collaborations worldwide
                </strong>
                , specializing in product design, UX audits, design systems, mobile apps, responsive
                web platforms, and <span className="about__keep">AI-assisted</span> prototyping.
              </p>
              <p>
                Driven by <strong>design, technology, and artificial intelligence</strong>, I aim to
                create innovative, future-ready digital experiences that deliver meaningful value to
                users and businesses.
              </p>
            </div>

            <a
              href={RESUME}
              onClick={viewResume}
              target="_blank"
              rel="noopener noreferrer"
              className="about__resume"
              data-reveal
              data-cursor
            >
              Resume
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path
                  d="M9 3v9M5 8l4 4 4-4M4 14h10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>

        <div ref={certsRef} className="about__certs" data-reveal>
          <h3 className="about__certs-heading">Certifications</h3>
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
