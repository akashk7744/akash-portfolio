import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Canvas,
  createPortal,
  extend,
  useFrame,
  useLoader,
  useThree,
  type ThreeElement,
} from '@react-three/fiber';
import { Lightformer } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial, type MeshLineMaterialParameters } from 'meshline';
import * as THREE from 'three';
import { BAND_TEXTURE, CARD_GLB } from './assets';
import './Lanyard.css';

/* A physically simulated ID badge on a lanyard - the band hangs from a fixed
   point above the frame and the card can be grabbed and thrown around.
   Adapted from React Bits' <Lanyard />; the model and textures live in
   /public/lanyard so no bundler config is needed for the .glb.

   Assets load through r3f's useLoader rather than drei's useGLTF/useTexture.
   The result is the same objects, but drei's versions also bundle Draco and
   Meshopt decoders this model doesn't use, and useTexture uploads every texture
   to the GPU up front - including the two face photos, which are only ever
   painted into the card's atlas below and never drawn themselves. */

extend({ MeshLineGeometry, MeshLineMaterial });

declare module '@react-three/fiber' {
  interface ThreeElements {
    meshLineGeometry: ThreeElement<typeof MeshLineGeometry>;
    meshLineMaterial: ThreeElement<typeof MeshLineMaterial>;
  }
}

/* 1x1 transparent pixel, so useTexture can be called unconditionally when a
   face image isn't supplied. */
const BLANK_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

/* The model's front face is UV-mapped to the left half of the texture atlas and
   the back face to the right half (measured from card.glb), so each custom
   image is composited into its own half. */
/* Idle drift, as accelerations in world units - kept a small fraction of the
   simulation's gravity so the badge sways rather than flails. */
const DRIFT = { x: 3.2, y: 1.4, z: 2.4, twist: 0.35 };

/* The drift only runs while someone is around. Seconds since the last pointer
   movement over the hero (or the last drag): the sway holds at full strength for
   SWAY_HOLD, fades out over SWAY_FADE, and SETTLE later the damping has brought
   the card to a stop, so the render loop is parked until the next movement.
   An idle hero then costs no physics and no frames at all. */
const SWAY_HOLD = 8;
const SWAY_FADE = 3;
const SETTLE = 3;

const FRONT_UV_RECT = { x: 0, y: 0, w: 0.5, h: 0.755 };
const BACK_UV_RECT = { x: 0.5, y: 0, w: 0.5, h: 0.757 };

export interface LanyardProps {
  /** Initial camera position for the canvas. */
  position?: [number, number, number];
  /** Gravity vector for the physics simulation. */
  gravity?: [number, number, number];
  fov?: number;
  transparent?: boolean;
  /** Image for the card's front face; falls back to the model's baked texture. */
  frontImage?: string | null;
  /** Image for the card's back face, composited independently of the front. */
  backImage?: string | null;
  /** Both preserve aspect ratio; 'cover' fills and crops, 'contain' letterboxes. */
  imageFit?: 'cover' | 'contain';
  /** Repeating texture for the band. */
  lanyardImage?: string | null;
  /** Band width (meshline lineWidth) - widen it to give a band image more room. */
  lanyardWidth?: number;
  /** Widest column (px) the badge's resting spot is measured within. The canvas
      can be wider than this; the badge then rests as if it were this wide and
      centred, while a dragged card can still travel the full canvas. */
  columnWidth?: number;
}

/* The intro curtain covers the hero for the first seconds of every visit, and it
   locks `overflow` on <html> while it does. Simulating behind it means the badge
   has already settled by the time the curtain lifts - and the scrollbar coming
   back at that exact moment resizes the canvas, which used to teleport every
   body back to its spawn row and drop the card a second time. So hold the
   simulation until the curtain is gone and the tab is actually being looked at:
   the drop then plays once, on screen, whenever the URL is opened or reloaded. */
function useSimulationStart() {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (started) return;
    /* The class and the panel are dropped in the same commit, so checking both
       costs nothing and rules out the brief re-add the curtain does between its
       own phases. */
    const ready = () =>
      !document.documentElement.classList.contains('intro-open') &&
      !document.querySelector('.intro') &&
      document.visibilityState === 'visible';
    if (ready()) {
      setStarted(true);
      return;
    }
    const check = () => {
      if (ready()) setStarted(true);
    };
    // the curtain announces itself by dropping the class off <html>
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', check);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', check);
    };
  }, [started]);

  return started;
}

