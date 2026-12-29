import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Download, ExternalLink, X, ZoomIn, ZoomOut } from 'lucide-react';
import PAGES from 'virtual:resume-pages';
import { useBackCloses } from '@/hooks/useBackCloses';
import { OPEN_EVENT, RESUME } from './open';
import './ResumeViewer.css';

/**
 * The résumé on a phone or tablet: its pages full screen, with a download
 * button, which the browser's own PDF viewer there does not offer. Mounted once
 * and opened by any link to the résumé (see ./open). The pages are pictures, so
 * the PDF itself, with its live links, stays one tap away.
 */
export default function ResumeViewer() {
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => {
      setZoomed(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  const onClosed = useCallback(() => setOpen(false), []);
  const close = useBackCloses('resume', open, onClosed);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  /* Zooming keeps the spot that was tapped (or the middle of the view) where
     it was, rather than jumping to the top left of the page. */
  const spot = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const toggleZoom = (at?: { clientX: number; clientY: number }) => {
    const box = scrollRef.current;
    const pages = box?.firstElementChild;
    if (!box || !pages) return;
    const view = box.getBoundingClientRect();
    const page = pages.getBoundingClientRect();
    const left = at ? at.clientX - view.left : view.width / 2;
    const top = at ? at.clientY - view.top : view.height / 2;
    spot.current = {
      left,
      top,
      x: (view.left + left - page.left) / page.width,
      y: (view.top + top - page.top) / page.height,
    };
    setZoomed((z) => !z);
  };
  useLayoutEffect(() => {
    const box = scrollRef.current;
    const pages = box?.firstElementChild as HTMLElement | null | undefined;
    const s = spot.current;
    if (!box || !pages || !s) return;
    spot.current = null;
    box.scrollTo({
      left: pages.offsetLeft + s.x * pages.offsetWidth - s.left,
      top: pages.offsetTop + s.y * pages.offsetHeight - s.top,
      behavior: 'instant',
    });
  }, [zoomed]);

  return (
    <dialog
      ref={dialogRef}
      className="resume-viewer"
      aria-labelledby="resume-viewer-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={close}
    >
      {open && (
        <>
          <header className="resume-viewer__bar">
            <h2 className="resume-viewer__title" id="resume-viewer-title">
              Resume
            </h2>
            <button
              type="button"
              className="resume-viewer__btn"
              onClick={() => toggleZoom()}
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
            >
              {zoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
            </button>
            <a
              className="resume-viewer__btn"
              href={RESUME}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open the PDF in a new tab"
            >
              <ExternalLink size={18} />
            </a>
            <button
              type="button"
              className="resume-viewer__btn"
              onClick={close}
              aria-label="Close resume"
            >
              <X size={20} />
            </button>
          </header>

          <div className="resume-viewer__scroll" ref={scrollRef}>
            <div
              className={`resume-viewer__pages${zoomed ? ' is-zoomed' : ''}`}
              onClick={toggleZoom}
            >
              {PAGES.map((page, i) => (
                <picture key={page.src}>
                  <source
                    type="image/avif"
                    srcSet={page.avif}
                    sizes={zoomed ? '200vw' : '(max-width: 856px) calc(100vw - 1.5rem), 832px'}
                  />
                  <img
                    src={page.src}
                    // A4, so the page holds its place while the picture loads
                    width={1300}
                    height={1839}
                    alt={`Akash Khangare's resume, page ${i + 1} of ${PAGES.length}`}
                  />
                </picture>
              ))}
            </div>
          </div>

          <footer className="resume-viewer__foot">
            <a
              className="resume-viewer__download"
              href={RESUME}
              download="Akash-Khangare-Resume.pdf"
            >
              <Download size={18} aria-hidden="true" />
              Download resume
            </a>
          </footer>
        </>
      )}
    </dialog>
  );
}
