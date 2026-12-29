import { useEffect, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PROJECTS } from '@/data/projects';
import { PROJECT_DETAILS } from '@/data/projectDetails';
import { CASES } from './cases';
import { Reveal } from './shared';
import { brandOf } from './utils';

/* Ordered by the work grid - the sequence a reader steps through should be the
   one they saw on the way in. Filtered to entries with a case study, so the
   pager can never link to a "Project not found" page. */
const CASE_STUDIES = PROJECTS.filter(
  (project) => PROJECT_DETAILS[project.slug] && CASES[project.slug],
);

/**
 * One end of the pager. The destination names itself - label, title and
 * category - and carries its own accent, so hovering previews the colour of
 * the case study you are about to open.
 */
function PagerLink({ project, dir }: { project: (typeof PROJECTS)[number]; dir: 'prev' | 'next' }) {
  const isNext = dir === 'next';
  const Arrow = isNext ? ArrowRight : ArrowLeft;

  return (
    <Link
      to={`/project/${project.slug}`}
      className={`pd-pager__link pd-pager__link--${dir}`}
      style={{ '--pager-accent': brandOf(project.slug, project.color) } as CSSProperties}
      rel={dir}
      aria-label={`${isNext ? 'Next' : 'Previous'} project: ${project.title}`}
      data-cursor
    >
      <span className="pd-pager__dir">
        <Arrow className="pd-pager__arrow" size={13} strokeWidth={2.5} aria-hidden="true" />
        {isNext ? 'Next project' : 'Previous project'}
      </span>
      <span className="pd-pager__title">{project.title}</span>
      <span className="pd-pager__meta">{project.category}</span>
    </Link>
  );
}

/** Wraps at both ends: with nine case studies in a loop there is no last page. */
export default function Pager({ slug }: { slug: string }) {
  const here = CASE_STUDIES.findIndex((project) => project.slug === slug);
  const count = CASE_STUDIES.length;
  const prev = CASE_STUDIES[(here - 1 + count) % count];
  const next = CASE_STUDIES[(here + 1) % count];

  /* Fetch the two case studies this can lead to once the page has gone quiet,
     so following either link opens it straight away. */
  useEffect(() => {
    if (here === -1 || count < 2) return;
    const warm = () => {
      CASES[next.slug].preload();
      CASES[prev.slug].preload();
    };
    if (!window.requestIdleCallback) {
      const t = window.setTimeout(warm, 2000);
      return () => window.clearTimeout(t);
    }
    const id = window.requestIdleCallback(warm, { timeout: 4000 });
    return () => window.cancelIdleCallback(id);
  }, [here, count, next, prev]);

  if (here === -1 || count < 2) return null;

  return (
    <nav className="pd-pager" aria-label="More projects">
      <Reveal className="pd-pager__inner">
        <PagerLink project={prev} dir="prev" />
        <PagerLink project={next} dir="next" />
      </Reveal>
      <p className="pd-pager__credit">
        <span>
          Case study by{' '}
          <Link to="/" data-cursor>
            Akash Khangare
          </Link>
        </span>{' '}
        <Link to="/projects" data-cursor>
          See all projects
        </Link>
      </p>
    </nav>
  );
}
