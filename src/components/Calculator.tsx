'use client';
import { useState } from 'react';
import { useCount } from './useCount';
import hisa_sL from '@/app/calc-hisa-s-1200.webp';
import hisa_sS from '@/app/calc-hisa-s-720.webp';
import hisa_mL from '@/app/calc-hisa-m-1200.webp';
import hisa_mS from '@/app/calc-hisa-m-720.webp';
import hisa_lL from '@/app/calc-hisa-l-1200.webp';
import hisa_lS from '@/app/calc-hisa-l-720.webp';
import posl_sL from '@/app/calc-posl-s-1200.webp';
import posl_sS from '@/app/calc-posl-s-720.webp';
import posl_mL from '@/app/calc-posl-m-1200.webp';
import posl_mS from '@/app/calc-posl-m-720.webp';
import posl_lL from '@/app/calc-posl-l-1200.webp';
import posl_lS from '@/app/calc-posl-l-720.webp';
import hala_sL from '@/app/calc-hala-s-1200.webp';
import hala_sS from '@/app/calc-hala-s-720.webp';
import hala_mL from '@/app/calc-hala-m-1200.webp';
import hala_mS from '@/app/calc-hala-m-720.webp';
import hala_lL from '@/app/calc-hala-l-1200.webp';
import hala_lS from '@/app/calc-hala-l-720.webp';

const src = (m: unknown): string => (typeof m === 'string' ? m : (m as { src: string }).src);
// fotografija iz zraka za vsako vrsto in velikost objekta ter obris stavbe na njej (koordinate 1536 × 864)
type Photo = { l: unknown; s: unknown; alt: string; q: Q; r: number };
type Q = [number, number][];
const box = (x: number, y: number, w: number, h: number): Q => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const PHOTOS: Photo[][] = [
  [
    { l: hisa_sL, s: hisa_sS, alt: 'Manjša sodobna hiša z vrtom, pogled od zgoraj', q: [[578, 250], [958, 250], [1008, 562], [518, 562]], r: 200 },
    { l: hisa_mL, s: hisa_mS, alt: 'Sodobna družinska hiša z vrtom, pogled od zgoraj', q: [[498, 252], [1036, 252], [1068, 528], [470, 528]], r: 230 },
    { l: hisa_lL, s: hisa_lS, alt: 'Velika sodobna vila z bazenom, pogled od zgoraj', q: [[462, 272], [1105, 272], [1168, 560], [390, 560]], r: 240 },
  ],
  [
    { l: posl_sL, s: posl_sS, alt: 'Manjši poslovni prostor s parkiriščem, pogled od zgoraj', q: [[555, 126], [985, 126], [1024, 488], [510, 488]], r: 210 },
    { l: posl_mL, s: posl_mS, alt: 'Poslovni prostor s parkiriščem, pogled od zgoraj', q: [[522, 198], [1015, 198], [1047, 512], [490, 512]], r: 240 },
    { l: posl_lL, s: posl_lS, alt: 'Velika poslovna stavba s parkiriščem, pogled od zgoraj', q: [[345, 152], [1195, 152], [1302, 596], [236, 596]], r: 230 },
  ],
  [
    { l: hala_sL, s: hala_sS, alt: 'Manjša delavnica oziroma hala, pogled od zgoraj', q: [[578, 206], [976, 206], [1040, 535], [512, 535]], r: 220 },
    { l: hala_mL, s: hala_mS, alt: 'Srednje velika industrijska hala, pogled od zgoraj', q: [[345, 122], [1195, 122], [1310, 642], [238, 642]], r: 230 },
    { l: hala_lL, s: hala_lS, alt: 'Velika industrijska hala z dvoriščem, pogled od zgoraj', q: [[298, 160], [1250, 160], [1342, 542], [205, 542]], r: 250 },
  ],
];

const TYPES = ['Hiša', 'Poslovni prostor', 'Hala'];
const SIZES = [['do 120 m²', '120–250 m²', 'nad 250 m²'], ['do 80 m²', '80–200 m²', 'nad 200 m²'], ['do 500 m²', '500–2000 m²', 'nad 2000 m²']];
const COUNT = [[3, 4, 6], [3, 5, 7], [4, 8, 12]];
const kam = (n: number) => (n === 1 ? 'kamera' : n === 2 ? 'kameri' : n <= 4 ? 'kamere' : 'kamer');

