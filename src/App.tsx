import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Cursor from '@/components/Cursor';
import ScrollProgress from '@/components/ScrollProgress';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useMagnetic } from '@/hooks/useMagnetic';
import Home from '@/pages/Home';
import Projects from '@/pages/Projects';
import ProjectDetail from '@/pages/ProjectDetail';
import Experience from '@/pages/Experience';
import NotFound from '@/pages/NotFound';
import './index.css';
import './App.css';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  useSmoothScroll();
  useMagnetic();

  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        <ScrollProgress />
        <Cursor />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/project/:slug" element={<ProjectDetail />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}
