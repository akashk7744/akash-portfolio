import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import { PROJECTS } from '@/data/projects';
import type { Project } from '@/types';
import './Work.css';

const PROJECT_SLUGS: Record<string, string> = {
  '01': 'bloom-finance',
  '02': 'forma-studio',
  '03': 'aether-health',
  '04': 'kinetic-commerce',
};

interface ProjectCardProps {
  project: Project;
  index: number;
}

const ProjectCard = memo(function ProjectCard({ project, index }: ProjectCardProps) {
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true });
  const slug = PROJECT_SLUGS[project.id];

  return (
    <Link
      to={`/project/${slug}`}
      ref={ref}
      className={`project-card ${inView ? 'in-view' : ''}`}
      style={{ '--delay': `${index * 0.12}s`, '--accent': project.color } as React.CSSProperties}
      data-cursor
    >
      <div className="project-card__top">
        <div className="project-card__meta">
          <span className="project-card__id">{project.id}</span>
          <span className="project-card__year">{project.year}</span>
        </div>
        <div className="project-card__visual">
          <div className="project-card__mock">
            <div className="mock-bar" />
            <div className="mock-content">
              <div className="mock-rect" style={{ background: project.color, opacity: 0.2 }} />
              <div className="mock-lines">
                <span />
                <span />
                <span style={{ width: '60%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="project-card__body">
        <p className="project-card__cat">{project.category}</p>
        <h3 className="project-card__title">{project.title}</h3>
        <p className="project-card__desc">{project.desc}</p>
        <div className="project-card__tags">
          {project.tags.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>
        <div className="project-card__footer">
          <span className="project-card__role">{project.role}</span>
          <span className="project-card__arrow" aria-label={`View ${project.title}`}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M4 10H16M12 6l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
});

export default function Work() {
  const { ref, inView } = useInView({ threshold: 0.1, triggerOnce: true });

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
        {PROJECTS.map((p, i) => (
          <ProjectCard key={p.id} project={p} index={i} />
        ))}
      </div>

      <div className="work__more">
        <Link to="/experience" className="work__more-btn" data-cursor>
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
      </div>
    </section>
  );
}
