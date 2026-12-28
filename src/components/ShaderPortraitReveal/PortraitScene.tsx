import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import variants from 'virtual:image-variants';
import type { PointerState } from './types';

/* The three.js half of the portrait reveal. Split out from the wrapper so that
   three and react-three-fiber stay behind a dynamic import - a static import
   here would drag ~270kB gzipped of three into the entry chunk for every
   visitor, including the phones and reduced-motion users who never see it. */

/** Seconds of unbroken interaction that take the frame to fully resolved. */
const REVEAL_SECONDS = 1.9;
/** Seconds to fall back to the drawing. Slower, so the exit reads. */
const RETURN_SECONDS = 1.5;

const RATE_POINTER = 7.5;
const RATE_HOVER_IN = 6.5;
const RATE_HOVER_OUT = 3.2;

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  uniform sampler2D uTex;      // the photograph
  uniform sampler2D uSketch;   // the drawing it resolves from
  uniform float uTime;
  uniform vec2  uPointer;      // in uv space, trailing the real cursor
  uniform float uHover;        // 0..1 pointer presence
  uniform float uReveal;       // 0..1 eased dwell progress
  uniform vec2  uCover;        // object-fit: cover, as a uv scale
  uniform float uAspect;       // box w/h, keeps radii and blur round

  varying vec2 vUv;

  /* #C84B2F - the rust the CSS tint used - carried into linear light, since
     that is the space this shader mixes in. The sRGB triple would read far too
     hot once the output encoding is applied. */
  const vec3 RUST = vec3(0.5771, 0.0703, 0.0283);

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;

    /* Reveal field. The radius is pushed around by fbm before it is thresholded,
       so the boundary dissolves and wanders instead of reading as a circle. */
    vec2 toPointer = (uv - uPointer) * vec2(uAspect, 1.0);
    float dist = length(toPointer) + (fbm(uv * 3.4 + uTime * 0.06) - 0.5) * 0.21;

    float radius = mix(0.17, 0.46, uReveal);
    float local = (1.0 - smoothstep(radius * 0.3, radius, dist)) * uHover;

    // dwell squared: the global fill holds back early, then floods
    float vis = clamp(local + uReveal * uReveal * 1.06, 0.0, 1.0);
    vis = smoothstep(0.0, 1.0, vis);

    /* Distortion belongs to the crossing, not to either end of it. This peaks
       halfway between the drawing and the photograph and is gone at both, so
       what sits on screen at rest is whichever artwork is showing, clean -
       the shader is the thing that carries you between them, not a filter
       laid over either one. */
    float edge = vis * (1.0 - vis) * 4.0;

    // a whisper of drift so the resting drawing is not quite a still
    float idle = (1.0 - vis) * 0.0045;

    // flow warp, strongest across the crossing
    float n1 = fbm(uv * 2.6 + uTime * 0.05);
    float n2 = fbm(uv * 2.6 - uTime * 0.04 + 8.3);
    vec2 flow = (vec2(n1, n2) - 0.5) * (edge * 0.045 + idle);

    // and the frame breaks into cells, each sliding along its own heading
    vec2 cellId = floor(uv * vec2(16.0, 20.0));
    float rnd = hash21(cellId);
    vec2 dir = normalize(vec2(hash21(cellId + 3.7), hash21(cellId + 9.1)) - 0.5 + 0.0011);
    vec2 shard = dir * (0.35 + rnd * 0.65) * edge * 0.05;

    /* Both frames are 2:3, so one cover crop serves them and they register
       exactly through the dissolve. The zoom carries over the 1.03 -> 1.06 the
       CSS used to animate on hover. */
    float zoom = mix(1.03, 1.06, vis);
    vec2 suv = (uv - 0.5) * uCover / zoom + 0.5 + flow + shard;

    /* Both images are sampled through the same taps so they stay aligned.
       At either resting state the radius is zero and every tap lands on the
       same texel, which is what keeps the revealed photograph exact. */
    float blur = edge * 0.009;
    vec3 draw = texture2D(uSketch, clamp(suv, 0.002, 0.998)).rgb;
    vec3 shot = texture2D(uTex, clamp(suv, 0.002, 0.998)).rgb;

    /* The ring is only worth walking where the two images are actually
       crossing. That band is a thin, contiguous strip, so the branch stays
       coherent, and it skips twelve of the fourteen samples everywhere else -
       including the whole frame once revealed, which is exactly the state a
       held cursor keeps redrawing. */
    if (blur > 0.00002) {
      float wsum = 1.6;
      draw *= 1.6;
      shot *= 1.6;
      for (int i = 0; i < 6; i++) {
        float a = float(i) * 1.0472 + rnd * 6.2832 + uTime * 0.12;
        vec2 o = clamp(suv + vec2(cos(a), sin(a)) * blur * vec2(1.0, uAspect), 0.002, 0.998);
        draw += texture2D(uSketch, o).rgb;
        shot += texture2D(uTex, o).rgb;
        wsum += 1.0;
      }
      draw /= wsum;
      shot /= wsum;
    }

    vec3 col = mix(draw, shot, vis);

    // a thin rust rim rides the crossing, gone at both ends
    col += RUST * edge * 0.07 * uHover;

    // grain, likewise only while crossing
    col += (hash21(uv * 640.0 + uTime) - 0.5) * 0.03 * edge;

    gl_FragColor = vec4(col, 1.0);

    /* Everything above is linear light - the textures are tagged sRGB, so three
       decodes them on sample - and this encodes it back out. three only injects
       this step into its own built-in materials, never into a ShaderMaterial,
       so without the call the linear values land in the sRGB framebuffer
       unconverted and the whole portrait renders a stop or so too dark. With
       it, a fully revealed pixel round-trips to the source byte. */
    #include <colorspace_fragment>
  }
