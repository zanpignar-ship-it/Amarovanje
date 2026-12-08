'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import AdaptiveDpr from './AdaptiveDpr';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const MONO = '"JetBrains Mono Variable", monospace';
const DISP = '"Archivo Variable", sans-serif';
const EVENTS: [string, string, string, boolean][] = [
  ['02:14', 'Oseba pri vhodu', 'CAM 01', true],
  ['18:32', 'Vozilo na dovozu', 'CAM 02', false],
  ['12:05', 'Gibanje pri vratih', 'CAM 01', false],
  ['07:48', 'Gibanje na vrtu', 'CAM 05', false],
];

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function feed(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, label: string, t: number, person = -1) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#0d1220'); g.addColorStop(1, '#1b1e24');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = '#262a31'; c.fillRect(x, y + h * 0.62, w, h * 0.38);
  c.fillStyle = '#343941'; c.fillRect(x + w * 0.52, y + h * 0.2, w * 0.4, h * 0.5);
  c.fillStyle = '#0b0c0e'; c.fillRect(x + w * 0.62, y + h * 0.4, w * 0.1, h * 0.3);
  c.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < h; i += 4) c.fillRect(x, y + i, w, 1);
  c.fillRect(x, y + ((t * 60) % h), w, 6);
  if (person >= 0) {
    const px = x + w * (0.08 + 0.48 * person), py = y + h * 0.42, pw = w * 0.1, ph = h * 0.36;
    c.fillStyle = '#050506'; rr(c, px + pw * 0.25, py + ph * 0.2, pw * 0.5, ph * 0.8, 8); c.fill();
    c.beginPath(); c.arc(px + pw / 2, py + ph * 0.12, pw * 0.2, 0, 7); c.fill();
    c.strokeStyle = '#ff2a2a'; c.lineWidth = 3; c.strokeRect(px - 4, py - 6, pw + 8, ph + 12);
    c.fillStyle = '#D90B0B'; c.fillRect(px - 5, py - 30, 118, 22);
    c.fillStyle = '#fff'; c.font = `600 14px ${MONO}`; c.fillText('OSEBA 97 %', px + 1, py - 14);
  }
  c.fillStyle = '#F5F5F5'; c.font = `500 15px ${MONO}`; c.fillText(label, x + 12, y + 24);
  if (Math.sin(t * 5) > 0) { c.fillStyle = '#D90B0B'; c.beginPath(); c.arc(x + w - 18, y + 18, 5, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(245,245,245,0.18)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function drawScreen(c: CanvasRenderingContext2D, screen: number, t: number, since: number) {
  const W = 512, H = 1112;
  c.clearRect(0, 0, W, H);
  rr(c, 0, 0, W, H, 56); c.save(); c.clip();
  c.fillStyle = '#0A0A0A'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#F5F5F5'; c.font = `italic 850 30px ${DISP}`; c.fillText('MOJ OBJEKT', 32, 84);
  c.font = `500 16px ${MONO}`; c.fillStyle = 'rgba(245,245,245,0.65)';
  const d = new Date(); c.textAlign = 'right';
  c.fillText(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0'), W - 32, 82);
  c.textAlign = 'left';
  c.fillStyle = '#D90B0B'; c.fillRect(32, 104, 40, 3);
  const top = 136;
  if (screen === 0) {
    feed(c, 32, top, 448, 290, 'CAM 01 · VHOD · V ŽIVO', t);
    const names = ['CAM 02 · DOVOZ', 'CAM 03 · DVORIŠČE', 'CAM 04 · DESNO', 'CAM 05 · VRT'];
    names.forEach((n, i) => feed(c, 32 + (i % 2) * 230, top + 310 + ((i / 2) | 0) * 170, 218, 152, n, t + i));
    c.fillStyle = 'rgba(245,245,245,0.65)'; c.font = `500 15px ${MONO}`; c.fillText('6 KAMER · VSE DELUJEJO', 32, top + 690);
  } else if (screen === 1) {
    c.fillStyle = 'rgba(245,245,245,0.65)'; c.font = `500 15px ${MONO}`; c.fillText('DOGODKI · DANES', 32, top + 16);
    EVENTS.forEach(([time, text, cam, hot], i) => {
      const k = Math.min(1, Math.max(0, (since - i * 0.18) / 0.35));
      const y = top + 44 + i * 132, x = 32 + (1 - k) * 60;
      c.globalAlpha = k;
      c.fillStyle = '#15171A'; c.fillRect(x, y, 448, 116);
      c.fillStyle = hot ? '#D90B0B' : 'rgba(245,245,245,0.25)'; c.fillRect(x, y, 5, 116);
      c.fillStyle = '#F5F5F5'; c.font = `600 22px ${DISP}`; c.fillText(text, x + 24, y + 48);
      c.fillStyle = 'rgba(245,245,245,0.65)'; c.font = `500 15px ${MONO}`; c.fillText(`${time} · ${cam}`, x + 24, y + 84);
      c.globalAlpha = 1;
    });
  } else {
    const p = (since % 6) / 6;
    feed(c, 32, top, 448, 330, 'CAM 01 · POSNETEK 02:14', t, p);
    c.fillStyle = 'rgba(245,245,245,0.2)'; c.fillRect(32, top + 356, 448, 6);
    c.fillStyle = '#D90B0B'; c.fillRect(32, top + 356, 448 * p, 6);
    c.fillStyle = '#F5F5F5'; c.font = `600 24px ${DISP}`; c.fillText('Oseba pri vhodu', 32, top + 420);
    c.fillStyle = 'rgba(245,245,245,0.65)'; c.font = `500 15px ${MONO}`;
    c.fillText('SLEDENJE: CAM 04 → 03 → 02 → 01', 32, top + 456);
    c.fillText('ALARM SPROŽEN · OBVESTILO POSLANO', 32, top + 484);
  }
  // spodnji zavihki
  const tabs = ['ŽIVO', 'DOGODKI', 'POSNETKI'];
  c.fillStyle = '#15171A'; c.fillRect(0, H - 120, W, 120);
  tabs.forEach((n, i) => {
    c.fillStyle = i === screen ? '#F5F5F5' : 'rgba(245,245,245,0.5)';
    c.font = `600 16px ${MONO}`; c.textAlign = 'center'; c.fillText(n, W / 6 + (i * W) / 3, H - 62);
    if (i === screen) { c.fillStyle = '#D90B0B'; c.fillRect((i * W) / 3 + 40, H - 120, W / 3 - 80, 4); }
  });
  c.textAlign = 'left';
  c.restore();
}

function Phone({ screen, lite, run }: { screen: number; lite: boolean; run: boolean }) {
  const invalidate = useThree((st) => st.invalidate);
  const { tex, ctx } = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1112;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return { tex, ctx: cv.getContext('2d')! };
  }, []);
  // telefon miruje, zato se izriše samo, ko se spremeni slika na zaslonu (15-krat na sekundo)
  useEffect(() => {
    const t0 = performance.now();
    const draw = () => { const t = performance.now() / 1000; drawScreen(ctx, screen, t, (performance.now() - t0) / 1000); tex.needsUpdate = true; invalidate(); };
    draw();
    document.fonts?.ready.then(draw);
    if (!run) return;
    const id = setInterval(draw, 66);
    return () => clearInterval(id);
  }, [screen, run, ctx, tex, invalidate]);
  const body = useMemo(() => {
    const w = 1.56, h = 3.3, r = 0.24, s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: lite ? 6 : 12 });
  }, [lite]);
  return (
    <group>
      <mesh geometry={body} position={[0, 0, -0.08]}>
        <meshStandardMaterial color="#1a1c20" roughness={0.35} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[1.44, 3.13]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

export function PhoneCanvas({ lite, run, still, screen }: { lite: boolean; run: boolean; still: boolean; screen: number }) {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }} camera={{ fov: 30, position: [0, 0, 7] }} frameloop="demand" aria-hidden>
      <ambientLight intensity={0.7} />
      <directionalLight position={[-3, 4, 5]} intensity={2.4} />
      <pointLight position={[3, -2, 2]} intensity={14} color="#D90B0B" />
      <Phone screen={screen} lite={lite} run={run && !still} />
    </Canvas>
  );
}

