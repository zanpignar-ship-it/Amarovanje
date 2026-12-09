/** Geometrija za fotografijo hiše (koordinate v sliki 1536 × 864). */
export const IMG_W = 1536;
export const IMG_H = 864;

export type PhotoCam = { name: string; label: [number, number]; apex: [number, number]; dir: number; fov: number; r: number; ys: number };

// vidno polje vsake kamere na tleh: vrh, smer (°), kot (°), doseg in sploščenost zaradi perspektive
export const PHOTO_CAMS: PhotoCam[] = [
  { name: 'Vhod', label: [585, 370], apex: [572, 488], dir: 100, fov: 130, r: 430, ys: 0.75 },
  { name: 'Dovoz', label: [760, 372], apex: [772, 527], dir: 100, fov: 110, r: 420, ys: 0.8 },
  { name: 'Leva stran', label: [248, 285], apex: [245, 332], dir: 130, fov: 180, r: 420, ys: 0.7 },
  { name: 'Garaža', label: [1008, 432], apex: [1010, 600], dir: 130, fov: 140, r: 380, ys: 0.8 },
  { name: 'Desna stran', label: [1094, 432], apex: [1050, 612], dir: 30, fov: 160, r: 440, ys: 0.8 },
  { name: 'Terasa', label: [1252, 322], apex: [1252, 452], dir: -60, fov: 130, r: 430, ys: 0.7 },
];

// parcela znotraj ograje in obris hiše
export const PLOT: [number, number][] = [[0, 330], [1040, 175], [1536, 240], [1536, 360], [1115, 864], [780, 864], [700, 805], [430, 705], [0, 500]];
export const HOUSE: [number, number][] = [[235, 250], [360, 100], [1045, 88], [1040, 240], [1255, 282], [1250, 462], [1048, 630], [790, 545], [757, 542], [565, 515], [380, 452], [240, 328]];

function inPoly(x: number, y: number, P: [number, number][]) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [x1, y1] = P[i], [x2, y2] = P[j];
    if ((y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) c = !c;
  }
  return c;
}

export function inCone(c: PhotoCam, x: number, y: number, k = 1) {
  const dx = x - c.apex[0], dy = (y - c.apex[1]) / c.ys, r = c.r * k;
  if (dx * dx + dy * dy > r * r) return false;
  let a = (Math.atan2(dy, dx) * 180) / Math.PI - c.dir;
  a = ((a + 540) % 360) - 180;
  return Math.abs(a) <= c.fov / 2;
}

let SAMPLES: [number, number][] | null = null;
/** Delež vidne parcele (brez hiše), ki ga pokriva vsaj ena kamera; k = razprtost posameznega stožca 0..1. */
export function photoCoverage(k: number[]) {
  if (!SAMPLES) {
    SAMPLES = [];
    for (let x = 4; x < IMG_W; x += 8) for (let y = 4; y < IMG_H; y += 8) if (inPoly(x, y, PLOT) && !inPoly(x, y, HOUSE)) SAMPLES.push([x, y]);
  }
  let n = 0;
  for (const [x, y] of SAMPLES) {
    for (let i = 0; i < PHOTO_CAMS.length; i++) if (k[i] > 0 && inCone(PHOTO_CAMS[i], x, y, k[i])) { n++; break; }
  }
  return (n / SAMPLES.length) * 100;
}

export function conePath(ctx: CanvasRenderingContext2D, c: PhotoCam, k: number, steps = 32) {
  ctx.moveTo(c.apex[0], c.apex[1]);
  for (let i = 0; i <= steps; i++) {
    const a = ((c.dir - c.fov / 2 + (c.fov * i) / steps) * Math.PI) / 180;
    ctx.lineTo(c.apex[0] + Math.cos(a) * c.r * k, c.apex[1] + Math.sin(a) * c.r * k * c.ys);
  }
  ctx.closePath();
}
