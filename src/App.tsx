import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Cursor from '@/components/Cursor';
import Intro from '@/components/Intro';
import ScrollProgress from '@/components/ScrollProgress';
import type { CardReturn } from '@/hooks/useCardReturn';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useMagnetic } from '@/hooks/useMagnetic';
import Home from '@/pages/Home';
import Projects from '@/pages/Projects';
import ProjectDetail from '@/pages/ProjectDetail';
import NotFound from '@/pages/NotFound';
import './index.css';
import './App.css';

function ScrollToTop() {
  const { pathname, state } = useLocation();
  /* A back link returning to a project card owns the scroll position — the
     landing page scrolls to that card itself, so don't fight it to the top. */
  const restoringCard = Boolean((state as CardReturn | null)?.restoreCard);

  useEffect(() => {
    if (restoringCard) return;
    window.scrollTo(0, 0);
  }, [pathname, restoringCard]);

  return null;
}

export default function App() {
  useSmoothScroll();
  useMagnetic();

  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Intro />
        <ScrollProgress />
        <Cursor />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/project/:slug" element={<ProjectDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}
