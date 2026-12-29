import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';
import './NotFound.css';

export default function NotFound() {
  usePageMeta(null);
  const navigate = useNavigate();

  const goHome = useCallback(() => {
    navigate('/');
  }, [navigate]);

  return (
    <>
      <main id="main" tabIndex={-1} className="not-found">
        <div className="not-found__content">
          <span className="not-found__code">404</span>
          <h1 className="not-found__title">Page not found</h1>
          <p className="not-found__desc">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <button className="not-found__btn" onClick={goHome} data-cursor>
            Back to Home
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 8H13M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          {/* the button needs the script; the plain HTML gets a link */}
          {import.meta.env.SSR && <a href="/">Back to Home</a>}
        </div>
      </main>
    </>
  );
}