`;

function Quad({
  photo,
  sketch,
  pointer,
  wake,
  active,
  onFirstFrame,
}: {
  photo: THREE.Texture;
  sketch: THREE.Texture;
  pointer: React.RefObject<PointerState>;
  wake: React.RefObject<(() => void) | null>;
  /** False until the shader has compiled; no frame is drawn before then. */
  active: boolean;
  /** Called once the first frame has actually been drawn. */
  onFirstFrame: () => void;
}) {
  const { viewport, size, invalidate } = useThree();

  // the loop was parked while the shader compiled; draw the first frame now
  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);
  const announced = useRef(false);

  /* Hand invalidate() out to the wrapper. Under frameloop="demand" a frame only
     runs while three's frame counter is above zero, and r3f does not raise it
     for DOM pointer events - so once the loop settles, a cursor arriving over
     the canvas would change the pointer ref and never be drawn. The wrapper
     calls this on every pointer event to start the loop back up; useFrame below
     is what then keeps it alive. */
  useEffect(() => {
    wake.current = invalidate;
    return () => {
      wake.current = null;
    };
  }, [invalidate, wake]);

  const uniforms = useMemo(
    () => ({
      uTex: { value: photo },
      uSketch: { value: sketch },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 },
      uReveal: { value: 0 },
      uCover: { value: new THREE.Vector2(1, 1) },
      uAspect: { value: 1 },
    }),
    [photo, sketch],
  );

  /* object-fit: cover, solved against the photograph's real pixels so the crop
     matches whatever the <img> underneath was already doing. The drawing shares
     its aspect, so the same crop keeps the two registered.

     Written during render rather than from an effect: an effect lands after the
     first draw, which would show one frame at the wrong crop, and it also has to
     be redone on every resize. Assigning here covers both. */
  const boxAspect = size.width / size.height;
  const frame = photo.image as { width: number; height: number } | undefined;
  if (frame?.width && frame?.height) {
    const imgAspect = frame.width / frame.height;
    uniforms.uCover.value.set(
      boxAspect > imgAspect ? 1 : boxAspect / imgAspect,
      boxAspect > imgAspect ? imgAspect / boxAspect : 1,
    );
  }
  uniforms.uAspect.value = boxAspect;

  // a resize while the loop is parked still needs one frame to show the new crop
  useEffect(() => {
    invalidate();
  }, [invalidate, size.width, size.height]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms,
        depthTest: false,
        depthWrite: false,
      }),
    [uniforms],
  );

  useEffect(() => () => material.dispose(), [material]);

  // raw dwell, before easing - held here so the curve applies to both directions
  const progress = useRef(0);

  useFrame((_, rawDelta) => {
    /* Runs just before the frame is drawn, so the fade-in is started a frame
       later - by then the canvas holds the drawing rather than nothing. */
    if (!announced.current) {
      announced.current = true;
      requestAnimationFrame(onFirstFrame);
    }
    const d = Math.min(rawDelta, 0.05);
    const p = pointer.current;
    const u = uniforms;

    u.uTime.value += d;

    const ease = (rate: number) => 1 - Math.exp(-rate * d);

    // the reveal trails the cursor rather than pinning to it
    u.uPointer.value.x += (p.x - u.uPointer.value.x) * ease(RATE_POINTER);
    u.uPointer.value.y += (p.y - u.uPointer.value.y) * ease(RATE_POINTER);

    const hoverTarget = p.active ? 1 : 0;
    u.uHover.value +=
      (hoverTarget - u.uHover.value) * ease(p.active ? RATE_HOVER_IN : RATE_HOVER_OUT);

    progress.current = THREE.MathUtils.clamp(
      progress.current + (p.active ? d / REVEAL_SECONDS : -d / RETURN_SECONDS),
      0,
      1,
    );
    const t = progress.current;
    u.uReveal.value = t * t * (3 - 2 * t);

    /* Demand rendering: keep the loop alive only while something is still
       moving. Once it has settled back to the drawing the last frame stands,
       and nothing is drawn again until the pointer returns. */
    if (p.active || u.uHover.value > 0.001 || progress.current > 0.001) invalidate();
  });

  return (
    <mesh scale={[viewport.width, viewport.height, 1]} material={material} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}

/* The first frame used to compile the shader synchronously - and, because the
   textures were plain <img>s, decode both images on the main thread while
   uploading them - holding the page for half a second as About scrolled in.
   This compiles the program with KHR_parallel_shader_compile and uploads the
   (already decoded) textures before the loop is allowed to draw. It sits inside
   the canvas, so it runs once the quad and its material exist. Where the
   extension is missing compileAsync simply resolves and the first frame
   compiles as before; the timeout keeps a silent driver from holding the
   portrait back for good. */
function Warmup({
  photo,
  sketch,
  onDone,
}: {
  photo: THREE.Texture;
  sketch: THREE.Texture;
  onDone: () => void;
}) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    let live = true;
    const done = () => {
      if (live) onDone();
    };
    const fallback = window.setTimeout(done, 8000);
    const { gl, scene, camera } = get();
    gl.compileAsync(scene, camera)
      .then(() => {
        if (!live) return;
        gl.initTexture(photo);
        gl.initTexture(sketch);
      })
      .catch(() => {})
      .finally(() => {
        window.clearTimeout(fallback);
        done();
      });
    return () => {
      live = false;
      window.clearTimeout(fallback);
    };
  }, [get, photo, sketch, onDone]);
  return null;
}

/* Decoding through createImageBitmap keeps it off the main thread; an <img>
   decodes lazily, on the main thread, the moment WebGL asks for its pixels.
   ImageBitmap ignores WebGL's flip-on-upload, so the flip is done at decode and
   the texture is told not to repeat it - the result is the same upright image.
   The same browsers three's own glTF loader keeps away from ImageBitmap (Safari
   before 17, Firefox before 98, anything without createImageBitmap) get the
   plain image loader instead. */
function canDecodeOffThread() {
  if (typeof createImageBitmap === 'undefined') return false;
  const ua = navigator.userAgent;
  const isSafari = /^((?!chrome|android).)*safari/i.test(ua);
  const safari = isSafari ? parseInt(ua.match(/Version\/(\d+)/)?.[1] ?? '0', 10) : -1;
  const firefox = ua.includes('Firefox') ? parseInt(ua.match(/Firefox\/(\d+)/)?.[1] ?? '0', 10) : -1;
  return !(isSafari && safari < 17) && !(firefox !== -1 && firefox < 98);
}

async function loadTexture(url: string): Promise<THREE.Texture> {
  if (!canDecodeOffThread()) return new THREE.TextureLoader().loadAsync(url);
  const bitmap = await new THREE.ImageBitmapLoader()
    .setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' })
    .loadAsync(url);
  const texture = new THREE.Texture(bitmap);
  texture.flipY = false;
  texture.needsUpdate = true;
  return texture;
}

/* The drawing is all fine pencil grain, which makes it the heaviest image on
   the site. This loads its AVIF copy (scripts/image-variants.mjs), and the
   original where there is none or the browser can't decode it. The copy is
   full size on purpose: the canvas draws it at about half that without
   mipmaps, and the crisp grain that gives is part of how the drawing looks -
   a copy already reduced to fit comes out visibly softer. */
async function loadSketch(url: string): Promise<THREE.Texture> {
  const copy = variants[url];
  if (copy) {
    try {
      return await loadTexture(`/img/${copy.name}.${copy.widths[copy.widths.length - 1]}.avif`);
    } catch {
      // fall through to the original
    }
  }
  return loadTexture(url);
}

function release(texture: THREE.Texture) {
  texture.dispose();
  // a bitmap holds its decoded pixels until it is closed
  (texture.image as ImageBitmap | undefined)?.close?.();
}

export type PortraitSceneProps = {
  /** The photograph, revealed under the cursor. */
  src: string;
  /** The drawing the frame rests in until it is revealed. */
  hiddenSrc: string;
  /** Pointer state, written by the wrapper straight off the DOM. */
  pointer: React.RefObject<PointerState>;
  /** Filled in with invalidate(), so the wrapper can restart a parked loop. */
  wake: React.RefObject<(() => void) | null>;
  /** Fired once both images decode, so the wrapper can fade the canvas in. */
  onReady: () => void;
};

export default function PortraitScene({
  src,
  hiddenSrc,
  pointer,
  wake,
  onReady,
}: PortraitSceneProps) {
  const [pair, setPair] = useState<{ photo: THREE.Texture; sketch: THREE.Texture } | null>(null);

  const ready = useRef(onReady);
  ready.current = onReady;

  useEffect(() => {
    let cancelled = false;

    const prep = (t: THREE.Texture) => {
      t.colorSpace = THREE.SRGBColorSpace;
      // displacement pushes uvs past the edge; clamp rather than wrap
      t.wrapS = THREE.ClampToEdgeWrapping;
      t.wrapT = THREE.ClampToEdgeWrapping;
      t.minFilter = THREE.LinearFilter;
      t.generateMipmaps = false;
      return t;
    };

    /* Both or neither: a half-loaded pair would dissolve into a blank frame, so
       a failure here leaves the untouched <img> in charge instead. */
    Promise.all([loadTexture(src), loadSketch(hiddenSrc)])
      .then(([photo, sketch]) => {
        if (cancelled) {
          release(photo);
          release(sketch);
          return;
        }
        setPair({ photo: prep(photo), sketch: prep(sketch) });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [src, hiddenSrc]);

  useEffect(
    () => () => {
      if (pair) {
        release(pair.photo);
        release(pair.sketch);
      }
    },
    [pair],
  );

  const [compiled, setCompiled] = useState(false);
  const markCompiled = useCallback(() => setCompiled(true), []);
  // the wrapper fades the canvas in on this, so it waits for a drawn frame
  const announce = useCallback(() => ready.current(), []);

  if (!pair) return null;

  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 1], zoom: 1 }}
      frameloop={compiled ? 'demand' : 'never'}
      /* r3f re-measures the canvas on every scroll by default to keep its
         page offset (size.top/left) current. Nothing here reads that offset -
         the scene uses only width and height, and the pointer is measured by
         the wrapper from its own rect - but each new offset is a store update
         that re-renders <Quad> and draws a frame, which made scrolling past
         About do React and WebGL work on every step. Resizes are still
         followed. */
      resize={{ scroll: false }}
      dpr={[1, 1.75]}
      gl={{ antialias: false, alpha: true }}
    >
      <Quad
        photo={pair.photo}
        sketch={pair.sketch}
        pointer={pointer}
        wake={wake}
        active={compiled}
        onFirstFrame={announce}
      />
      <Warmup photo={pair.photo} sketch={pair.sketch} onDone={markCompiled} />
    </Canvas>
  );
}
