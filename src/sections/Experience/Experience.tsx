import { EXPERIENCES } from '@/data/experience';
import { ExperienceCard } from './ExperienceCard';
import './Experience.css';

const STATS = [
  { value: '3+', label: 'Years Experience' },
  { value: '1', label: 'Company' },
  { value: '20+', label: 'Projects Delivered' },
];

export default function Experience() {
  return (
    <section className="exp-home" id="experience">
      <div className="exp-home__header">
        <p className="section-eyebrow" data-reveal="left">
          <span className="eyebrow-line" />
          Career Journey
        </p>
        <h2 className="section-title" data-reveal>
          Where craft
          <br />
          <em>meets career</em>
        </h2>
      </div>

      <div className="exp-home__stats">
        <div className="exp-home__stats-inner" data-reveal>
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
        {EXPERIENCES.map((exp) => (
          <ExperienceCard key={exp.id} exp={exp} />
        ))}
      </div>
    </section>
  );
}
