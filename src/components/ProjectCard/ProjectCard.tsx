import { memo, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import WalletCard from './WalletCard';
import { cardDomId } from '@/hooks/useCardReturn';
import type { Project } from '@/types';
import './ProjectCard.css';

interface ProjectCardProps {
  project: Project;
  index: number;
}

const ProjectCard = memo(function ProjectCard({ project, index }: ProjectCardProps) {
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true });
  const innerRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  // the wallet is the default; the folder is kept as an opt-out per project
  const isWallet = project.cardStyle !== 'folder';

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

  // after the hooks, so the two treatments can't desync the hook order
  if (isWallet) return <WalletCard project={project} index={index} />;

  return (
    <Link
      to={`/project/${project.slug}`}
      state={{ from: pathname, card: project.slug }}
      id={cardDomId(project.slug)}
      ref={ref}
      className={`folder-card ${inView ? 'in-view' : ''}`}
      style={
        {
          '--delay': `${index * 0.12}s`,
          '--accent': project.color,
          '--logo-bg': project.logoBg,
        } as React.CSSProperties
      }
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      data-cursor
    >
      <div className="folder-card__inner" ref={innerRef}>
        <span className="folder-card__tab">
          {project.id} · {project.year}
        </span>
        <span className="folder-card__back" aria-hidden="true" />

        <span className={`folder-card__logo folder-card__logo--${project.imageType}`}>
          <img src={project.image} alt={`${project.title} logo`} loading="lazy" />
        </span>

        {/* The front is the glass. It sits over the logo tile, so the tile's colour
            shows through it - that translucency is what makes the folder read as
            holding something rather than being a flat coloured panel. */}
        <span className="folder-card__front">
          <span className="folder-card__cat">{project.category}</span>
          <h3 className="folder-card__title">{project.title}</h3>
          <p className="folder-card__desc">{project.desc}</p>

          <span className="folder-card__footer">
            <span className="folder-card__role">{project.role}</span>
            <span className="folder-card__arrow" aria-label={`View ${project.title}`}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M6 14L14 6M7.5 6H14v6.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </span>
        </span>
      </div>
    </Link>
  );
});

export default ProjectCard;
