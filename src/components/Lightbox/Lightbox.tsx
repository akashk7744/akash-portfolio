import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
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

/**
 * Full-screen image viewer. Rendered into a portal so it escapes any
 * transformed/overflow-clipped ancestor, and kept mounted so its open state can
 * animate both ways. Scroll is locked with an inline style on <html>.
 */
export default function Lightbox({ images, index, alt, onClose, onNavigate }: LightboxProps) {
  const open = index !== null;
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const swipeRef = useRef<{ id: number; x: number; y: number } | null>(null);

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
    if (e.pointerType !== 'touch' || !e.isPrimary) return;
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
      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable || focusable.length === 0) return;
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
            <motion.img
              key={images[index]}
              className="lightbox__img"
              src={images[index]}
              alt={alt(index)}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            />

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
