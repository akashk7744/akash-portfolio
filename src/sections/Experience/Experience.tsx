import { useInView } from 'react-intersection-observer';
import { EXPERIENCES } from '@/data/experience';
import { ExperienceCard } from '@/pages/Experience';
import '@/pages/Experience.css';
import './Experience.css';

const STATS = [
  { value: '3', label: 'Years Experience' },
  { value: '1', label: 'Company' },
  { value: '20+', label: 'Projects Delivered' },
];

export default function Experience() {
  const { ref, inView } = useInView({ threshold: 0.1, triggerOnce: true });
  const { ref: statsRef, inView: statsInView } = useInView({ threshold: 0.3, triggerOnce: true });

  return (
    <section className="exp-home" id="experience">
      <div className="exp-home__header" ref={ref}>
        <p className={`section-eyebrow ${inView ? 'in-view' : ''}`}>
          <span className="eyebrow-line" />
          Career Journey
        </p>
        <h2 className={`section-title ${inView ? 'in-view' : ''}`}>
          Where craft
          <br />
          <em>meets career</em>
        </h2>
      </div>

      <div className="exp-home__stats" ref={statsRef}>
        <div className={`exp-home__stats-inner ${statsInView ? 'in-view' : ''}`}>
          {STATS.map((s) => (
            <div key={s.label} className="exp-home__stat">
              <span className="exp-home__stat-value">{s.value}</span>
              <span className="exp-home__stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="exp-home__timeline-heading">Timeline</p>
      <div className="exp-home__timeline">
        {EXPERIENCES.map((exp, i) => (
          <ExperienceCard key={exp.id} exp={exp} index={i} />
        ))}
      </div>
    </section>
  );
}
