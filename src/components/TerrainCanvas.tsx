'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import AdaptiveDpr from './AdaptiveDpr';
import { sim, CAMS, PLOT, HOUSE, coverage, walkPos, activeCam } from '@/lib/sim';

const S = 50; // px na meter v teksturi pokritosti
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const back = (m: number) => 1 + 2.7 * Math.pow(m - 1, 3) + 1.7 * Math.pow(m - 1, 2);

function Block({ size, pos, color, edge = true }: { size: [number, number, number]; pos: [number, number, number]; color: string; edge?: boolean }) {
  const geo = useMemo(() => new THREE.BoxGeometry(...size), [size[0], size[1], size[2]]); // eslint-disable-line
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  return (
    <group position={pos}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={color} roughness={0.85} flatShading />
      </mesh>
      {edge && (
        <lineSegments geometry={edges}>
          <lineBasicMaterial color="#f5f5f5" transparent opacity={0.35} />
        </lineSegments>
      )}
    </group>
  );
}

function Scene({ lite, hud }: { lite: boolean; hud: HTMLElement | null }) {
  const { camera, size } = useThree();
  const amb = useRef<THREE.AmbientLight>(null!);
  const sun = useRef<THREE.DirectionalLight>(null!);
  const moon = useRef<THREE.DirectionalLight>(null!);
  const flood = useRef<THREE.PointLight>(null!);
  const win = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6c7d8c', emissive: '#ffd08a', emissiveIntensity: 0 }), []);
  const camRefs = useRef<(THREE.Group | null)[]>([]);
  const man = useRef<THREE.Group>(null!);
  const last = useRef('');
  const prevAct = useRef(-1);
  const lastLb = useRef<string[]>([]);
  const v = useMemo(() => new THREE.Vector3(), []);
  const t = useRef(0);
  const base = useRef(40);

  // ortografska (izometrična) kamera, prilagojena velikosti zaslona
  useEffect(() => {
    const c = camera as THREE.OrthographicCamera;
    const portrait = size.width < size.height;
    base.current = Math.min(size.width / (portrait ? 17.2 : 22), size.height / (portrait ? 20 : 13.2));
    c.zoom = base.current * sim.tz;
    c.position.set(12, 10.5, 12);
    c.lookAt(0, 0.4, 0);
    c.updateProjectionMatrix();
  }, [camera, size]);

  const { tex, ctx } = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = (PLOT.x1 - PLOT.x0) * S;
    cv.height = (PLOT.z1 - PLOT.z0) * S;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { tex, ctx: cv.getContext('2d')! };
  }, []);

  const roof = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.05, 0); s.lineTo(2.05, 0); s.lineTo(0, 1.35); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 4.7, bevelEnabled: false });
  }, []);
  const roofEdges = useMemo(() => new THREE.EdgesGeometry(roof), [roof]);

  const els = useMemo(() => {
    const q = (s: string) => (hud ? (hud.querySelector(s) as HTMLElement | null) : null);
    return {
      pct: q('[data-h=pct]'), blind: q('[data-h=blind]'), bar: q('[data-h=bar]'), act: q('[data-h=act]'),
      box: q('[data-h=box]'), conf: q('[data-h=conf]'),
      labels: hud ? (Array.from(hud.querySelectorAll('[data-h=label]')) as HTMLElement[]) : [],
      chips: hud ? (Array.from(hud.querySelectorAll('[data-h=chip]')) as HTMLElement[]) : [],
    };
  }, [hud]);

  const project = (x: number, y: number, z: number) => {
    v.set(x, y, z).project(camera);
    return [(v.x * 0.5 + 0.5) * size.width, (-v.y * 0.5 + 0.5) * size.height];
  };

  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05);
    const c = [sim.c0, sim.c1, sim.c2, sim.c3, sim.c4, sim.c5];
    const m = c.map((x) => clamp(x / 0.35));
    const k = c.map((x) => clamp((x - 0.35) / 0.65));
    const n = sim.night;
    const oc = camera as THREE.OrthographicCamera;
    if (Math.abs(oc.zoom - base.current * sim.tz) > 0.001) { oc.zoom = base.current * sim.tz; oc.updateProjectionMatrix(); }

    const [wx, wz, wa] = walkPos(sim.walk);
    const shown = sim.walk >= 0;
    const act = shown && sim.walk > 0.05 ? activeCam(wx, wz, prevAct.current) : -1;
    prevAct.current = act;

    // svetloba: dan -> noč, ob alarmu reflektor pri vhodu
    amb.current.intensity = 1.25 - 0.95 * n;
    amb.current.color.setRGB(1 - 0.35 * n, 1 - 0.25 * n, 1);
    sun.current.intensity = 2.2 * (1 - n);
    moon.current.intensity = 0.55 * n;
    flood.current.intensity = sim.alarm * 14;
    win.emissiveIntensity = n * 1.4;

    // kamere
    CAMS.forEach((cam, i) => {
      const g = camRefs.current[i];
      if (!g) return;
      const s = m[i] <= 0 ? 0.0001 : back(m[i]);
      g.scale.setScalar(s);
      g.position.y = cam.pos[1] + (1 - m[i]) * 1.6;
      const target = act === i ? Math.atan2(wz - cam.pos[2], wx - cam.pos[0]) : cam.dir;
      let d = -target - g.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      g.rotation.y += d * (1 - Math.exp(-dt * 8));
      const lb = els.labels[i];
      if (lb) {
        const [px, py] = project(cam.pos[0], cam.pos[1] + 0.55, cam.pos[2]);
        const key = `${px.toFixed(1)},${py.toFixed(1)},${m[i].toFixed(2)}`;
        if (lastLb.current[i] !== key) {
          lastLb.current[i] = key;
          lb.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;
          lb.style.opacity = m[i].toFixed(2);
        }
        lb.classList.toggle('act', act === i);
      }
      const ch = els.chips[i];
      if (ch) { ch.classList.toggle('on', m[i] > 0.5); ch.classList.toggle('act', act === i); }
    });

    // silhueta + okvir zaznave
    man.current.visible = shown;
    if (shown) {
      man.current.position.set(wx, Math.abs(Math.sin(t.current * 7)) * 0.03 * (sim.alarm > 0.5 ? 0 : 1), wz);
      man.current.rotation.y = -wa + Math.PI / 2;
    }
    if (els.box) {
      const on = act >= 0;
      els.box.style.opacity = on ? '1' : '0';
      if (on) {
        const [px, py] = project(wx, 0.65, wz);
        const z = (camera as THREE.OrthographicCamera).zoom;
        els.box.style.width = (z * 0.95).toFixed(0) + 'px';
        els.box.style.height = (z * 1.6).toFixed(0) + 'px';
        els.box.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-50%)`;
        els.box.classList.toggle('alarm', sim.alarm > 0.5);
        if (els.conf) els.conf.textContent = String(Math.round(88 + 9 * clamp((sim.walk - 0.05) / 0.12)));
        if (els.act) els.act.textContent = `${CAMS[act].id} · ${CAMS[act].name}`;
      } else {
        els.box.classList.remove('alarm');
        if (els.act) els.act.textContent = shown ? '—' : 'pripravljenost';
      }
    }

    // tekstura pokritosti + števec (samo ob spremembi)
    const sig = k.map((x) => x.toFixed(3)).join() + act;
    if (sig !== last.current) {
      last.current = sig;
      const W = ctx.canvas.width, H = ctx.canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(217,11,11,0.30)';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(217,11,11,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = -H; x < W; x += 22) { ctx.moveTo(x, 0); ctx.lineTo(x + H, H); }
      ctx.stroke();
      const sector = (i: number) => {
        const cam = CAMS[i];
        const cx = (cam.pos[0] - PLOT.x0) * S, cy = (cam.pos[2] - PLOT.z0) * S;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, cam.range * k[i] * S, cam.dir - cam.fov / 2, cam.dir + cam.fov / 2);
        ctx.closePath();
      };
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      for (let i = 0; i < 6; i++) if (k[i] > 0) { sector(i); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 6; i++) {
        if (k[i] <= 0) continue;
        sector(i);
        ctx.fillStyle = act === i ? 'rgba(217,11,11,0.22)' : 'rgba(245,245,245,0.07)';
        ctx.fill();
        ctx.strokeStyle = act === i ? 'rgba(255,60,60,0.95)' : 'rgba(245,245,245,0.42)';
        ctx.lineWidth = act === i ? 4 : 2;
        ctx.stroke();
      }
      ctx.clearRect((HOUSE.x0 - PLOT.x0) * S, (HOUSE.z0 - PLOT.z0) * S, (HOUSE.x1 - HOUSE.x0) * S, (HOUSE.z1 - HOUSE.z0) * S);
      tex.needsUpdate = true;
      const p = coverage(k);
      const r = p > 99.4 ? 100 : Math.floor(p);
      if (els.pct) els.pct.textContent = String(r);
      if (els.blind) els.blind.textContent = String(100 - r);
      if (els.bar) els.bar.style.transform = `scaleX(${p / 100})`;
    }
  });

  const trees: [number, number, number][] = lite ? [[-5.6, 3.6, 1], [-5.8, -3.4, 1.15]] : [[-5.6, 3.6, 1], [-5.8, -3.4, 1.15], [-6, -0.4, 0.85], [0.2, -3.9, 1], [-3.4, 4.1, 0.75]];

  return (
    <>
      <ambientLight ref={amb} intensity={1.25} />
      <directionalLight ref={sun} position={[-6, 12, 5]} intensity={2.2} />
      <directionalLight ref={moon} position={[6, 9, -4]} intensity={0} color="#7f9dff" />
      <pointLight ref={flood} position={[-1, 2.6, 2.6]} intensity={0} distance={9} color="#ffffff" />

      {/* parcela */}
      <Block size={[14.5, 0.4, 10.5]} pos={[0, -0.2, 0]} color="#22262b" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0.012, 3.4]}>
        <planeGeometry args={[2, 3.2]} />
        <meshStandardMaterial color="#3a3f46" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1, 0.012, 3.4]}>
        <planeGeometry args={[0.7, 3.2]} />
        <meshStandardMaterial color="#3a3f46" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[14, 10]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} />
      </mesh>
      {/* ograja z odprtino pri dovozu */}
      <Block size={[14, 0.45, 0.06]} pos={[0, 0.22, -5]} color="#4a4f57" edge={false} />
      <Block size={[0.06, 0.45, 10]} pos={[-7, 0.22, 0]} color="#4a4f57" edge={false} />
      <Block size={[0.06, 0.45, 10]} pos={[7, 0.22, 0]} color="#4a4f57" edge={false} />
      <Block size={[8.2, 0.45, 0.06]} pos={[-2.9, 0.22, 5]} color="#4a4f57" edge={false} />
      <Block size={[3.8, 0.45, 0.06]} pos={[5.1, 0.22, 5]} color="#4a4f57" edge={false} />

      {/* hiša + garaža */}
      <Block size={[4.4, 2.4, 3.6]} pos={[-1, 1.2, 0]} color="#d3d6da" />
      <group position={[-3.35, 2.4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh geometry={roof}>
          <meshStandardMaterial color="#3b4047" roughness={0.9} flatShading />
        </mesh>
        <lineSegments geometry={roofEdges}>
          <lineBasicMaterial color="#f5f5f5" transparent opacity={0.35} />
        </lineSegments>
      </group>
      <Block size={[2, 1.9, 3.6]} pos={[2.2, 0.95, 0]} color="#bfc3c8" />
      <Block size={[2.1, 0.1, 3.7]} pos={[2.2, 1.95, 0]} color="#3b4047" edge={false} />
      <Block size={[1.5, 1.4, 0.04]} pos={[2.2, 0.7, 1.82]} color="#7d828a" edge={false} />
      <Block size={[0.62, 1.2, 0.04]} pos={[-1, 0.6, 1.82]} color="#15171A" edge={false} />
      {[[-2.4, 1.3, 1.815, 0], [0.3, 1.3, 1.815, 0], [3.215, 1.1, 0, 1]].map(([x, y, z, side], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, side ? Math.PI / 2 : 0, 0]} material={win}>
          <planeGeometry args={[0.9, 0.7]} />
        </mesh>
      ))}
      {trees.map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.07, 0.09, 0.6, 6]} />
            <meshStandardMaterial color="#4a4038" />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <coneGeometry args={[0.55, 1.5, 7]} />
            <meshStandardMaterial color="#3d4a41" flatShading />
          </mesh>
        </group>
      ))}

      {/* kamere (naprej = +x) */}
      {CAMS.map((cam, i) => (
        <group key={cam.id} ref={(g) => { camRefs.current[i] = g; }} position={cam.pos} rotation={[0, -cam.dir, 0]} scale={0.0001}>
          <mesh position={[0.12, 0, 0]} rotation={[0, 0, -Math.PI / 2 + 0.25]}>
            <cylinderGeometry args={[0.1, 0.1, 0.42, 10]} />
            <meshStandardMaterial color="#f1f1f1" roughness={0.5} />
          </mesh>
          <mesh position={[0.33, -0.05, 0]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial color="#D90B0B" />
          </mesh>
          <mesh position={[-0.12, 0.02, 0]}>
            <boxGeometry args={[0.12, 0.12, 0.12]} />
            <meshStandardMaterial color="#15171A" />
          </mesh>
        </group>
      ))}

      {/* silhueta */}
      <group ref={man} visible={false}>
        <mesh position={[0, 0.5, 0]}>
          <capsuleGeometry args={[0.17, 0.5, 4, 10]} />
          <meshBasicMaterial color="#060607" />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <sphereGeometry args={[0.14, 12, 10]} />
          <meshBasicMaterial color="#060607" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[0.34, 0.4, 24]} />
          <meshBasicMaterial color="#ff2a2a" transparent opacity={0.9} />
        </mesh>
      </group>
    </>
  );
}

export default function TerrainCanvas({ lite, run, still, hud }: { lite: boolean; run: boolean; still: boolean; hud: HTMLElement | null }) {
  return (
    <Canvas
      orthographic
      dpr={[1, 1.5]}
      gl={{ antialias: !lite, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [12, 10.5, 12], near: 0.1, far: 100, zoom: 40 }}
      frameloop={still || !run ? 'demand' : 'always'}
      aria-hidden
    >
      <AdaptiveDpr />
      <Scene lite={lite} hud={hud} />
    </Canvas>
  );
}
