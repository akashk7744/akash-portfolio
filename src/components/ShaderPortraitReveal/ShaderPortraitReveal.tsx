import { memo, useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { useInView } from 'react-intersection-observer';
import type { PointerState } from './types';
import type { PortraitSceneProps } from './PortraitScene';
import './ShaderPortraitReveal.css';

/* An interactive reveal for one portrait.

   The frame rests on a drawing of the sitter and the cursor resolves it into the
   photograph. Two terms drive that: a local blob that follows the pointer, and a
   global term that fills in the longer you stay, so a moment's interaction
   leaves the whole frame photographic. Pull away and the two decay on a slower
   curve than they arrived, so the photograph comes apart and settles back into
   the drawing rather than snapping to it.

   The distortion - flow warp, shards, softening - lives entirely in the crossing
   between the two and is gone at both ends, so each artwork is shown clean and
   the shader is what carries you between them. The 1.03 -> 1.06 zoom is the one
   the CSS already animated on hover, kept so the effect reads as the existing
   treatment coming alive rather than a new look.

   This file holds no three.js: it is the gate and the pointer maths only, and
   the renderer arrives through a dynamic import once the gate opens. The canvas
   is drawn over the untouched <img> rather than replacing it, so the photograph
   stays in the DOM as the alt-text carrier and as the fallback for every path
   below that never mounts a renderer. */

/* The probe's context is released straight away: left to the garbage
   collector it held one of the page's few WebGL slots for the whole visit. */
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

export type ShaderPortraitRevealProps = {
  /** Same path as the <img> underneath - this draws that file, untouched. */
  src: string;
  /** The drawing the frame rests in until the cursor resolves it. */
  hiddenSrc: string;
};

const ShaderPortraitReveal = memo(function ShaderPortraitReveal({
  src,
  hiddenSrc,
}: ShaderPortraitRevealProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const pointer = useRef<PointerState>({ x: 0.5, y: 0.5, active: false });
  /** invalidate(), handed up from inside the canvas once it exists. */
  const wake = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  const [Scene, setScene] = useState<ComponentType<PortraitSceneProps> | null>(null);

  /* Watched continuously rather than once: leaving the viewport has to release
     a held hover (below), so the observer has to keep reporting. Mounting is
     latched off it separately - the canvas goes up on first sight and stays,
     because tearing an r3f canvas down and back up on scroll would burn a WebGL
     context each time. */
  const { ref: inViewRef, inView } = useInView({ rootMargin: '150px' });
  /* Setting the renderer up - fetching it, decoding both images, creating a
     WebGL context, compiling - is started a full screen ahead, so it is done
     before the portrait scrolls into view rather than while it does. But only
     once the visitor has started scrolling: About sits just under the fold, so
     a screen-ahead margin alone would start all of it during the page load,
     competing with the intro and the hero for the first seconds. */
  const { ref: nearRef, inView: near } = useInView({ rootMargin: '100% 0px', triggerOnce: true });
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const mark = () => setScrolled(true);
    if (window.scrollY > 0) return mark();
    window.addEventListener('scroll', mark, { once: true, passive: true });
    return () => window.removeEventListener('scroll', mark);
  }, []);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (inView || (near && scrolled)) setSeen(true);
  }, [inView, near, scrolled]);

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      hostRef.current = node;
      inViewRef(node);
      nearRef(node);
    },
    [inViewRef, nearRef],
  );

  /* Anyone who has asked for less motion gets the plain photograph: nothing is
     rendered and no renderer is fetched. Same for a browser with no WebGL
     context to give. */
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setEnabled(!mq.matches && hasWebGL());
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  /* Resolved through a plain dynamic import rather than lazy() + Suspense, for
     the reason Hero.tsx spells out around <Lanyard>: a lazy chunk landing after
     the gate opens makes StrictMode remount the r3f canvas, and the remount
     inherits a force-lost WebGL context. Import first, then mount once. */
  useEffect(() => {
    if (!enabled || !seen) return;
    let cancelled = false;
    import('./PortraitScene').then((m) => {
      if (!cancelled) setScene(() => m.default);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, seen]);

  const onReady = useCallback(() => setReady(true), []);

  /** Let go of the cursor and give the loop a frame to wind itself down on. */
  const release = useCallback(() => {
    pointer.current.active = false;
    wake.current?.();
  }, []);

  /* Scrolling the portrait out from under a still cursor fires no pointer event
     at all, so without this the hover stays latched: the frame would sit fully
     revealed off-screen, redrawing itself forever, and would still be revealed
     when you scrolled back instead of resting on the drawing. */
  useEffect(() => {
    if (!inView) release();
  }, [inView, release]);

  // same trap when the window loses focus with the cursor parked on the frame
  useEffect(() => {
    window.addEventListener('blur', release);
    return () => window.removeEventListener('blur', release);
  }, [release]);

  /* Every handler ends in wake(): the pointer ref is invisible to three, so a
     frame has to be asked for or the new position is never drawn. */
  const track = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = hostRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    pointer.current.x = (e.clientX - r.left) / r.width;
    pointer.current.y = 1 - (e.clientY - r.top) / r.height; // into uv space
    wake.current?.();
  }, []);

  /* Touch has no hover, so the reveal is held rather than entered: press to
     start it, drag to move it, lift to let it fall back. */
  const onDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      pointer.current.active = true;
      track(e);
    },
    [track],
  );

  const onEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse') onDown(e);
    },
    [onDown],
  );

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse' && !pointer.current.active) return;
      // covers a cursor that was already resting here when the canvas appeared,
      // which gets no pointerenter of its own
      if (e.pointerType === 'mouse') pointer.current.active = true;
      track(e);
    },
    [track],
  );

  /* Lifting a finger ends a touch reveal, but releasing a mouse button is just
     a click - the cursor is still over the portrait, so the hover stands. */
  const onUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse') release();
    },
    [release],
  );

  if (!enabled) return null;

  return (
    <div
      ref={setRefs}
      className="shader-portrait"
      data-ready={ready ? 'true' : 'false'}
      aria-hidden="true"
      onPointerEnter={onEnter}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={release}
      onPointerLeave={release}
    >
      {Scene && (
        <Scene
          src={src}
          hiddenSrc={hiddenSrc}
          pointer={pointer}
          wake={wake}
          onReady={onReady}
        />
      )}
    </div>
  );
});

export default ShaderPortraitReveal;
