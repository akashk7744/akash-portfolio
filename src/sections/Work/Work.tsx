import { memo, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import { PROJECTS } from '@/data/projects';
import type { Project } from '@/types';
import './Work.css';

interface ProjectCardProps {
  project: Project;
  index: number;
}

const ProjectCard = memo(function ProjectCard({ project, index }: ProjectCardProps) {
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true });
  const innerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((e: React.MouseEvent) => {
    const el = innerRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${px * 7}deg) rotateX(${-py * 7}deg)`;
  }, []);

  const handleLeave = useCallback(() => {
    if (innerRef.current) innerRef.current.style.transform = '';
  }, []);

  return (
    <Link
      to={`/project/${project.slug}`}
      ref={ref}
      className={`project-card ${inView ? 'in-view' : ''}`}
      style={{ '--delay': `${index * 0.12}s`, '--accent': project.color } as React.CSSProperties}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      data-cursor
    >
      <div className="project-card__inner" ref={innerRef}>
      <div className="project-card__top">
        <div className="project-card__meta">
          <span className="project-card__id">{project.id}</span>
          <span className="project-card__year">{project.year}</span>
        </div>
        <div className={`project-card__thumb project-card__thumb--${project.imageType}`}>
          <img src={project.image} alt={`${project.title} logo`} loading="lazy" />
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
        <Link to="/experience" className="work__more-btn" data-cursor data-magnetic>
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
