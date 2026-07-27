import { useRef, useMemo, memo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* Mirrored topology field.

   One subdivided plane is displaced by three drifting sine waves each frame, so
   it reads as a slow topographic landscape. The same geometry is drawn twice —
   once below the camera, once flipped above it — which gives the symmetric
   reflection across the horizon. The wrapper's CSS mask fades both halves out
   toward the middle of the viewport so the headline stays legible. */

const WIDTH = 26;
const DEPTH = 16;
const COLS = 68;
const ROWS = 40;
/** Vertical offset of each half from the horizon. */
const SPREAD = 1.9;

function useDisplacedPlane() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(WIDTH, DEPTH, COLS, ROWS);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  // untouched lattice, so every frame displaces from the flat plane rather than
  // compounding on the previous frame's result
  const rest = useMemo(
    () => Float32Array.from(geometry.attributes.position.array),
    [geometry],
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const pos = geometry.attributes.position;
    const arr = pos.array as Float32Array;

    for (let i = 0; i < pos.count; i++) {
      const x = rest[i * 3];
      const z = rest[i * 3 + 2];
      arr[i * 3 + 1] =
        Math.sin(x * 0.32 + t * 0.34) * 0.5 +
        Math.sin(z * 0.55 - t * 0.26) * 0.34 +
        Math.sin((x + z) * 0.22 + t * 0.47) * 0.26;
    }

    pos.needsUpdate = true;
    geometry.computeBoundingSphere();
  });

  return geometry;
}

function TopologyField() {
  const geometry = useDisplacedPlane();

  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#8C8272',
        wireframe: true,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      }),
    [],
  );

  return (
    <>
      <mesh
        geometry={geometry}
        material={material}
        position={[0, -SPREAD, 0]}
        frustumCulled={false}
      />
      <mesh
        geometry={geometry}
        material={material}
        position={[0, SPREAD, 0]}
        scale={[1, -1, 1]}
        frustumCulled={false}
      />
    </>
  );
}

/* A thin band of rust nodes riding the horizon, mirrored the same way. Gives the
   two halves something to meet at without drawing an actual line. */
function HorizonNodes() {
  const ref = useRef<THREE.Points>(null);
  const count = 220;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * WIDTH * 0.7;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 1.2;
      arr[i * 3 + 2] = (Math.random() - 0.5) * DEPTH * 0.4;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.position.x = Math.sin(t * 0.08) * 0.6;
    ref.current.rotation.y = t * 0.02;
  });

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [positions]);

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        color="#C84B2F"
        size={0.03}
        sizeAttenuation
        transparent
        opacity={0.24}
        depthWrite={false}
      />
    </points>
  );
}

const HeroCanvas = memo(function HeroCanvas() {
  return (
    <Canvas
      className="hero__canvas"
      camera={{ position: [0, 0, 6], fov: 55 }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 1.5]}
    >
      <TopologyField />
      <HorizonNodes />
    </Canvas>
  );
});

export default HeroCanvas;
