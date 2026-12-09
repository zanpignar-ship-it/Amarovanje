'use client';
import { useState } from 'react';
import { useCount } from './useCount';
import hisaL from '@/app/calc-hisa-1200.webp';
import hisaS from '@/app/calc-hisa-720.webp';
import lokalL from '@/app/calc-lokal-1200.webp';
import lokalS from '@/app/calc-lokal-720.webp';
import halaL from '@/app/calc-hala-1200.webp';
import halaS from '@/app/calc-hala-720.webp';

const src = (m: unknown): string => (typeof m === 'string' ? m : (m as { src: string }).src);
// fotografija iz zraka za vsako vrsto objekta in obris stavbe na njej (koordinate 1536 × 864)
const PHOTOS = [
  { l: hisaL, s: hisaS, alt: 'Sodobna družinska hiša z vrtom, pogled od zgoraj', rect: { x: 470, y: 255, w: 598, h: 275 }, r: 230 },
  { l: lokalL, s: lokalS, alt: 'Poslovni lokal s parkiriščem, pogled od zgoraj', rect: { x: 490, y: 198, w: 558, h: 312 }, r: 240 },
  { l: halaL, s: halaS, alt: 'Industrijska hala z dvoriščem, pogled od zgoraj', rect: { x: 200, y: 160, w: 1142, h: 385 }, r: 250 },
];

const TYPES = ['Hiša', 'Lokal', 'Hala'];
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
  const ph = PHOTOS[type];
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
            {PHOTOS.map((p, i) => (
              <img
                key={i}
                className={i === type ? 'on' : ''}
                src={src(p.l)}
                srcSet={`${src(p.s)} 720w, ${src(p.l)} 1200w`}
                sizes="(max-width: 960px) 100vw, 55vw"
                alt={i === type ? p.alt : ''}
                aria-hidden={i !== type}
                width={1200}
                height={675}
                loading="lazy"
              />
            ))}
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
