import { Link } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import ProjectCard from '@/components/ProjectCard';
import { PROJECTS } from '@/data/projects';
import './Work.css';

/* The home grid is a teaser — the full set lives on /projects. */
const HOME_PROJECT_COUNT = 6;

export default function Work() {
  const { ref, inView } = useInView({ threshold: 0.1, triggerOnce: true });

  const featured = PROJECTS.slice(0, HOME_PROJECT_COUNT);
  const remaining = PROJECTS.length - featured.length;

  return (
    <section className="work" id="work">
      <div className="work__header" ref={ref}>
        <p className={`section-eyebrow ${inView ? 'in-view' : ''}`}>
          <span className="eyebrow-line" />
          Selected Work
        </p>
        <h2 className={`section-title ${inView ? 'in-view' : ''}`}>
          Projects that <em>define</em>
          <br /> the craft
        </h2>
      </div>

      <div className="work__grid">
        {featured.map((p, i) => (
          <ProjectCard key={p.id} project={p} index={i} />
        ))}
      </div>

      <div className="work__more">
        <Link to="/projects" className="work__more-btn" data-cursor data-magnetic>
          See All Projects
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path
              d="M3 9H15M11 5l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
        {remaining > 0 && (
          <span className="work__more-count">
            {remaining} more {remaining === 1 ? 'project' : 'projects'}
          </span>
        )}
      </div>
    </section>
  );
}
