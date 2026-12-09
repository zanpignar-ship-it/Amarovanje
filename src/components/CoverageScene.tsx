'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CAMS, PLOT, HOUSE, coverage } from '@/lib/sim';

const S = 48; // px na meter v teksturi pokritosti
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const back = (m: number) => 1 + 2.7 * Math.pow(m - 1, 3) + 1.7 * Math.pow(m - 1, 2);
const EDGE = new THREE.LineBasicMaterial({ color: '#15171A', transparent: true, opacity: 0.14 });

type Props = { on: boolean[]; hover: number; reduced: boolean; onCoverage: (p: number) => void };

function Block({ s, p, c, edge = true }: { s: [number, number, number]; p: [number, number, number]; c: string; edge?: boolean }) {
  const geo = useMemo(() => new THREE.BoxGeometry(...s), [s[0], s[1], s[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  const ed = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  return (
    <group position={p}>
      <mesh geometry={geo}><meshStandardMaterial color={c} roughness={1} flatShading /></mesh>
      {edge && <lineSegments geometry={ed} material={EDGE} />}
    </group>
  );
}

function Scene({ on, hover, reduced, onCoverage, labels }: Props & { labels: React.RefObject<HTMLDivElement | null> }) {
  const { camera, size, invalidate } = useThree();
  const k = useRef<number[]>(CAMS.map((_, i) => (reduced && on[i] ? 1 : 0)));
  // ob prvem prikazu se kamere namestijo ena za drugo
  const delay = useRef<number[]>(CAMS.map((_, i) => (reduced ? 0 : 0.45 + i * 0.3)));
  const camRefs = useRef<(THREE.Group | null)[]>([]);
  const last = useRef('');
  const lastPct = useRef(-1);
  const v = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const c = camera as THREE.OrthographicCamera;
    const portrait = size.width < size.height;
    c.zoom = Math.min(size.width / (portrait ? 16.8 : 19.8), size.height / (portrait ? 16 : 13.4));
    c.position.set(12, 10.5, 12);
    c.lookAt(0, 0.1, 0);
    c.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  useEffect(() => { invalidate(); }, [on, hover, invalidate]);

  const { tex, ctx } = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = (PLOT.x1 - PLOT.x0) * S;
    cv.height = (PLOT.z1 - PLOT.z0) * S;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { tex, ctx: cv.getContext('2d')! };
  }, []);
  const roof = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.05, 0); s.lineTo(2.05, 0); s.lineTo(0, 1.3); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 4.7, bevelEnabled: false });
  }, []);
  const roofEdges = useMemo(() => new THREE.EdgesGeometry(roof), [roof]);
  const winMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#AEBFCD', roughness: 0.6 }), []);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    let moving = false;
    for (let i = 0; i < CAMS.length; i++) {
      const target = on[i] ? 1 : 0;
      if (delay.current[i] > 0) { delay.current[i] -= d; moving = true; continue; }
      const cur = k.current[i];
      if (cur !== target) {
        const step = reduced ? 1 : d / 0.75;
        k.current[i] = target > cur ? Math.min(target, cur + step) : Math.max(target, cur - step);
        moving = true;
      }
    }
    const m = k.current.map((x) => clamp(x / 0.35));
    const cone = k.current.map((x) => { const c = clamp((x - 0.35) / 0.65); return 1 - Math.pow(1 - c, 3); });

    CAMS.forEach((cam, i) => {
      const g = camRefs.current[i];
      if (g) {
        g.scale.setScalar(m[i] <= 0 ? 0.0001 : back(m[i]));
        g.position.y = cam.pos[1] + (1 - m[i]) * 1.1;
      }
      const el = labels.current?.children[i] as HTMLElement | undefined;
      if (el) {
        v.set(cam.pos[0], cam.pos[1] + 0.62, cam.pos[2]).project(camera);
        el.style.transform = `translate(${((v.x * 0.5 + 0.5) * size.width).toFixed(1)}px,${((-v.y * 0.5 + 0.5) * size.height).toFixed(1)}px)`;
        el.style.opacity = m[i].toFixed(2);
        el.classList.toggle('hot', hover === i);
      }
    });

    const sig = cone.map((x) => x.toFixed(3)).join() + '|' + hover;
    if (sig !== last.current) {
      last.current = sig;
      const W = ctx.canvas.width, H = ctx.canvas.height;
      ctx.clearRect(0, 0, W, H);
      // slepe pege: rahlo rdeče, šrafirano
      ctx.fillStyle = 'rgba(217,11,11,0.09)';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(217,11,11,0.30)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = -H; x < W; x += 16) { ctx.moveTo(x, 0); ctx.lineTo(x + H, H); }
      ctx.stroke();
      const sector = (i: number) => {
        const cam = CAMS[i];
        const cx = (cam.pos[0] - PLOT.x0) * S, cy = (cam.pos[2] - PLOT.z0) * S;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, cam.range * cone[i] * S, cam.dir - cam.fov / 2, cam.dir + cam.fov / 2);
        ctx.closePath();
      };
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      for (let i = 0; i < CAMS.length; i++) if (cone[i] > 0) { sector(i); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < CAMS.length; i++) {
        if (cone[i] <= 0) continue;
        sector(i);
        const hot = hover === i;
        ctx.fillStyle = hot ? 'rgba(217,11,11,0.12)' : 'rgba(255,255,255,0.32)';
        ctx.fill();
        ctx.strokeStyle = hot ? 'rgba(217,11,11,0.85)' : 'rgba(21,23,26,0.22)';
        ctx.lineWidth = hot ? 3 : 1.5;
        ctx.stroke();
      }
      ctx.clearRect((HOUSE.x0 - PLOT.x0) * S, (HOUSE.z0 - PLOT.z0) * S, (HOUSE.x1 - HOUSE.x0) * S, (HOUSE.z1 - HOUSE.z0) * S);
      tex.needsUpdate = true;
      const p = coverage(cone);
      const r = p > 99.4 ? 100 : Math.floor(p);
      if (r !== lastPct.current) { lastPct.current = r; onCoverage(r); }
    }
    if (moving) invalidate();
  });

  return (
    <>
      <ambientLight intensity={1.7} />
      <directionalLight position={[-6, 12, 5]} intensity={1.5} />
      <directionalLight position={[7, 5, -3]} intensity={0.45} />

      {/* parcela */}
      <Block s={[14.5, 0.36, 10.5]} p={[0, -0.18, 0]} c="#DCDFE3" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial color="#E9EBEE" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0.012, 3.4]}>
        <planeGeometry args={[2, 3.2]} />
        <meshStandardMaterial color="#D3D7DC" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1, 0.012, 3.4]}>
        <planeGeometry args={[0.7, 3.2]} />
        <meshStandardMaterial color="#D3D7DC" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[14, 10]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} />
      </mesh>
      {/* ograja z odprtino pri dovozu */}
      <Block s={[14, 0.32, 0.05]} p={[0, 0.16, -5]} c="#C3C8CE" edge={false} />
      <Block s={[0.05, 0.32, 10]} p={[-7, 0.16, 0]} c="#C3C8CE" edge={false} />
      <Block s={[0.05, 0.32, 10]} p={[7, 0.16, 0]} c="#C3C8CE" edge={false} />
      <Block s={[8.2, 0.32, 0.05]} p={[-2.9, 0.16, 5]} c="#C3C8CE" edge={false} />
      <Block s={[3.8, 0.32, 0.05]} p={[5.1, 0.16, 5]} c="#C3C8CE" edge={false} />

      {/* hiša in garaža */}
      <Block s={[4.4, 2.4, 3.6]} p={[-1, 1.2, 0]} c="#FFFFFF" />
      <group position={[-3.35, 2.4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh geometry={roof}><meshStandardMaterial color="#2E3238" roughness={1} flatShading /></mesh>
        <lineSegments geometry={roofEdges} material={EDGE} />
      </group>
      <Block s={[2, 1.9, 3.6]} p={[2.2, 0.95, 0]} c="#F1F2F4" />
      <Block s={[2.1, 0.1, 3.7]} p={[2.2, 1.95, 0]} c="#2E3238" edge={false} />
      <Block s={[1.5, 1.4, 0.04]} p={[2.2, 0.7, 1.82]} c="#C8CCD2" edge={false} />
      <Block s={[0.62, 1.2, 0.04]} p={[-1, 0.6, 1.82]} c="#2E3238" edge={false} />
      {[[-2.4, 1.3, 1.815, 0], [0.3, 1.3, 1.815, 0], [3.215, 1.1, 0, 1]].map(([x, y, z, side], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, side ? Math.PI / 2 : 0, 0]} material={winMat}>
          <planeGeometry args={[0.9, 0.7]} />
        </mesh>
      ))}
      {([[-5.6, 3.6, 1], [-5.8, -3.4, 1.15], [-6, -0.4, 0.85], [0.2, -3.9, 1], [-3.4, 4.1, 0.75]] as const).map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.07, 0.09, 0.6, 6]} /><meshStandardMaterial color="#8C8279" /></mesh>
          <mesh position={[0, 1.15, 0]}><coneGeometry args={[0.55, 1.4, 7]} /><meshStandardMaterial color="#8FA295" flatShading /></mesh>
        </group>
      ))}

      {/* kamere (naprej = +x) */}
      {CAMS.map((cam, i) => (
        <group key={cam.id} ref={(g) => { camRefs.current[i] = g; }} position={cam.pos} rotation={[0, -cam.dir, 0]} scale={0.0001}>
          <mesh position={[0.12, 0, 0]} rotation={[0, 0, -Math.PI / 2 + 0.25]}>
            <cylinderGeometry args={[0.1, 0.1, 0.42, 12]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
          </mesh>
          <mesh position={[0.33, -0.05, 0]}><sphereGeometry args={[0.055, 10, 8]} /><meshBasicMaterial color="#D90B0B" /></mesh>
          <mesh position={[-0.12, 0.02, 0]}><boxGeometry args={[0.12, 0.12, 0.12]} /><meshStandardMaterial color="#2E3238" /></mesh>
        </group>
      ))}
    </>
  );
}

export default function CoverageScene(props: Props) {
  const labels = useRef<HTMLDivElement>(null);
  return (
    <>
      <Canvas
        orthographic
        dpr={[1, 1.75]}
        frameloop="demand"
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [12, 10.5, 12], near: 0.1, far: 100, zoom: 36 }}
        aria-hidden
      >
        <Scene {...props} labels={labels} />
      </Canvas>
      <div className="cov-labels" ref={labels} aria-hidden>
        {props.on.map((_, i) => <span key={i}>{i + 1}</span>)}
      </div>
    </>
  );
}
