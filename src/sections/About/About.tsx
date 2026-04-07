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
              <div className="about__initials">AS</div>
              <div className="about__portrait-deco" />
            </div>
          </div>
        </div>

        <div className="about__right">
          <div className={`about__bio ${inView ? 'in-view' : ''}`}>
            <p>
              Hi, I'm <strong>Arya Sharma</strong> — a product designer based in Mumbai with 5+
              years crafting interfaces that solve real problems for real people. I believe great
              design is invisible: it just works.
            </p>
            <p>
              My process blends deep user empathy with systems thinking. I spend as much time in
              user interviews as I do in Figma — because the best interfaces emerge from genuine
              understanding, not assumptions.
            </p>
            <p>
              Previously at <strong>Razorpay</strong>, <strong>Meesho</strong>, and a handful of
              early-stage startups where I wore every design hat imaginable.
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
