import { memo } from 'react';
import { useInView } from 'react-intersection-observer';
import { SKILLS } from '@/data/skills';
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

  return (
    <section className="about" id="about" ref={ref}>
      <div className="about__inner">
        <div className="about__left">
          <p className={`section-eyebrow ${inView ? 'in-view' : ''}`}>
            <span className="eyebrow-line" />
            About Me
          </p>
          <h2 className={`section-title about__title ${inView ? 'in-view' : ''}`}>
            I turn chaos into
            <br />
            <em>clarity</em>
          </h2>
          <div className={`about__portrait ${inView ? 'in-view' : ''}`}>
            <div className="about__portrait-inner">
              <div className="about__initials">AK</div>
              <div className="about__portrait-deco" />
            </div>
          </div>
        </div>

        <div className="about__right">
          <div className={`about__bio ${inView ? 'in-view' : ''}`}>
            <p>
              Hi, I'm <strong>Akash Khangare</strong> — a UI/UX Designer based in Pune, passionate
              about creating user-centered designs that are both aesthetically pleasing and
              functional. I believe great design is invisible: it just works.
            </p>
            <p>
              I turn ambiguity into <strong>clear product design direction</strong> and ship with
              cross-functional teams at speed — translating messy, complex problems into focused,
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
    </section>
  );
}
