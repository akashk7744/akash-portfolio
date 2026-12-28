import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import './Lightbox.css';

const EASE = [0.16, 1, 0.3, 1] as const;

interface LightboxProps {
  images: string[];
  /** Index of the open image, or null when closed. */
  index: number | null;
  /** Builds the alt text for image `i`. */
  alt: (i: number) => string;
  onClose: () => void;
  onNavigate: (i: number) => void;
}

/** The file the page is showing for a screenshot, if it has loaded one. */
function copyOnPage(src: string): string | undefined {
  const shown = [...document.images].find(
    (i) => i.getAttribute('src') === src && i.naturalWidth > 0,
  );
  return shown?.currentSrc || undefined;
}

/**
 * Full-screen image viewer. Rendered into a portal so it escapes any
 * transformed/overflow-clipped ancestor, and kept mounted so its open state can
 * animate both ways. Scroll is locked with an inline style on <html>.
 */
export default function Lightbox({
  images,
  index,
  alt,
  onClose: onClosed,
  onNavigate,
}: LightboxProps) {
  const open = index !== null;

  /* The viewer is a step in the tab's history while it is open, so a phone's
     Back closes it instead of leaving the case study. Every other way of
     closing takes that same step back. The entry copies the router's own
     state, which therefore sees no change of page. */
  const closing = useRef(false);
  /* A refresh keeps that step but not the viewer it stood for, which would
     leave a Back that does nothing: take it back as the page opens. */
  useEffect(() => {
    if (window.history.state?.lightbox) window.history.back();
  }, []);
  useEffect(() => {
    if (!open) return;
    closing.current = false;
    if (!window.history.state?.lightbox)
      window.history.pushState({ ...window.history.state, lightbox: true }, '');
    const onPop = () => {
      if (!window.history.state?.lightbox) onClosed();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [open, onClosed]);
  const onClose = useCallback(() => {
    if (closing.current) return; // a second Escape must not go back twice
    if (window.history.state?.lightbox) {
      closing.current = true;
      window.history.back();
    } else onClosed();
  }, [onClosed]);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const swipeRef = useRef<{ id: number; x: number; y: number } | null>(null);

  /* The page draws reduced copies of the screenshots (components/Picture), so
     the original may still be on its way when the viewer opens. Until it has
     arrived the copy already on the page stands in for it, at the same size;
     the ones either side are fetched too, so paging finds them ready. */
  const src = index === null ? undefined : images[index];
  const [full, setFull] = useState<string | null>(null);
  const [standIn, setStandIn] = useState<{ for: string; src: string } | null>(null);
  if (src && standIn?.for !== src) setStandIn({ for: src, src: copyOnPage(src) ?? src });
  useEffect(() => {
    if (!src || index === null) return;
    let live = true;
    const show = () => {
      if (!live) return;
      setFull(src);
      for (const delta of [1, -1])
        new Image().src = images[(index + delta + images.length) % images.length];
    };
    const original = new Image();
    original.src = src;
    original.decode().then(show, show);
    return () => {
      live = false;
    };
  }, [src, index, images]);

  /* A web page's screenshot fitted to a phone's width is a strip too small to
     read, so there it can be opened up and panned. */
  const narrow = useMediaQuery('(max-width: 720px)');
  const [wide, setWide] = useState<string | null>(null);
  const [zoomedSrc, setZoomedSrc] = useState<string | null>(null);
  const canZoom = narrow && wide === src;
  const zoomed = canZoom && zoomedSrc === src;
  const toggleZoom = () => setZoomedSrc(zoomed ? null : (src ?? null));

  const step = useCallback(
    (delta: number) => {
      if (index === null || images.length === 0) return;
      onNavigate((index + delta + images.length) % images.length);
    },
    [index, images.length, onNavigate],
  );

  /* Swipe between screenshots, as a phone's photo viewer does. Touch only - a
     mouse drag still selects and the arrows and keys are unchanged - and only
     a deliberate, mostly horizontal flick counts, so a wobble on the way to a
     tap or a vertical drag does nothing. While the page is pinch-zoomed the
     finger is panning the zoom, not asking for the next image. */
  const onSwipeStart = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch' || !e.isPrimary || zoomed) return;
    swipeRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const onSwipeEnd = (e: React.PointerEvent) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start || e.pointerId !== start.id || (window.visualViewport?.scale ?? 1) > 1.01) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  };

  /* Remember the trigger so focus can return to the exact thumbnail on close. */
  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      cancelAnimationFrame(raf);
      restoreRef.current?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
        return;
      }
      if (e.key !== 'Tab') return;

      /* Focus trap - the panel only ever holds a handful of controls. */
      const focusable = [
        ...(panelRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ) ?? []),
      ].filter((el) => el.getClientRects().length > 0); // the arrows hide while enlarged
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, step]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Project screenshot viewer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          onClick={onClose}
        >
          <div
            className="lightbox__panel"
            ref={panelRef}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={onSwipeStart}
            onPointerUp={onSwipeEnd}
            onPointerCancel={() => (swipeRef.current = null)}
          >
            <div
              className={`lightbox__stage ${zoomed ? 'is-zoomed' : ''}`}
              tabIndex={zoomed ? 0 : undefined}
              role={zoomed ? 'group' : undefined}
              aria-label={zoomed ? 'Enlarged screenshot, scrolls' : undefined}
            >
              <motion.img
                key={images[index]}
                onLoad={(e) => {
                  const { naturalWidth, naturalHeight } = e.currentTarget;
                  if (naturalWidth > naturalHeight) setWide(images[index]);
                }}
                onClick={canZoom ? toggleZoom : undefined}
                className="lightbox__img"
                src={full !== src && standIn?.for === src ? standIn?.src : src}
                alt={alt(index)}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
              />
            </div>

            {canZoom && (
              <button
                type="button"
                className="lightbox__zoom"
                onClick={toggleZoom}
                aria-pressed={zoomed}
                data-cursor
              >
                {zoomed ? (
                  <ZoomOut size={18} strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <ZoomIn size={18} strokeWidth={1.6} aria-hidden="true" />
                )}
                {zoomed ? 'Fit to screen' : 'Enlarge'}
              </button>
            )}

            <p className="lightbox__count" aria-live="polite">
              <span>{String(index + 1).padStart(2, '0')}</span>
              <span className="lightbox__count-rule" aria-hidden="true" />
              <span>{String(images.length).padStart(2, '0')}</span>
            </p>

            <button
              ref={closeRef}
              type="button"
              className="lightbox__btn lightbox__btn--close"
              onClick={onClose}
              aria-label="Close viewer"
              data-cursor
            >
              <X size={18} strokeWidth={1.6} />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="lightbox__btn lightbox__btn--prev"
                  onClick={() => step(-1)}
                  aria-label="Previous screenshot"
                  data-cursor
                >
                  <ChevronLeft size={20} strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  className="lightbox__btn lightbox__btn--next"
                  onClick={() => step(1)}
                  aria-label="Next screenshot"
                  data-cursor
                >
                  <ChevronRight size={20} strokeWidth={1.6} />
                </button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