// doseg kamere skrajšamo, da stožec ne izstopi iz fotografije
const fit = (x: number, y: number, dir: number, fov: number, r: number) => {
  let m = r;
  for (const o of [-fov / 2, 0, fov / 2]) {
    const a = ((dir + o) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), E = 10;
    if (c > 1e-6) m = Math.min(m, (1536 - E - x) / c);
    if (c < -1e-6) m = Math.min(m, (E - x) / c);
    if (s > 1e-6) m = Math.min(m, (864 - E - y) / s);
    if (s < -1e-6) m = Math.min(m, (E - y) / s);
  }
  return Math.max(60, m);
};
const sector = (x: number, y: number, dir: number, fov: number, r0: number) => {
  const r = fit(x, y, dir, fov, r0);
  const a = ((dir - fov / 2) * Math.PI) / 180, b = ((dir + fov / 2) * Math.PI) / 180;
  return `M${x} ${y} L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)} A${r} ${r} 0 0 1 ${(x + Math.cos(b) * r).toFixed(1)} ${(y + Math.sin(b) * r).toFixed(1)} Z`;
};
// kamere enakomerno po obodu stavbe; na vogalih gledajo diagonalno navzven, na stranicah pravokotno navzven
function layout(q: Q, n: number) {
  const k = q.length;
  const cx = q.reduce((a, p) => a + p[0], 0) / k, cy = q.reduce((a, p) => a + p[1], 0) / k;
  const norm = (i: number) => {
    const [ax, ay] = q[i], [bx, by] = q[(i + 1) % k];
    let nx = by - ay, ny = -(bx - ax);
    const l = Math.hypot(nx, ny);
    nx /= l; ny /= l;
    if (nx * ((ax + bx) / 2 - cx) + ny * ((ay + by) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
    return [nx, ny];
  };
  const len = q.map((p, i) => Math.hypot(q[(i + 1) % k][0] - p[0], q[(i + 1) % k][1] - p[1]));
  const P = len.reduce((a, b) => a + b, 0);
  const deg = (x: number, y: number) => (Math.atan2(y, x) * 180) / Math.PI;
  const out: [number, number, number][] = [];
  for (let j = 0; j < n; j++) {
    let s = (j / n) * P, i = 0;
    while (s >= len[i]) { s -= len[i]; i++; }
    const [ax, ay] = q[i], [bx, by] = q[(i + 1) % k], t = s / len[i];
    const [nx, ny] = norm(i);
    if (s < 1) {
      const [px, py] = norm((i + k - 1) % k);
      out.push([ax, ay, deg(nx + px, ny + py)]);
    } else out.push([ax + (bx - ax) * t, ay + (by - ay) * t, deg(nx, ny)]);
  }
  return out;
}

export default function Calculator({ reduced }: { reduced: boolean }) {
  const [type, setType] = useState(0);
  const [size, setSize] = useState(1);
  const n = COUNT[type][size];
  const shown = useCount(n, reduced, 500);
  const ph = PHOTOS[type][size];
  const cams = layout(ph.q, n);

  const request = () => {
    const f = document.querySelector<HTMLFormElement>('.cform');
    if (f) {
      (f.elements.namedItem('objekt') as HTMLSelectElement).value = TYPES[type];
      (f.elements.namedItem('sporocilo') as HTMLTextAreaElement).value =
        `Kalkulator: ${TYPES[type].toLowerCase()}, ${SIZES[type][size]}, okvirno ${n} ${kam(n)}. Prosim za brezplačen ogled objekta.`;
    }
    document.getElementById('kontakt')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section id="kalkulator" className="sec calc-sec">
      <div className="sec-head">
        <h2>Koliko kamer potrebujete?</h2>
        <p className="lead">Izberite vrsto in velikost objekta.</p>
      </div>
      <div className="calc">
        <div className="seg-g calc-t">
          <span id="calc-t">Vrsta objekta</span>
          <div className="seg" role="group" aria-labelledby="calc-t">
            {TYPES.map((t, i) => <button key={t} type="button" aria-pressed={type === i} onClick={() => setType(i)}>{t}</button>)}
          </div>
        </div>
        <div className="seg-g calc-s">
          <span id="calc-s">Velikost</span>
          <div className="seg" role="group" aria-labelledby="calc-s">
            {SIZES[type].map((t, i) => <button key={t} type="button" aria-pressed={size === i} onClick={() => setSize(i)}>{t}</button>)}
          </div>
        </div>
        <p className="calc-note">Priporočilo vključuje snemalnik in ogled na telefonu. Število se lahko spremeni glede na razpored prostorov in vaše želje.</p>
        <button type="button" className="btn calc-btn" onClick={request}>Pošlji povpraševanje</button>

        <div className="calc-card">
          <div className="calc-num" aria-live="polite"><strong>{Math.round(shown)}</strong><span>{kam(n)}, okvirno</span></div>
          <div className="calc-photo">
            {PHOTOS.flatMap((row, t) => row.map((p, z) => {
              const on = t === type && z === size;
              return (
                <img
                  key={t + '-' + z}
                  className={on ? 'on' : ''}
                  src={src(p.l)}
                  srcSet={`${src(p.s)} 720w, ${src(p.l)} 1200w`}
                  sizes="(max-width: 960px) 100vw, 55vw"
                  alt={on ? p.alt : ''}
                  aria-hidden={!on}
                  width={1200}
                  height={675}
                  loading="lazy"
                />
              );
            }))}
            <svg viewBox="0 0 1536 864" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Okvirna postavitev: ${n} ${kam(n)}`}>
              <g key={type + '-' + size} className={reduced ? '' : 'plan-in'}>
                {cams.map(([x, y, d], i) => (
                  <path key={'k' + i} className="cone" d={sector(x, y, d, 92, ph.r)} style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 50}ms` }} />
                ))}
                {cams.map(([x, y], i) => (
                  <g key={'m' + i}><circle cx={x} cy={y} r="13" className="cam" /><circle cx={x} cy={y} r="5" className="lens" /></g>
                ))}
              </g>
            </svg>
            <span className="calc-tag">{TYPES[type]}, {SIZES[type][size]}</span>
          </div>
          <p className="calc-cap">Fotografija je ilustrativna. Natančno postavitev določimo na brezplačnem ogledu.</p>
        </div>
      </div>
    </section>
  );
}
