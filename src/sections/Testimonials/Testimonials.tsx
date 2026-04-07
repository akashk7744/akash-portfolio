import { useState, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import { TESTIMONIALS } from '@/data/testimonials';
import './Testimonials.css';

export default function Testimonials() {
  const [active, setActive] = useState(0);
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true });

  const handleDotClick = useCallback((i: number) => {
    setActive(i);
  }, []);

  return (
    <section className="testimonials" ref={ref}>
      <div className="testimonials__header">
        <p className={`section-eyebrow ${inView ? 'in-view' : ''}`}>
          <span className="eyebrow-line" />
          Kind Words
        </p>
        <h2 className={`section-title ${inView ? 'in-view' : ''}`}>
          What collaborators
          <br />
          <em>say</em>
        </h2>
      </div>

      <div className={`testimonials__body ${inView ? 'in-view' : ''}`}>
        <div className="testimonials__quote-wrap">
          <div className="testimonials__mark" aria-hidden="true">
            "
          </div>
          {TESTIMONIALS.map((t, i) => (
            <blockquote
              key={i}
              className={`testimonials__quote ${i === active ? 'active' : ''}`}
              style={{ '--accent': t.color } as React.CSSProperties}
              aria-hidden={i !== active}
            >
              <p>{t.quote}</p>
              <footer>
                <div className="testimonials__avatar" style={{ background: t.color }}>
                  {t.company}
                </div>
                <div>
                  <strong>{t.name}</strong>
                  <span>{t.role}</span>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>

        <div className="testimonials__nav" role="tablist">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              className={`testimonials__dot ${i === active ? 'active' : ''}`}
              onClick={() => handleDotClick(i)}
              aria-label={`Testimonial ${i + 1}`}
              role="tab"
              aria-selected={i === active}
              data-cursor
            />
          ))}
        </div>
      </div>
    </section>
  );
}
