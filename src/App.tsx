import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Cursor from '@/components/Cursor';
import ErrorBoundary from '@/components/ErrorBoundary';
import Intro from '@/components/Intro';
import { INTRO_PLAYS, introFont } from '@/components/Intro/plays';
import ResumeViewer from '@/components/ResumeViewer';
import ScrollManager from '@/components/ScrollManager';
import ScrollProgress from '@/components/ScrollProgress';
/* Home is the entry point for practically every visit, so it stays in the
   entry bundle - splitting it would only add a round trip before the first
   paint. The other routes are split out and then warmed on idle (see below), so
   they cost nothing up front yet are already cached before anyone navigates. */
import Home from '@/pages/Home';
const Projects = lazy(() => import('@/pages/Projects'));
const ProjectDetail = lazy(() => import('@/pages/project'));
const NotFound = lazy(() => import('@/pages/NotFound'));
import './fonts.css';
import './index.css';
import './App.css';

/* A browser asks for a webfont when it first lays out text set in it, which
   here is only once the whole page has been built - and each face that lands
   after that lays the page out again. These two are on every page, so they are
   asked for as soon as this script runs and are usually in hand by then. Not
   preloaded in index.html, where they would hold this script up instead. */
for (const face of ['1em Inter', '1em "DM Serif Display"'])
  document.fonts?.load(face).catch(() => {});

/**
 * Pull the route chunks down once the browser is otherwise idle. Navigation
 * then resolves from cache and never shows a Suspense gap, while the initial
 * load only pays for the route actually being viewed. The nine compositions
 * are warmed from the pages that link to them all; a visit that lands on a case
 * study leaves them alone, and the pager fetches the two either side of it.
 */
function PrefetchRoutes() {
  const onCaseStudy = useLocation().pathname.startsWith('/project/');
  useEffect(() => {
    const warm = () => {
      import('@/pages/Projects');
      import('@/pages/project').then((m) => (onCaseStudy ? undefined : m.warmCases()));
    };
    const ric = window.requestIdleCallback;
    if (ric) {
      const id = ric(warm, { timeout: 3000 });
      return () => window.cancelIdleCallback?.(id);
    }
    const t = setTimeout(warm, 1500);
    return () => clearTimeout(t);
  }, [onCaseStudy]);

  return null;
}

/**
 * False for the first paint only. The opening curtain is a few elements; the
 * page behind it is thousands, and laying them out takes a phone a second or
 * more. Rendered together, the screen stayed blank until all of it was done.
 * The curtain goes up first and the page is built behind it, inside the time
 * the curtain takes anyway. It waits for the curtain's typeface too: building
 * the page keeps the browser too busy to swap in a font that has already
 * arrived. With no curtain (see Intro/plays) there is nothing
 * to wait behind, and a background tab paints no frames to wait for.
 */
function useAfterCurtainPaints() {
  const [ready, setReady] = useState(() => !INTRO_PLAYS || document.hidden);
  useEffect(() => {
    if (ready) return;
    let live = true;
    let frame = 0;
    let task = 0;
    let fallback = 0;
    const show = () => setReady(true);
    introFont().then(() => {
      if (!live) return;
      // a task queued from a frame callback runs once that frame has painted
      frame = requestAnimationFrame(() => {
        task = window.setTimeout(show);
      });
      // in case the tab is hidden before that frame comes
      fallback = window.setTimeout(show, 500);
    });
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(task);
      window.clearTimeout(fallback);
    };
  }, [ready]);
  return ready;
}

export default function App() {
  const ready = useAfterCurtainPaints();

  return (
    <HelmetProvider>
      <BrowserRouter>
        {ready && <PrefetchRoutes />}
        <a
          className="skip-link"
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            const main = document.getElementById('main');
            main?.focus({ preventScroll: true });
            main?.scrollIntoView({ behavior: 'instant' });
          }}
        >
          Skip to content
        </a>
        <Intro />
        {ready && <Page />}
      </BrowserRouter>
    </HelmetProvider>
  );
}

/** A route that arrives as its own chunk: blank while it does, and a way out if
    it never does. */
function SplitRoute({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary resetKey={pathname}>
      <Suspense fallback={null}>{children}</Suspense>
    </ErrorBoundary>
  );
}

/** Everything behind the curtain. */
function Page() {
  return (
    <>
      <ScrollManager />
      <ScrollProgress />
      <Cursor />
      {/* Each split route carries its own boundary rather than sharing one
          around <Routes>. Home holds two WebGL canvases, and r3f force-loses
          a canvas context when it unmounts - a boundary above the whole tree
          gives StrictMode's dev double-mount something to tear down and
          rebuild, and the rebuilt canvas inherits the dead context, so the
          wave and the lanyard render blank. Home never sits under a boundary
          now, so it mounts exactly once.

          The fallbacks are only ever reached on a cold deep link: the idle
          prefetch covers every navigation after it. A blank frame beats a spinner that would flash
          for a single paint. */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/projects"
          element={
            <SplitRoute>
              <Projects />
            </SplitRoute>
          }
        />
        <Route
          path="/project/:slug"
          element={
            <SplitRoute>
              <ProjectDetail />
            </SplitRoute>
          }
        />
        <Route
          path="*"
          element={
            <SplitRoute>
              <NotFound />
            </SplitRoute>
          }
        />
      </Routes>
      <ResumeViewer />
    </>
  );
}
