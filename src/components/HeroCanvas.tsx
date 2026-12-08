'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { sim } from '@/lib/sim';
import AdaptiveDpr from './AdaptiveDpr';

const ptr = { x: 0, y: 0, live: 0 };

function BulletCamera({ lite, telem }: { lite: boolean; telem: HTMLElement | null }) {
  const root = useRef<THREE.Group>(null!);
  const pivot = useRef<THREE.Group>(null!);
  const ring = useRef<THREE.MeshStandardMaterial>(null!);
  const led = useRef<THREE.MeshBasicMaterial>(null!);
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const t = useRef(0);
  const frame = useRef(0);
  const seg = lite ? 20 : 48;

  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05);
    const time = t.current;
    const aspect = size.width / size.height;
    const portrait = aspect < 0.9;
    const w = 5.04 * aspect;
    const mx = portrait ? 0 : w * 0.24;
    const my = portrait ? 1.0 : 0.1;
    const sc = portrait ? 0.72 : 1;
    const z = sim.zoom;

    root.current.position.set(mx, my + Math.sin(time * 0.9) * 0.05 * (1 - z), 0);
    root.current.scale.setScalar(sc);

    // objektiv sledi kazalcu / nagibu; brez vnosa počasi pregleduje prostor
    ptr.live = Math.max(0, ptr.live - dt * 0.25);
    const idleY = Math.sin(time * 0.45) * 0.42;
    const idleX = Math.sin(time * 0.31) * 0.08;
    const px = ptr.x - mx / (w / 2);
    const py = ptr.y - my / 2.52;
    const a = Math.min(ptr.live, 1);
    const yaw = (idleY * (1 - a) + px * 0.75 * a - 0.18 * (portrait ? 0 : 1)) * (1 - z);
    const pitch = (idleX * (1 - a) - py * 0.45 * a + 0.06) * (1 - z);
    const k = 1 - Math.exp(-dt * 6);
    pivot.current.rotation.y += (yaw - pivot.current.rotation.y) * k;
    pivot.current.rotation.x += (pitch - pivot.current.rotation.x) * k;

    // vožnja kamere skozi objektiv
    const e = z * z * (3 - 2 * z);
    camera.position.set(mx * e, (my + 0) * e, 8 - (8 - 1.02 * sc - 0.5) * e);
    look.set(mx * e, my * e, 0);
    camera.lookAt(look);

    ring.current.emissiveIntensity = 1.6 + Math.sin(time * 3) * 0.5;
    led.current.opacity = Math.sin(time * 5) > 0 ? 1 : 0.15;

    if (telem && frame.current++ % 5 === 0) {
      const f = (v: number) => (v >= 0 ? '+' : '−') + Math.abs((v * 180) / Math.PI).toFixed(1).padStart(4, '0') + '°';
      telem.textContent = `PAN ${f(pivot.current.rotation.y)}  TILT ${f(-pivot.current.rotation.x)}`;
    }
  });

  const irs = useMemo(() => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2), []);
  const dark = { color: '#24272c', roughness: 0.42, metalness: 0.35 };
  const light = { color: '#e9eaec', roughness: 0.5, metalness: 0.1 };

  return (
    <group ref={root}>
      {/* stenski nosilec */}
      <mesh position={[0, -1.25, -1.45]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.08, seg]} />
        <meshStandardMaterial {...dark} />
      </mesh>
      <mesh position={[0, -0.92, -1.02]} rotation={[-0.92, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.1, 1.05, 16]} />
        <meshStandardMaterial {...dark} />
      </mesh>
      <group ref={pivot} position={[0, -0.58, -0.6]}>
        <mesh>
          <sphereGeometry args={[0.2, 24, 16]} />
          <meshStandardMaterial {...light} />
        </mesh>
        <group position={[0, 0.58, 0.6]}>
          {/* ohišje */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.44, 0.44, 1.7, seg]} />
            <meshStandardMaterial {...dark} />
          </mesh>
          <mesh position={[0, 0, -0.9]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.36, 0.44, 0.12, seg]} />
            <meshStandardMaterial {...dark} />
          </mesh>
          <mesh position={[0, -0.36, -0.1]}>
            <boxGeometry args={[0.3, 0.2, 0.7]} />
            <meshStandardMaterial {...dark} />
          </mesh>
          {/* sprednji obroč */}
          <mesh position={[0, 0, 0.86]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.47, 0.47, 0.22, seg]} />
            <meshStandardMaterial {...light} />
          </mesh>
          <mesh position={[0, 0, 0.975]}>
            <circleGeometry args={[0.41, seg]} />
            <meshStandardMaterial color="#050506" roughness={0.12} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.985]}>
            <torusGeometry args={[0.2, 0.028, 12, seg]} />
            <meshStandardMaterial ref={ring} color="#D90B0B" emissive="#D90B0B" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0, 0.95]} scale={[1, 1, 0.45]}>
            <sphereGeometry args={[0.15, 24, 16]} />
            <meshStandardMaterial color="#0b0b10" roughness={0.05} metalness={0.9} />
          </mesh>
          <mesh position={[0.05, 0.06, 1.02]}>
            <circleGeometry args={[0.022, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {irs.map((a) => (
            <mesh key={a} position={[Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.98]}>
              <circleGeometry args={[0.022, 10]} />
              <meshBasicMaterial color="#5a1010" />
            </mesh>
          ))}
          {/* senčnik */}
          <mesh position={[0, 0.5, 0.12]}>
            <boxGeometry args={[0.98, 0.06, 2.15]} />
            <meshStandardMaterial {...light} />
          </mesh>
          <mesh position={[0, 0.455, 0.12]}>
            <boxGeometry args={[0.7, 0.04, 2.0]} />
            <meshStandardMaterial {...dark} />
          </mesh>
          <mesh position={[0.445, 0.02, 0.1]}>
            <boxGeometry args={[0.012, 0.05, 1.3]} />
            <meshStandardMaterial color="#D90B0B" emissive="#D90B0B" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[-0.445, 0.02, 0.1]}>
            <boxGeometry args={[0.012, 0.05, 1.3]} />
            <meshStandardMaterial color="#D90B0B" emissive="#D90B0B" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0.3, -0.31, 0.98]}>
            <circleGeometry args={[0.02, 10]} />
            <meshBasicMaterial ref={led} color="#ff2a2a" transparent />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function HeroCanvas({ lite, run, still, telem }: { lite: boolean; run: boolean; still: boolean; telem: HTMLElement | null }) {
  useEffect(() => {
    const mv = (e: PointerEvent) => {
      ptr.x = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.y = -((e.clientY / window.innerHeight) * 2 - 1);
      ptr.live = 2;
    };
    const tilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      ptr.x = Math.max(-1, Math.min(1, e.gamma / 30));
      ptr.y = Math.max(-1, Math.min(1, -(e.beta - 45) / 30));
      ptr.live = 2;
    };
    // iOS zahteva dovoljenje za senzor nagiba ob prvem dotiku
    const ask = () => {
      try {
        const D = (window as any).DeviceOrientationEvent;
        if (D && typeof D.requestPermission === 'function') D.requestPermission().catch(() => {});
      } catch {}
    };
    window.addEventListener('pointermove', mv, { passive: true });
    window.addEventListener('deviceorientation', tilt, { passive: true });
    window.addEventListener('touchend', ask, { once: true });
    return () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('deviceorientation', tilt);
      window.removeEventListener('touchend', ask);
    };
  }, []);

  return (
    <Canvas
      dpr={lite ? [1, 1.5] : [1, 1.5]}
      gl={{ antialias: !lite, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 35, position: [0, 0, 8], near: 0.05, far: 50 }}
      frameloop={still || !run ? 'demand' : 'always'}
      aria-hidden
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[-4, 6, 6]} intensity={2.6} />
      <directionalLight position={[5, 2, -4]} intensity={1.4} color="#cfd6ff" />
      <pointLight position={[3.5, -0.5, 4]} intensity={9} color="#D90B0B" />
      <AdaptiveDpr />
      <BulletCamera lite={lite} telem={telem} />
    </Canvas>
  );
}