export default function Lanyard({
  position = [0, 0, 30],
  gravity = [0, -40, 0],
  fov = 20,
  transparent = true,
  frontImage = null,
  backImage = null,
  imageFit = 'cover',
  lanyardImage = null,
  lanyardWidth = 1,
  columnWidth = Infinity,
}: LanyardProps) {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
  );

  /* Band suspends on each asset in turn, and sits inside <Physics>, which
     suspends until the physics engine has started - so left to the hooks the
     textures would only be requested once the model had parsed and the engine
     was up. Starting every load here, as the canvas mounts, lets them all run
     side by side; the hooks then find them already in r3f's cache. Idempotent,
     so a re-render costs a cache lookup. */
  useLoader.preload(THREE.TextureLoader, lanyardImage || BAND_TEXTURE);
  if (frontImage) useLoader.preload(THREE.ImageLoader, frontImage);
  if (backImage) useLoader.preload(THREE.ImageLoader, backImage);

  /* Nothing is drawn until every shader the scene needs has been compiled off
     the main thread (see CompileShaders). */
  const [compiled, setCompiled] = useState(false);
  const markCompiled = useCallback(() => setCompiled(true), []);

  /* When the visitor last did something the badge should answer, and whether
     it has since come to rest and parked the loop (see SWAY_HOLD). */
  // stamped for real when the simulation starts (below), before it can matter
  const activity = useRef(0);
  const [resting, setResting] = useState(false);
  const wake = useCallback(() => {
    activity.current = performance.now();
    setResting(false);
  }, []);
  const rest = useCallback(() => setResting(true), []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      // the anchor moves with the canvas, so let the chain follow it across
      wake();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [wake]);

  const started = useSimulationStart();
  // the drop is activity too - count the hold from when it actually plays
  useEffect(() => {
    if (started) activity.current = performance.now();
  }, [started]);

  /* The badge lives in the hero. Once that is scrolled away, rendering and
     physics (which is stepped from the render loop) stop until it is back. */
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    /* The canvas covers the whole hero, so any pointer movement over it
       reaches this wrapper - including a drag, which starts on the card. */
    <div
      className="lanyard-wrapper"
      ref={wrapperRef}
      onPointerMove={wake}
      onPointerDown={wake}
      // a card held still and then let go starts its fall from here
      onPointerUp={wake}
    >
      <Canvas
        /* 'demand' rather than 'never' once at rest, so a resize still draws */
        frameloop={!compiled || !onScreen ? 'never' : resting ? 'demand' : 'always'}
        camera={{ position, fov }}
        /* 1.5x rather than 2x: on a full-width canvas that is under 60% of the
           pixels to shade every frame, and the card does not visibly soften. */
        dpr={[1, 1.5]}
        gl={{ alpha: transparent }}
        onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1)}
      >
        <ambientLight intensity={Math.PI} />
        <Physics gravity={gravity} timeStep={isMobile ? 1 / 30 : 1 / 60} paused={!started}>
          <Band
            isMobile={isMobile}
            frontImage={frontImage}
            backImage={backImage}
            imageFit={imageFit}
            lanyardImage={lanyardImage}
            lanyardWidth={lanyardWidth}
            columnWidth={columnWidth}
            activity={activity}
            onRest={rest}
            paused={!started}
          />
        </Physics>
        <LightformerEnvironment>
          <Lightformer
            intensity={2}
            color="white"
            position={[0, -1, 5]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[-1, -1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[1, 1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={10}
            color="white"
            position={[-10, 0, 14]}
            rotation={[0, Math.PI / 2, Math.PI / 3]}
            scale={[100, 10, 1]}
          />
        </LightformerEnvironment>
        <CompileShaders onCompiled={markCompiled} />
      </Canvas>
    </div>
  );
}

/* The first frame used to compile every shader in the scene synchronously -
   and the card's MeshPhysicalMaterial (clearcoat over an environment map) is a
   heavy one. On Windows, where WebGL runs through Direct3D, that single frame
   held the main thread for close to three seconds: the whole page froze while
   the badge appeared. compileAsync hands the same programs to the driver with
   KHR_parallel_shader_compile and only resolves once they are ready, so the
   page stays responsive and the first real frame finds them built.

   This sits inside the canvas's Suspense boundary, so it only mounts - and
   compiles - once the model, textures and physics engine are all in and the
   environment map has been rendered (its layout effect runs before this
   effect). Where the extension isn't available compileAsync simply resolves,
   and the first frame compiles as before; the timeout makes sure a driver that
   never answers can't hold the badge back for good. */
function CompileShaders({ onCompiled }: { onCompiled: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    let live = true;
    const done = () => {
      if (live) onCompiled();
    };
    const fallback = window.setTimeout(done, 8000);
    (async () => {
      try {
        const releaseFilter = await prewarmEnvironmentFilter(gl, scene.environment);
        // compile() builds the real environment map synchronously, here
        const compiling = gl.compileAsync(scene, camera);
        releaseFilter();
        await compiling;
      } finally {
        window.clearTimeout(fallback);
        done();
      }
    })().catch(() => {});
    return () => {
      live = false;
      window.clearTimeout(fallback);
    };
  }, [gl, scene, camera, onCompiled]);

  return null;
}