function Box({ s, p, c, edge = true }: { s: [number, number, number]; p: [number, number, number]; c: string; edge?: boolean }) {
  const geo = useMemo(() => new THREE.BoxGeometry(...s), [s[0], s[1], s[2]]); // eslint-disable-line
  const ed = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  return (
    <group position={p}>
      <mesh geometry={geo}><meshStandardMaterial color={c} roughness={0.85} flatShading /></mesh>
      {edge && <lineSegments geometry={ed}><lineBasicMaterial color="#f5f5f5" transparent opacity={0.4} /></lineSegments>}
    </group>
  );
}
const Dot = ({ p }: { p: [number, number, number] }) => (
  <mesh position={p}><sphereGeometry args={[0.09, 10, 8]} /><meshBasicMaterial color="#ff2a2a" /></mesh>
);

function Objects({ kind }: { kind: number }) {
  const root = useRef<THREE.Group>(null!), a = useRef<THREE.Group>(null!), b = useRef<THREE.Group>(null!);
  const roof = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-1.3, 0); s.lineTo(1.3, 0); s.lineTo(0, 0.95); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 3.1, bevelEnabled: false });
  }, []);
  const roofE = useMemo(() => new THREE.EdgesGeometry(roof), [roof]);
  useFrame((_, dt) => {
    root.current.rotation.y += dt * 0.25;
    const k = 1 - Math.exp(-dt * 7);
    const sa = kind === 0 ? 1 : 0.0001, sb = kind === 1 ? 1 : 0.0001;
    a.current.scale.setScalar(a.current.scale.x + (sa - a.current.scale.x) * k);
    b.current.scale.setScalar(b.current.scale.x + (sb - b.current.scale.x) * k);
  });
  return (
    <group ref={root} position={[0, -0.7, 0]}>
      <Box s={[5.4, 0.16, 4]} p={[0, -0.08, 0]} c="#22262b" />
      <group ref={a}>
        <Box s={[2.9, 1.6, 2.2]} p={[0, 0.8, 0]} c="#d3d6da" />
        <group position={[-1.55, 1.6, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={roof}><meshStandardMaterial color="#3b4047" flatShading /></mesh>
          <lineSegments geometry={roofE}><lineBasicMaterial color="#f5f5f5" transparent opacity={0.4} /></lineSegments>
        </group>
        <Box s={[0.5, 0.95, 0.04]} p={[-0.4, 0.48, 1.12]} c="#15171A" edge={false} />
        <Dot p={[-1.45, 1.5, 1.1]} /><Dot p={[1.45, 1.5, 1.1]} /><Dot p={[1.45, 1.5, -1.1]} /><Dot p={[-1.45, 1.5, -1.1]} />
      </group>
      <group ref={b} scale={0.0001}>
        <Box s={[4.2, 1.7, 2.6]} p={[0.2, 0.85, 0]} c="#aeb3b9" />
        <Box s={[4.3, 0.1, 2.7]} p={[0.2, 1.75, 0]} c="#3b4047" edge={false} />
        <Box s={[1.3, 1.1, 1.2]} p={[-2.0, 0.55, 0.9]} c="#d3d6da" />
        <Box s={[1.1, 1.2, 0.04]} p={[1.2, 0.6, 1.32]} c="#6f747c" edge={false} />
        <Box s={[1.1, 1.2, 0.04]} p={[-0.2, 0.6, 1.32]} c="#6f747c" edge={false} />
        <Box s={[4.2, 0.14, 0.03]} p={[0.2, 1.5, 1.32]} c="#D90B0B" edge={false} />
        <Dot p={[-1.9, 1.65, 1.3]} /><Dot p={[2.3, 1.65, 1.3]} /><Dot p={[2.3, 1.65, -1.3]} /><Dot p={[-1.9, 1.65, -1.3]} /><Dot p={[0.5, 1.65, 1.3]} /><Dot p={[-2.65, 1.0, 1.5]} />
      </group>
    </group>
  );
}

export function ObjectCanvas({ lite, run, still, kind }: { lite: boolean; run: boolean; still: boolean; kind: number }) {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ antialias: !lite, alpha: true }} camera={{ fov: 28, position: [7, 5.2, 7] }} frameloop={still || !run ? 'demand' : 'always'} aria-hidden>
      <ambientLight intensity={1.1} />
      <directionalLight position={[-5, 9, 4]} intensity={2.2} />
      <AdaptiveDpr />
      <Objects kind={kind} />
    </Canvas>
  );
}
