import rapierWasmUrl from 'virtual:rapier-wasm-url';

/* Kept apart from Lanyard.tsx so the hero can import it eagerly: this file
   pulls in nothing, while Lanyard.tsx pulls in three.js and the physics
   engine. */

export const CARD_GLB = '/lanyard/card.glb';
export const BAND_TEXTURE = '/lanyard/lanyard-band.webp';

const hinted = new Set<string>();

/* Left to itself the badge loads in a waterfall: its JavaScript first, then the
   model (requested as the chunk evaluates), then the physics engine's wasm
   (once the renderer exists), then the textures (once physics is up). Hinting
   all of it the moment the chunk is requested downloads everything side by
   side instead, and each loader then picks its file up from the preload cache.

   crossorigin="anonymous" on every hint is what makes them match: three's
   loaders and rapier's fetch() all request in CORS mode with same-origin
   credentials, and a preload is only reused by a request in the same mode. */
export function preloadLanyardAssets(images: ReadonlyArray<string | null | undefined>) {
  const hints: Array<[href: string, as: 'fetch' | 'image']> = [
    [CARD_GLB, 'fetch'],
    [BAND_TEXTURE, 'image'],
  ];
  if (rapierWasmUrl) hints.push([rapierWasmUrl, 'fetch']);
  for (const src of images) if (src) hints.push([src, 'image']);

  for (const [href, as] of hints) {
    if (hinted.has(href)) continue;
    hinted.add(href);
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = as;
    link.href = href;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  }
}

let support: boolean | undefined;

/* three.js only renders through WebGL2, so a browser without it would fetch
   the whole badge just to fail at the first frame. Data Saver opts out too:
   the badge is over a megabyte of decoration. The probe context is released
   straight away rather than left for the garbage collector, so it doesn't hold
   one of the page's few WebGL slots. */
export function canRunLanyard() {
  if (support !== undefined) return support;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return (support = false);
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    support = Boolean(gl);
  } catch {
    support = false;
  }
  return support;
}
