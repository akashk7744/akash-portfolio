import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import { PROJECT_DETAILS } from '@/data/projectDetails';
import { PROJECTS } from '@/data/projects';
import { useCardOrigin } from '@/hooks/useCardReturn';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Lightbox from '@/components/Lightbox';
import NotFound from './NotFound';
import ChapterRail from './project/ChapterRail';
import CaseBar from './project/CaseBar';
import Pager from './project/Pager';
import { CASES } from './project/cases';
import { brandOf, type BackTarget } from './project/utils';
/* Both here rather than with the compositions, which are chunks of their own:
   a composition's stylesheet then always loads after these two, whichever case
   is opened first, and can override them. */
import './project/study.css';
import './project/shared.css';

/* The back link retraces the step that got here: a card opened from /projects
   goes back to /projects, one opened from the home grid goes back to that grid -
   landing on the card itself, not the top of the page. A cold deep link has no
   such step, so it falls back to home. */
function useBackTarget(): BackTarget {
  const { from, card } = useCardOrigin();
  const state = card ? { restoreCard: card } : undefined;

  if (from === '/projects') return { to: '/projects', label: 'Back to Projects', state };
  if (from === '/') return { to: '/', label: 'Back to Work', state };
  return { to: '/', label: 'Back to Home' };
}

/* These two open on a deep ground, where the bar's ink links would be lost. */
const DARK_HEROES = new Set(['sailorshub', 'culture-max']);

/* The grid owns the running order and every card wears its id, so the case
   study reads the same catalogue number. */
const ISSUE_BY_SLUG = new Map(PROJECTS.map((p) => [p.slug, p.id]));

/**
 * The case study page. It owns everything that is the same on every project -
 * the route, the head, the back target, the lightbox, the rail, the pager and
 * the footer - and hands the composition itself to the project's own case in
 * ./project/cases. Each case is laid out for its project; none is a template
 * filled in with another project's content.
 */
export default function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const back = useBackTarget();
  /* The open screenshot belongs to the project it was opened on, so paging to
     another project closes the viewer without an effect to reset it. */
  const [shot, setShot] = useState<{ slug: string; index: number } | null>(null);
  const shotIndex = shot && shot.slug === slug ? shot.index : null;
  const openShot = useCallback(
    (index: number | null) => {
      setShot(index === null || !slug ? null : { slug, index });
    },
    [slug],
  );

  const detail = slug ? PROJECT_DETAILS[slug] : undefined;
  const entry = slug ? CASES[slug] : undefined;
  /* Held for as long as the project is: the entry swaps its lazy stand-in for
     the real component once that has loaded, and picking that up halfway
     through a visit would remount the page. */
  const Component = useMemo(() => entry?.Component, [entry]);
  const screenshots = useMemo(() => detail?.screenshots ?? [], [detail]);

  const closeShot = useCallback(() => setShot(null), []);
  const shotAlt = useCallback(
    (i: number) => {
      const caption = entry?.captions?.[i] ?? detail?.caseStudy?.captions?.[i];
      const title = detail?.title ?? 'Project';
      return caption ? `${title} - ${caption}` : `${title} screen ${i + 1}`;
    },
    [detail, entry],
  );

  if (!detail || !entry || !Component) {
    return <NotFound />;
  }

  const { chapters } = entry;
  const issue = ISSUE_BY_SLUG.get(detail.slug) ?? '01';

  return (
    <>
      <Helmet>
        {/* one string child: react-helmet drops a <title> built from several */}
        <title>{`${detail.title} - Akash Khangare`}</title>
        <meta name="description" content={detail.heroDesc} />
      </Helmet>

      <Nav dark={DARK_HEROES.has(detail.slug)} />
      <main
        id="main"
        tabIndex={-1}
        /* keyed by slug so paging between projects remounts the composition
           and its entrances play again */
        key={detail.slug}
        className={`pd pd--${detail.slug}`}
        style={{ '--accent': detail.color, '--brand': brandOf(detail.slug, detail.color) } as CSSProperties}
      >
        <ChapterRail chapters={chapters} />
        <Component detail={detail} back={back} issue={issue} open={openShot} />
        <Pager slug={detail.slug} />
        <CaseBar chapters={chapters} back={back} title={detail.title} />
      </main>

      <Lightbox
        images={screenshots}
        index={shotIndex}
        alt={shotAlt}
        onClose={closeShot}
        onNavigate={openShot}
      />

      <Footer />
    </>
  );
}
