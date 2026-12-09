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
type Photo = { l: unknown; s: unknown; alt: string; rect: { x: number; y: number; w: number; h: number }; r: number };
const PHOTOS: Photo[][] = [
  [
    { l: hisa_sL, s: hisa_sS, alt: 'Manjša sodobna hiša z vrtom, pogled od zgoraj', rect: { x: 518, y: 250, w: 490, h: 312 }, r: 200 },
    { l: hisa_mL, s: hisa_mS, alt: 'Sodobna družinska hiša z vrtom, pogled od zgoraj', rect: { x: 470, y: 255, w: 598, h: 275 }, r: 230 },
    { l: hisa_lL, s: hisa_lS, alt: 'Velika sodobna vila z bazenom, pogled od zgoraj', rect: { x: 390, y: 270, w: 778, h: 305 }, r: 240 },
  ],
  [
    { l: posl_sL, s: posl_sS, alt: 'Manjši poslovni prostor s parkiriščem, pogled od zgoraj', rect: { x: 510, y: 128, w: 514, h: 360 }, r: 210 },
    { l: posl_mL, s: posl_mS, alt: 'Poslovni prostor s parkiriščem, pogled od zgoraj', rect: { x: 490, y: 198, w: 558, h: 312 }, r: 240 },
    { l: posl_lL, s: posl_lS, alt: 'Velika poslovna stavba s parkiriščem, pogled od zgoraj', rect: { x: 232, y: 150, w: 1072, h: 448 }, r: 230 },
  ],
  [
    { l: hala_sL, s: hala_sS, alt: 'Manjša delavnica oziroma hala, pogled od zgoraj', rect: { x: 512, y: 205, w: 530, h: 330 }, r: 220 },
    { l: hala_mL, s: hala_mS, alt: 'Srednje velika industrijska hala, pogled od zgoraj', rect: { x: 236, y: 120, w: 1074, h: 530 }, r: 230 },
    { l: hala_lL, s: hala_lS, alt: 'Velika industrijska hala z dvoriščem, pogled od zgoraj', rect: { x: 200, y: 160, w: 1142, h: 385 }, r: 250 },
  ],
];

const TYPES = ['Hiša', 'Poslovni prostor', 'Hala'];
const SIZES = [['do 120 m²', '120–250 m²', 'nad 250 m²'], ['do 80 m²', '80–200 m²', 'nad 200 m²'], ['do 500 m²', '500–2000 m²', 'nad 2000 m²']];
const COUNT = [[3, 4, 6], [3, 5, 7], [4, 8, 12]];
const kam = (n: number) => (n === 1 ? 'kamera' : n === 2 ? 'kameri' : n <= 4 ? 'kamere' : 'kamer');

const sector = (x: number, y: number, dir: number, fov: number, r: number) => {
  const a = ((dir - fov / 2) * Math.PI) / 180, b = ((dir + fov / 2) * Math.PI) / 180;
  return `M${x} ${y} L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)} A${r} ${r} 0 0 1 ${(x + Math.cos(b) * r).toFixed(1)} ${(y + Math.sin(b) * r).toFixed(1)} Z`;
};
/** Kamere enakomerno razporedi po obodu stavbe; na vogalih gledajo diagonalno navzven. */
function layout(R: { x: number; y: number; w: number; h: number }, n: number) {
  const { x: x0, y: y0, w, h } = R, P = 2 * (w + h), out: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    let s = (i / n) * P;
    if (s < 1) out.push([x0, y0, 225]);
    else if (s < w) out.push([x0 + s, y0, 270]);
    else if ((s -= w) < 1) out.push([x0 + w, y0, 315]);
    else if (s < h) out.push([x0 + w, y0 + s, 0]);
    else if ((s -= h) < 1) out.push([x0 + w, y0 + h, 45]);
    else if (s < w) out.push([x0 + w - s, y0 + h, 90]);
    else if ((s -= w) < 1) out.push([x0, y0 + h, 135]);
    else out.push([x0, y0 + h - s, 180]);
  }
  return out;
}

export default function Calculator({ reduced }: { reduced: boolean }) {
  const [type, setType] = useState(0);
  const [size, setSize] = useState(1);
  const n = COUNT[type][size];
  const shown = useCount(n, reduced, 500);
  const ph = PHOTOS[type][size];
  const cams = layout(ph.rect, n);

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
