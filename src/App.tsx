import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Cursor from '@/components/Cursor';
import Intro from '@/components/Intro';
import ScrollProgress from '@/components/ScrollProgress';
import type { CardReturn } from '@/hooks/useCardReturn';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
/* Home is the entry point for practically every visit, so it stays in the
   entry bundle - splitting it would only add a round trip before the first
   paint. The other routes are split out and then warmed on idle (see below), so
   they cost nothing up front yet are already cached before anyone navigates. */
import Home from '@/pages/Home';
const Projects = lazy(() => import('@/pages/Projects'));
const ProjectDetail = lazy(() => import('@/pages/ProjectDetail'));
const NotFound = lazy(() => import('@/pages/NotFound'));
import './index.css';
import './App.css';

function ScrollToTop() {
  const { pathname, state } = useLocation();
  /* A back link returning to a project card owns the scroll position - the
     landing page scrolls to that card itself, so don't fight it to the top. */
  const restoringCard = Boolean((state as CardReturn | null)?.restoreCard);

  useEffect(() => {
    if (restoringCard) return;
    window.scrollTo(0, 0);
  }, [pathname, restoringCard]);

  return null;
}

/**
 * Pull the route chunks down once the browser is otherwise idle. Navigation
 * then resolves from cache and never shows a Suspense gap, while the initial
 * load only pays for the route actually being viewed.
 */
function usePrefetchRoutes() {
  useEffect(() => {
    const warm = () => {
      import('@/pages/Projects');
      import('@/pages/ProjectDetail');
    };
    const ric = window.requestIdleCallback;
    if (ric) {
      const id = ric(warm, { timeout: 3000 });
      return () => window.cancelIdleCallback?.(id);
    }
    const t = setTimeout(warm, 1500);
    return () => clearTimeout(t);
  }, []);
}

export default function App() {
  useSmoothScroll();
  usePrefetchRoutes();

  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Intro />
        <ScrollProgress />
        <Cursor />
        {/* Each split route carries its own boundary rather than sharing one
            around <Routes>. Home holds two WebGL canvases, and r3f force-loses
            a canvas context when it unmounts - a boundary above the whole tree
            gives StrictMode's dev double-mount something to tear down and
            rebuild, and the rebuilt canvas inherits the dead context, so the
            wave and the lanyard render blank. Home never sits under a boundary
            now, so it mounts exactly once.

            The fallbacks are only ever reached on a cold deep link: the intro
            curtain covers the first load and the idle prefetch covers every
            navigation after it. A blank frame beats a spinner that would flash
            for a single paint. */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/projects"
            element={
              <Suspense fallback={null}>
                <Projects />
              </Suspense>
            }
          />
          <Route
            path="/project/:slug"
            element={
              <Suspense fallback={null}>
                <ProjectDetail />
              </Suspense>
            }
          />
          <Route
            path="*"
            element={
              <Suspense fallback={null}>
                <NotFound />
              </Suspense>
            }
          />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}