/* Materials with an environment map make three prefilter it (PMREM) the first
   time it is needed, inside compile() - and the GGX filter shader that does it
   is compiled synchronously. On Direct3D that alone held the page for 1.6 s
   after everything else had moved to compileAsync. There is no public way to
   compile it ahead, but three hands one program to every material with the
   same source and settings: so a throwaway generator, sized like the
   environment, builds the identical filter material, which is compiled
   asynchronously while bound to one of that generator's own targets (so its
   tone mapping and colour space match the real pass). The real pass then finds
   the program ready.

   This leans on PMREMGenerator internals, so each one is checked first; if a
   three upgrade renames them it quietly does nothing and the filter compiles
   the old way. Returns a release for the throwaway, to be called once the real
   pass has taken the program over - disposing earlier would delete it. */
async function prewarmEnvironmentFilter(
  gl: THREE.WebGLRenderer,
  environment: THREE.Texture | null,
): Promise<() => void> {
  const faces = environment?.image as Array<{ width?: number }> | undefined;
  const size = faces?.[0]?.width;
  const pmrem = new THREE.PMREMGenerator(gl);
  const internals = pmrem as unknown as {
    _setSize?: (cubeSize: number) => void;
    _allocateTargets?: () => THREE.WebGLRenderTarget;
    _ggxMaterial?: THREE.Material | null;
    _lodMeshes?: THREE.Mesh[];
  };
  if (!size || typeof internals._setSize !== 'function' || typeof internals._allocateTargets !== 'function') {
    pmrem.dispose();
    return () => {};
  }
  internals._setSize(size);
  const target = internals._allocateTargets();
  const release = () => {
    target.dispose();
    pmrem.dispose();
  };
  const material = internals._ggxMaterial;
  const geometry = internals._lodMeshes?.[0]?.geometry;
  if (!material || !geometry) return release;

  const previous = gl.getRenderTarget();
  let ready: Promise<unknown>;
  try {
    gl.setRenderTarget(target);
    ready = gl.compileAsync(new THREE.Mesh(geometry, material), new THREE.OrthographicCamera());
  } catch {
    return release;
  } finally {
    // never leave the renderer drawing into the throwaway target
    gl.setRenderTarget(previous);
  }
  await ready.catch(() => {});
  return release;
}

/* The scene's reflections: the Lightformers are rendered once into a cube map
   that becomes scene.environment. This is what drei's <Environment> does when
   given only children - same 256px half-float cube target, same single
   CubeCamera pass - without its HDR/EXR/gain-map file loaders, which a
   Lightformer-only environment never calls but which were all bundled with it.
   (drei's `blur` prop only blurs a visible background, and this scene has
   none, so it had no effect here.) */
function LightformerEnvironment({ children }: { children: ReactNode }) {
  // read through get() inside the effect: the renderer and scene are three.js
  // objects that have to be mutated, not React state
  const get = useThree((s) => s.get);
  const cubeCamera = useRef<THREE.CubeCamera>(null!);
  const [virtualScene] = useState(() => new THREE.Scene());
  const [target] = useState(() => {
    const fbo = new THREE.WebGLCubeRenderTarget(256);
    fbo.texture.type = THREE.HalfFloatType;
    return fbo;
  });

  useLayoutEffect(() => {
    const { gl, scene } = get();
    const autoClear = gl.autoClear;
    gl.autoClear = true;
    cubeCamera.current.update(gl, virtualScene);
    gl.autoClear = autoClear;
    const previous = scene.environment;
    scene.environment = target.texture;
    return () => {
      scene.environment = previous;
    };
  }, [get, virtualScene, target]);

  useEffect(() => () => target.dispose(), [target]);

  return createPortal(
    <>
      {children}
      <cubeCamera ref={cubeCamera} args={[0.1, 1000, target]} />
    </>,
    virtualScene,
  );
}

