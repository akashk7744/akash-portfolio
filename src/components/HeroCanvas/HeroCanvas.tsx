import { useRef, useMemo, memo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

function ParticleField() {
  const ref = useRef<THREE.Points>(null);
  const count = 3000;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2 + Math.random() * 4;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.x = t * 0.03;
    ref.current.rotation.y = t * 0.05;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#C84B2F"
        size={0.015}
        sizeAttenuation
        depthWrite={false}
        opacity={0.7}
      />
    </Points>
  );
}

interface FloatingRingProps {
  radius: number;
  speed: number;
  tilt: number;
}

function FloatingRing({ radius, speed, tilt }: FloatingRingProps) {
  const ref = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => new THREE.TorusGeometry(radius, 0.008, 8, 100), [radius]);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#0D0D0D',
        transparent: true,
        opacity: 0.15,
      }),
    [],
  );

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.z = t * speed;
    ref.current.rotation.x = tilt + Math.sin(t * 0.3) * 0.1;
  });

  return <mesh ref={ref} geometry={geometry} material={material} />;
}

function GridMesh() {
  const ref = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => new THREE.PlaneGeometry(12, 12, 24, 24), []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.x = -Math.PI / 2.5 + Math.sin(t * 0.2) * 0.05;
    ref.current.position.y = -1.5 + Math.sin(t * 0.4) * 0.15;
  });

  return (
    <mesh ref={ref} geometry={geometry}>
      <meshBasicMaterial color="#8C8272" wireframe transparent opacity={0.08} />
    </mesh>
  );
}

const HeroCanvas = memo(function HeroCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 60 }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.5} />
      <ParticleField />
      <FloatingRing radius={1.4} speed={0.15} tilt={0.3} />
      <FloatingRing radius={2.2} speed={-0.08} tilt={0.8} />
      <FloatingRing radius={3.0} speed={0.05} tilt={1.2} />
      <GridMesh />
    </Canvas>
  );
});

export default HeroCanvas;
