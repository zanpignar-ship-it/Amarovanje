/** Skupno stanje, ki ga GSAP časovnice pišejo, 3D prizori pa berejo vsako sličico. */
export const sim = {
  zoom: 0, // hero: vožnja skozi objektiv 0..1
  c0: 0, c1: 0, c2: 0, c3: 0, c4: 0, c5: 0, // montaža kamer 0..1
  night: 0, // dan -> noč
  walk: -1, // položaj silhuete na poti 0..1 (-1 = ni je)
  alarm: 0,
  tz: 1, // dodatna povečava terena (prihod skozi objektiv)
};

export const PLOT = { x0: -7, x1: 7, z0: -5, z1: 5 };
export const HOUSE = { x0: -3.2, x1: 3.2, z0: -1.8, z1: 1.8 };

export type Cam = { id: string; name: string; pos: [number, number, number]; dir: number; fov: number; range: number };
const D = Math.PI / 180;
export const CAMS: Cam[] = [
  { id: 'CAM 01', name: 'Vhod', pos: [-1, 2.1, 1.85], dir: 90 * D, fov: 70 * D, range: 3.4 },
  { id: 'CAM 02', name: 'Dovoz', pos: [2.2, 1.9, 1.85], dir: 90 * D, fov: 64 * D, range: 3.6 },
  { id: 'CAM 03', name: 'Sprednje dvorišče', pos: [-3.2, 2.4, 1.8], dir: 45 * D, fov: 96 * D, range: 20 },
  { id: 'CAM 04', name: 'Desna stran', pos: [3.2, 1.9, 1.8], dir: -45 * D, fov: 96 * D, range: 20 },
  { id: 'CAM 05', name: 'Zadnji vrt', pos: [3.2, 1.9, -1.8], dir: -135 * D, fov: 96 * D, range: 20 },
  { id: 'CAM 06', name: 'Leva stran', pos: [-3.2, 2.4, -1.8], dir: 135 * D, fov: 96 * D, range: 20 },
];

export function inSector(cam: Cam, x: number, z: number, k = 1) {
  const dx = x - cam.pos[0];
  const dz = z - cam.pos[2];
  if (dx * dx + dz * dz > cam.range * k * (cam.range * k)) return false;
  let a = Math.atan2(dz, dx) - cam.dir;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  return Math.abs(a) <= cam.fov / 2;
}

const SAMPLES: [number, number][] = [];
for (let x = PLOT.x0 + 0.125; x < PLOT.x1; x += 0.25)
  for (let z = PLOT.z0 + 0.125; z < PLOT.z1; z += 0.25)
    if (!(x > HOUSE.x0 && x < HOUSE.x1 && z > HOUSE.z0 && z < HOUSE.z1)) SAMPLES.push([x, z]);

/** Dejanski delež parcele, ki ga vidi vsaj ena kamera (k = razprtost stožca 0..1). */
export function coverage(k: number[]) {
  let n = 0;
  for (const [x, z] of SAMPLES) {
    for (let i = 0; i < CAMS.length; i++) {
      if (k[i] > 0 && inSector(CAMS[i], x, z, k[i])) { n++; break; }
    }
  }
  return (n / SAMPLES.length) * 100;
}

const PATH: [number, number][] = [[7.5, -3.0], [5.2, -2.2], [5.0, 2.4], [2.4, 3.4], [-0.8, 2.8]];
const SEG = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]));
const TOTAL = SEG.reduce((a, b) => a + b, 0);
export function walkPos(t: number): [number, number, number] {
  let d = Math.min(Math.max(t, 0), 1) * TOTAL;
  for (let i = 0; i < SEG.length; i++) {
    if (d <= SEG[i] || i === SEG.length - 1) {
      const f = Math.min(d / SEG[i], 1);
      const a = PATH[i], b = PATH[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
    }
    d -= SEG[i];
  }
  return [0, 0, 0];
}
/** Katera kamera trenutno sledi osebi (glava kamere se obrača za njo, zato drži sled do predaje). */
export function activeCam(x: number, z: number, prev = -1) {
  if (x > PLOT.x1) return -1;
  if (inSector(CAMS[0], x, z)) return 0;
  if (inSector(CAMS[1], x, z)) return 1;
  if (prev === 1 && Math.hypot(x - CAMS[1].pos[0], z - CAMS[1].pos[2]) < CAMS[1].range) return 1;
  if (z >= HOUSE.z1 && x >= HOUSE.x0) return 2;
  if (x >= HOUSE.x1) return 3;
  if (z <= HOUSE.z0) return 4;
  return 5;
}
