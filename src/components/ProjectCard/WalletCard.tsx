import { memo, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import { cardDomId } from '@/hooks/useCardReturn';
import type { Project } from '@/types';
import './WalletCard.css';

/* Wallet treatment: a card sitting in a leather pocket.

   The pocket's silhouette - rounded rect whose top edge dips in the middle where
   the card comes out - is not something border-radius can express, so it is cut
   with an SVG mask instead. STITCH traces the same silhouette a few units inside
   it. The two are authored from one geometry and have to be edited together, or
   the thread drifts off the leather. */

const POCKET =
  'M0 44C0 29 11 18 26 18L110 18C200 18 215 88 300 88C385 88 400 18 490 18L574 18C589 18 600 29 600 44L600 254C600 269 589 280 574 280L26 280C11 280 0 269 0 254Z';

const STITCH =
  'M13 45C13 37 19 31 27 31L112 31C196 31 212 100 300 100C388 100 404 31 488 31L573 31C581 31 587 37 587 45L587 253C587 261 581 267 573 267L27 267C19 267 13 261 13 253Z';

/* Handed to CSS as a variable so the silhouette lives in exactly one place -
   duplicating the path into the stylesheet would let the mask and the shape
   drift apart on the next edit. */
const POCKET_MASK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 280' preserveAspectRatio='none'%3E%3Cpath d='${POCKET}' fill='%23000'/%3E%3C/svg%3E")`;

const WalletCard = memo(function WalletCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true });
  const innerRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  /* Tags the category already names are dropped - SailorsHUB is "Social · Mobile
     App" with a "Mobile App" tag, so printing both put the same words on two
     consecutive lines. Filtering rather than slicing a fixed index keeps that
     true for projects whose tags are ordered differently. */
  const category = project.category.toLowerCase();
  const tagLine = project.tags
    .filter((t) => !category.includes(t.toLowerCase()))
    .slice(0, 2)
    .join('  ·  ');

  const handleMove = useCallback((e: React.MouseEvent) => {
    const el = innerRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${px * 6}deg) rotateX(${-py * 6}deg)`;
  }, []);

  const handleLeave = useCallback(() => {
    if (innerRef.current) innerRef.current.style.transform = '';
  }, []);

  return (
    <Link
      to={`/project/${project.slug}`}
      state={{ from: pathname, card: project.slug }}
      id={cardDomId(project.slug)}
      ref={ref}
      className={`wallet-card ${inView ? 'in-view' : ''}`}
      style={
        {
          '--delay': `${index * 0.12}s`,
          '--accent': project.color,
          '--pocket-mask': POCKET_MASK,
        } as React.CSSProperties
      }
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      data-cursor
    >
      <div className="wallet-card__inner" ref={innerRef}>
        {/* Everything readable lives in the top row - that is the only part of
            the slip standing above the leather. The rest of its height is just
            the body of the card disappearing into the pocket. */}
        <span className="wallet-card__slip">
          <span className="wallet-card__slip-row">
            <span className="wallet-card__meta">
              <span className="wallet-card__cat">{project.category}</span>
              <span className="wallet-card__tags">{tagLine}</span>
              <span className="wallet-card__year">Since {project.year}</span>
            </span>
            <span className={`wallet-card__mark wallet-card__mark--${project.imageType}`}>
              <img src={project.image} alt={`${project.title} logo`} loading="lazy" />
            </span>
          </span>
        </span>

        {/* The wrapper exists purely to carry the drop shadow - see the note in
            the stylesheet on why it cannot live on the pocket itself. */}
        <span className="wallet-card__pocket-wrap">
          <span className="wallet-card__pocket">
            <span className="wallet-card__grain" aria-hidden="true" />

            <svg
              className="wallet-card__stitch"
              viewBox="0 0 600 280"
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
            >
              <path d={STITCH} />
            </svg>

            <span className="wallet-card__body">
              <h3 className="wallet-card__title">{project.title}</h3>
              <p className="wallet-card__desc">{project.desc}</p>

              <span className="wallet-card__actions">
                <span className="wallet-card__icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path
                      d="M3.5 9h11M10.5 5l4 4-4 4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </span>
            </span>
          </span>
        </span>
      </div>
    </Link>
  );
});

export default WalletCard;
