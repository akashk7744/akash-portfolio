import { useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PROJECT_DETAILS } from '@/data/projectDetails';
import { useCardOrigin, type CardReturn } from '@/hooks/useCardReturn';
import Footer from '@/components/Footer';
import './ProjectDetail.css';

function ProjectHero({
  detail,
  back,
}: {
  detail: (typeof PROJECT_DETAILS)[string];
  back: BackTarget;
}) {
  const { ref, inView } = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <section
      className="pd-hero"
      ref={ref}
      style={{ '--accent': detail.color } as React.CSSProperties}
    >
      <div className={`pd-hero__inner ${inView ? 'in-view' : ''}`}>
        <Link to={back.to} state={back.state} className="pd-hero__back" data-cursor>
          <ArrowLeft size={16} strokeWidth={2} />
          {back.label}
        </Link>
        <div className="pd-hero__meta">
          <span className="pd-hero__cat">{detail.category}</span>
          <span className="pd-hero__divider" />
          <span className="pd-hero__year">{detail.year}</span>
        </div>
        <h1 className="pd-hero__title">{detail.title}</h1>
        <p className="pd-hero__desc">{detail.heroDesc}</p>
        {detail.link && (
          <a
            className="pd-hero__link"
            href={detail.link}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor
          >
            {detail.linkLabel ?? 'View Live'}
            <ArrowRight size={16} strokeWidth={2} />
          </a>
        )}
        <div className="pd-hero__info">
          <div className="pd-hero__info-item">
            <span className="pd-hero__info-label">Role</span>
            <span className="pd-hero__info-value">{detail.role}</span>
          </div>
          <div className="pd-hero__info-item">
            <span className="pd-hero__info-label">Client</span>
            <span className="pd-hero__info-value">{detail.client}</span>
          </div>
          <div className="pd-hero__info-item">
            <span className="pd-hero__info-label">Duration</span>
            <span className="pd-hero__info-value">{detail.duration}</span>
          </div>
        </div>
      </div>

      <div className={`pd-hero__visual ${inView ? 'in-view' : ''}`}>
        <div className={`pd-hero__thumb pd-hero__thumb--${detail.imageType}`}>
          <img src={detail.image} alt={`${detail.title} logo`} />
        </div>
      </div>
    </section>
  );
}

function MetricsSection({
  metrics,
  color,
}: {
  metrics: { label: string; value: string }[];
  color: string;
}) {
  const { ref, inView } = useInView({ threshold: 0.2, triggerOnce: true });

  return (
    <section className="pd-metrics" ref={ref}>
      <div className="pd-metrics__grid">
        {metrics.map((m, i) => (
          <div
            key={m.label}
            className={`pd-metric ${inView ? 'in-view' : ''}`}
            style={{ '--delay': `${i * 0.1}s`, '--accent': color } as React.CSSProperties}
          >
            <span className="pd-metric__value">{m.value}</span>
            <span className="pd-metric__label">{m.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function GallerySection({ screenshots, title }: { screenshots: string[]; title: string }) {
  const { ref, inView } = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <section className="pd-gallery" ref={ref}>
      <div className={`pd-gallery__inner ${inView ? 'in-view' : ''}`}>
        <p className="section-eyebrow">
          <span className="eyebrow-line" />
          Screens
        </p>
        <h2 className="pd-section__title">A look inside</h2>
      </div>
      <div className="pd-gallery__scroll">
        {screenshots.map((src, i) => (
          <figure
            key={src}
            className={`pd-shot ${inView ? 'in-view' : ''}`}
            style={{ '--delay': `${i * 0.08}s` } as React.CSSProperties}
          >
            <img src={src} alt={`${title} screen ${i + 1}`} loading="lazy" />
          </figure>
        ))}
      </div>
    </section>
  );
}

function CaseStudySection({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
}) {
  const { ref, inView } = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <section className="pd-section" ref={ref}>
      <div className={`pd-section__inner ${inView ? 'in-view' : ''}`}>
        <p className="section-eyebrow">
          <span className="eyebrow-line" />
          {eyebrow}
        </p>
        <h2 className="pd-section__title">{title}</h2>
        {children}
      </div>
    </section>
  );
}

/* The back link retraces the step that got here: a card opened from /projects
   goes back to /projects, one opened from the home grid goes back to that grid —
   in both cases landing on the card itself, not the top of the page. Opening a
   detail URL cold has no such step to retrace, so it falls back to home. */
interface BackTarget {
  to: string;
  label: string;
  state?: CardReturn;
}

function useBackTarget(): BackTarget {
  const { from, card } = useCardOrigin();
  const state = card ? { restoreCard: card } : undefined;

  if (from === '/projects') {
    return { to: '/projects', label: 'Back to Projects', state };
  }
  if (from === '/') {
    return { to: '/', label: 'Back to Work', state };
  }
  return { to: '/', label: 'Back to Home' };
}

export default function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const back = useBackTarget();

  const detail = slug ? PROJECT_DETAILS[slug] : undefined;

  const goHome = useCallback(() => navigate('/'), [navigate]);

  if (!detail) {
    return (
      <>
        <section className="pd-not-found">
          <h1>Project not found</h1>
          <button className="pd-not-found__btn" onClick={goHome} data-cursor>
            Back to Home
          </button>
        </section>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{detail.title} — Akash Khangare</title>
        <meta name="description" content={detail.heroDesc} />
      </Helmet>
      <main className="pd">
        <ProjectHero detail={detail} back={back} />

        {detail.metrics.length > 0 && (
          <MetricsSection metrics={detail.metrics} color={detail.color} />
        )}

        <CaseStudySection eyebrow="The Problem" title="Challenge">
          <p className="pd-section__text">{detail.challenge}</p>
        </CaseStudySection>

        <CaseStudySection eyebrow="The Solution" title="Approach">
          <p className="pd-section__text">{detail.approach}</p>
        </CaseStudySection>

        {detail.screenshots && detail.screenshots.length > 0 && (
          <GallerySection screenshots={detail.screenshots} title={detail.title} />
        )}

        <section className="pd-process">
          <div className="pd-process__inner">
            <p className="section-eyebrow">
              <span className="eyebrow-line" />
              Design Process
            </p>
            <h2 className="pd-section__title">How we got there</h2>
            <div className="pd-process__grid">
              {detail.process.map((step, i) => (
                <ProcessCard key={step.title} step={step} index={i} />
              ))}
            </div>
          </div>
        </section>

        <CaseStudySection eyebrow="The Impact" title="Outcome">
          <p className="pd-section__text">{detail.outcome}</p>
          <div className="pd-tools">
            <span className="pd-tools__label">Tools Used</span>
            <div className="pd-tools__list">
              {detail.tools.map((t) => (
                <span key={t} className="pd-tool">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </CaseStudySection>
      </main>
      <Footer />
    </>
  );
}

function ProcessCard({ step, index }: { step: { title: string; desc: string }; index: number }) {
  const { ref, inView } = useInView({ threshold: 0.2, triggerOnce: true });

  return (
    <div
      ref={ref}
      className={`pd-process-card ${inView ? 'in-view' : ''}`}
      style={{ '--delay': `${index * 0.12}s` } as React.CSSProperties}
    >
      <span className="pd-process-card__num">{String(index + 1).padStart(2, '0')}</span>
      <h3 className="pd-process-card__title">{step.title}</h3>
      <p className="pd-process-card__desc">{step.desc}</p>
    </div>
  );
}
