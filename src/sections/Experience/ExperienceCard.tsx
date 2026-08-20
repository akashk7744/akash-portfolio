import { memo } from 'react';
import { useInView } from 'react-intersection-observer';
import { MapPin } from 'lucide-react';
import { EXPERIENCES } from '@/data/experience';
import type { Experience as ExperienceType } from '@/types';
import './ExperienceCard.css';

export const ExperienceCard = memo(function ExperienceCard({
  exp,
  index,
}: {
  exp: ExperienceType;
  index: number;
}) {
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true });

  return (
    <article
      ref={ref}
      className={`exp-card ${inView ? 'in-view' : ''}`}
      style={{ '--delay': `${index * 0.15}s`, '--accent': exp.color } as React.CSSProperties}
    >
      <div className="exp-card__marker">
        <span className="exp-card__index">{exp.id}</span>
        <div className="exp-card__dot" />
        {index < EXPERIENCES.length - 1 && <div className="exp-card__stem" />}
      </div>

      <div className="exp-card__content">
        <div className="exp-card__top">
          <div className="exp-card__heading">
            {exp.logo && (
              <img
                src={exp.logo}
                alt={`${exp.company} logo`}
                className="exp-card__logo"
                loading="lazy"
                decoding="async"
              />
            )}
            <div>
              <h3 className="exp-card__company">
                {exp.url ? (
                  <a
                    href={exp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="exp-card__company-link"
                    data-cursor
                  >
                    {exp.company}
                  </a>
                ) : (
                  exp.company
                )}
              </h3>
              <p className="exp-card__role">{exp.role}</p>
            </div>
          </div>
          <span className="exp-card__period">{exp.period}</span>
        </div>

        <span className="exp-card__location">
          <MapPin size={12} strokeWidth={2} />
          {exp.location}
        </span>

        <p className="exp-card__desc">{exp.desc}</p>

        <ul className="exp-card__highlights">
          {exp.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>

        <div className="exp-card__tags">
          {exp.tags.map((t) => (
            <span key={t} className="exp-card__tag">
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
});

export default ExperienceCard;