/** Rapier bodies carry a lerped position so the band trails the joints smoothly. */
type SmoothedBody = RapierRigidBody & { lerped?: THREE.Vector3 };

/** Anything the canvas draws into, sized - what drawImage actually needs. */
type SizedImage = CanvasImageSource & { width: number; height: number };

interface BandProps {
  maxSpeed?: number;
  minSpeed?: number;
  isMobile?: boolean;
  frontImage?: string | null;
  backImage?: string | null;
  imageFit?: 'cover' | 'contain';
  lanyardImage?: string | null;
  lanyardWidth?: number;
  columnWidth?: number;
  /** performance.now() of the visitor's last movement over the hero. */
  activity: React.MutableRefObject<number>;
  /** Called once the card has been idle long enough to stop rendering. */
  onRest: () => void;
  /** Physics is held until the page is visible; the drift has to wait with it. */
  paused?: boolean;
}

function Band({
  maxSpeed = 50,
  minSpeed = 0,
  isMobile = false,
  frontImage = null,
  backImage = null,
  imageFit = 'cover',
  lanyardImage = null,
  lanyardWidth = 1,
  columnWidth = Infinity,
  activity,
  onRest,
  paused = false,
}: BandProps) {
  // The joint hooks want non-nullable refs, but the bodies only exist after the
  // first commit - hence `null!` plus the guard inside useFrame.
  const band = useRef<THREE.Mesh<MeshLineGeometry>>(null);
  const fixed = useRef<RapierRigidBody>(null!);
  const j1 = useRef<SmoothedBody>(null!);
  const j2 = useRef<SmoothedBody>(null!);
  const j3 = useRef<RapierRigidBody>(null!);
  const card = useRef<RapierRigidBody>(null!);

  const { vec, ang, rot, dir, drift, torque } = useMemo(
    () => ({
      vec: new THREE.Vector3(),
      ang: new THREE.Vector3(),
      rot: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      drift: new THREE.Vector3(),
      torque: new THREE.Vector3(),
    }),
    [],
  );

  const segmentProps = {
    type: 'dynamic' as const,
    canSleep: true,
    colliders: false as const,
    angularDamping: 4,
    linearDamping: 4,
  };

  /* The canvas spans the whole hero so the card stays visible wherever it's
     dragged, but the badge should still hang in the empty column on the right
     rather than dead centre. Anchor it a fixed pixel inset from the right edge
     and convert that to world units, so the resting spot holds at any width.
     On screens wider than columnWidth the inset is measured from that centred
     column's edge instead, so the badge stays beside the copy while the canvas
     (and so the drag area) still runs to the screen edge. */
  const size = useThree((s) => s.size);
  const viewport = useThree((s) => s.viewport);
  const column = Math.min(size.width, columnWidth);
  const anchorX =
    (column / 2 - Math.min(280, Math.max(200, column * 0.18))) * (viewport.width / size.width);
  /* anchorX moves on every canvas resize - including the one the returning
     scrollbar fires the instant the intro curtain lifts - and rapier re-reads a
     body's transform whenever its position prop changes, which teleports the
     whole chain back to the spawn row and drops the card all over again. So the
     props are pinned to the first measurement, and the live value is chased in
     useFrame by nudging the fixed anchor alone: the joints drag the card across
     instead of snapping it back to the top. */
  const [spawnX] = useState(anchorX);

  // r3f attaches the same nodes/materials maps to a loaded glTF that useGLTF did
  const { nodes, materials } = useLoader(GLTFLoader, CARD_GLB) as unknown as {
    nodes: Record<string, THREE.Mesh>;
    materials: Record<string, THREE.MeshStandardMaterial>;
  };
  const texture = useLoader(THREE.TextureLoader, lanyardImage || BAND_TEXTURE);
  /* The faces are only ever drawn into the 2D canvas below, so they load as
     plain images: a Texture would just be one more thing to upload. The hook
     has to be called unconditionally, so unset faces load a blank pixel and
     are skipped during compositing. */
  const frontImg = useLoader(THREE.ImageLoader, frontImage || BLANK_PIXEL);
  const backImg = useLoader(THREE.ImageLoader, backImage || BLANK_PIXEL);

  /* Paint the custom faces into the model's texture atlas - front on the left
     half, back on the right - each drawn aspect-preserving so nothing stretches. */
  const cardMap = useMemo(() => {
    const baseMap = materials.base.map;
    if ((!frontImage && !backImage) || !baseMap) return baseMap;

    const baseImg = baseMap.image as SizedImage;
    const W = baseImg.width;
    const H = baseImg.height;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return baseMap;
    // Keep the baked atlas underneath for the card edges and any untouched face.
    ctx.drawImage(baseImg, 0, 0, W, H);

    const drawFitted = (img: SizedImage, rect: typeof FRONT_UV_RECT) => {
      const rx = rect.x * W;
      const ry = rect.y * H;
      const rw = rect.w * W;
      const rh = rect.h * H;
      const pick = imageFit === 'contain' ? Math.min : Math.max;
      const scale = pick(rw / img.width, rh / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      ctx.drawImage(img, rx + (rw - dw) / 2, ry + (rh - dh) / 2, dw, dh);
      ctx.restore();
    };

    if (frontImage) drawFitted(frontImg, FRONT_UV_RECT);
    if (backImage) drawFitted(backImg, BACK_UV_RECT);

    const composite = new THREE.CanvasTexture(canvas);
    composite.colorSpace = THREE.SRGBColorSpace;
    composite.flipY = baseMap.flipY;
    composite.anisotropy = 16;
    composite.needsUpdate = true;
    return composite;
  }, [frontImage, backImage, imageFit, frontImg, backImg, materials.base.map]);

  /* The composite is ours rather than the loader's, so release its GPU copy
     when it is replaced or the badge unmounts. The model's own atlas stays in
     the loader cache for the next mount. */
  useEffect(
    () => () => {
      if (cardMap && cardMap !== materials.base.map) cardMap.dispose();
    },
    [cardMap, materials.base.map],
  );

  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]),
  );
  const [dragged, drag] = useState<false | THREE.Vector3>(false);

  /* The band is re-sampled from the curve every frame. curve.getPoints() would
     allocate a fresh array of vectors each time (garbage at 60fps for as long as
     the badge moves); filling a fixed set gives the same points, since
     getPoints is exactly getPoint(i / segments) for each i. meshline copies the
     values out, so reusing the vectors is safe. */
  const bandPoints = useMemo(
    () => Array.from({ length: (isMobile ? 16 : 32) + 1 }, () => new THREE.Vector3()),
    [isMobile],
  );

  // meshline needs its resolution at construction time; memoised so R3F doesn't
  // tear the material down and rebuild it every render.
  const bandMaterialArgs = useMemo(
    () =>
      [{ resolution: new THREE.Vector2(1000, isMobile ? 2000 : 1000) }] as [MeshLineMaterialParameters],
    [isMobile],
  );

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, 1.5, 0],
  ]);

  useFrame((state, delta) => {
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      card.current?.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      });
    }
    if (fixed.current && j1.current && j2.current && j3.current && card.current && band.current) {
      const anchor = fixed.current.translation();
      if (Math.abs(anchor.x - anchorX) > 0.001) {
        fixed.current.setTranslation({ x: anchorX, y: anchor.y, z: anchor.z }, true);
      }

      /* Left alone the badge damps out within a few seconds and hangs dead
         still, which reads as a frozen image rather than a card on a lanyard.
         Two slow sines per axis keep it moving; their periods are deliberately
         non-harmonic, so they never line back up and the float never repeats a
         cycle you can catch. All six sit well under the pendulum's own ~3 rad/s,
         so raising them speeds the drift up without winding it toward resonance. Impulses are scaled by the body's own mass, so
         they read as an acceleration and retuning the collider can't change the
         feel, and by dt, so the motion is the same at 30fps as at 144.
         A drag is the visitor's motion rather than ours, and paused physics
         would bank every impulse and fire them the moment it resumes - both
         sit this out.

         The sway also winds down once nobody has moved for SWAY_HOLD seconds,
         and the loop is parked when the card has settled; the next movement
         over the hero brings both back. */
      const idle = dragged ? 0 : (performance.now() - activity.current) / 1000;
      const sway = 1 - THREE.MathUtils.clamp((idle - SWAY_HOLD) / SWAY_FADE, 0, 1);
      if (!paused && !dragged && idle > SWAY_HOLD + SWAY_FADE + SETTLE) onRest();

      if (!dragged && !paused && sway > 0) {
        const t = state.clock.elapsedTime;
        // a backgrounded tab hands back one enormous delta; don't launch the card
        const step = Math.min(delta, 0.1) * card.current.mass() * sway;
        drift
          .set(
            DRIFT.x * (Math.sin(t * 0.74) * 0.7 + Math.sin(t * 0.31 + 1.7) * 0.3),
            DRIFT.y * Math.sin(t * 0.98 + 0.2),
            DRIFT.z * (Math.sin(t * 0.55 + 0.6) * 0.7 + Math.sin(t * 0.23 + 2.4) * 0.3),
          )
          .multiplyScalar(step);
        card.current.applyImpulse(drift, true);
        // a lazy twist on top, so the card turns in the light instead of only swinging
        torque.set(0, DRIFT.twist * step * Math.sin(t * 0.39 + 1.1), 0);
        card.current.applyTorqueImpulse(torque, true);
      }
      [j1, j2].forEach((ref) => {
        const body = ref.current;
        if (!body) return;
        if (!body.lerped) body.lerped = new THREE.Vector3().copy(body.translation());
        const clampedDistance = Math.max(
          0.1,
          Math.min(1, body.lerped.distanceTo(body.translation() as THREE.Vector3)),
        );
        /* Exponential falloff rather than `delta * speed` as the lerp alpha.
           That alpha crosses 1 below ~50fps and 2 below ~25fps, and past 2 the
           trailing point overshoots further every frame - within a second or so
           it reaches 1e154, the curve feeding the band goes NaN, and the whole
           badge disappears. A single dropped frame mid-drag was enough. */
        const speed = minSpeed + clampedDistance * (maxSpeed - minSpeed);
        body.lerped.lerp(body.translation() as THREE.Vector3, 1 - Math.exp(-speed * delta));
      });
      curve.points[0].copy(j3.current.translation() as THREE.Vector3);
      curve.points[1].copy(j2.current.lerped!);
      curve.points[2].copy(j1.current.lerped!);
      curve.points[3].copy(fixed.current.translation() as THREE.Vector3);
      const segments = bandPoints.length - 1;
      for (let i = 0; i <= segments; i++) curve.getPoint(i / segments, bandPoints[i]);
      band.current.geometry.setPoints(bandPoints);
      ang.copy(card.current.angvel() as THREE.Vector3);
      // rotation() is a quaternion; only its x/y/z are needed for the spin damping
      rot.copy(card.current.rotation() as unknown as THREE.Vector3);
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z }, true);
    }
  });

  curve.curveType = 'chordal';
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

  return (
    <>
      {/* Positions are absolute rather than relative to a wrapping group:
          rapier only re-reads a body's transform when its own position prop
          changes, so a moving parent would leave the colliders behind. */}
      <group>
        <RigidBody position={[spawnX, 4, 0]} ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[spawnX + 0.5, 4, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[spawnX + 1, 4, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[spawnX + 1.5, 4, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[spawnX + 2, 4, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
        >
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            onPointerUp={(e) => {
              (e.target as Element).releasePointerCapture(e.pointerId);
              drag(false);
            }}
            onPointerDown={(e) => {
              (e.target as Element).setPointerCapture(e.pointerId);
              drag(
                new THREE.Vector3()
                  .copy(e.point)
                  .sub(vec.copy(card.current!.translation() as THREE.Vector3)),
              );
            }}
          >
            <mesh geometry={nodes.card.geometry}>
              <meshPhysicalMaterial
                map={cardMap}
                map-anisotropy={16}
                clearcoat={isMobile ? 0 : 1}
                clearcoatRoughness={0.15}
                roughness={0.9}
                metalness={0.8}
              />
            </mesh>
            <mesh geometry={nodes.clip.geometry} material={materials.metal} material-roughness={0.3} />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          args={bandMaterialArgs}
          color="white"
          depthTest={false}
          useMap={1}
          map={texture}
          repeat={[-4, 1]}
          lineWidth={lanyardWidth}
        />
      </mesh>
    </>
  );
}

useLoader.preload(GLTFLoader, CARD_GLB);
