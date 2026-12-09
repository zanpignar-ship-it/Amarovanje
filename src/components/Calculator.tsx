'use client';
import { useState } from 'react';
import { useCount } from './useCount';

const TYPES = ['Hiša', 'Lokal', 'Hala'];
const SIZES = [['do 120 m²', '120–250 m²', 'nad 250 m²'], ['do 80 m²', '80–200 m²', 'nad 200 m²'], ['do 500 m²', '500–2000 m²', 'nad 2000 m²']];
const COUNT = [[3, 4, 6], [3, 5, 7], [4, 8, 12]];
const DIMS = [[[120, 86], [150, 100], [186, 116]], [[130, 80], [170, 94], [210, 110]], [[180, 100], [240, 120], [300, 140]]];
const kam = (n: number) => (n === 1 ? 'kamera' : n === 2 ? 'kameri' : n <= 4 ? 'kamere' : 'kamer');

const sector = (x: number, y: number, dir: number, fov: number, r: number) => {
  const a = ((dir - fov / 2) * Math.PI) / 180, b = ((dir + fov / 2) * Math.PI) / 180;
  return `M${x} ${y} L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)} A${r} ${r} 0 0 1 ${(x + Math.cos(b) * r).toFixed(1)} ${(y + Math.sin(b) * r).toFixed(1)} Z`;
};
/** Kamere enakomerno razporedi po obodu objekta; na vogalih gledajo diagonalno navzven. */
function layout(w: number, h: number, n: number) {
  const x0 = 200 - w / 2, y0 = 130 - h / 2, P = 2 * (w + h), out: [number, number, number][] = [];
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
  return { x0, y0, cams: out };
}

export default function Calculator({ reduced }: { reduced: boolean }) {
  const [type, setType] = useState(0);
  const [size, setSize] = useState(1);
  const n = COUNT[type][size];
  const shown = useCount(n, reduced, 500);
  const [w, h] = DIMS[type][size];
  const { x0, y0, cams } = layout(w, h, n);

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
    <section id="kalkulator" className="sec">
      <div className="sec-head">
        <h2>Koliko kamer potrebujete?</h2>
        <p className="lead">Izberite vrsto in velikost objekta. Dobite okvirno postavitev, natančno jo določimo na brezplačnem ogledu.</p>
      </div>
      <div className="calc">
        <div className="calc-side">
          <div className="opt-g">
            <span id="calc-t">Vrsta objekta</span>
            <div className="opt" role="group" aria-labelledby="calc-t">
              {TYPES.map((t, i) => <button key={t} type="button" aria-pressed={type === i} onClick={() => setType(i)}>{t}</button>)}
            </div>
          </div>
          <div className="opt-g">
            <span id="calc-s">Velikost</span>
            <div className="opt" role="group" aria-labelledby="calc-s">
              {SIZES[type].map((t, i) => <button key={t} type="button" aria-pressed={size === i} onClick={() => setSize(i)}>{t}</button>)}
            </div>
          </div>
          <div className="calc-res">
            <div className="calc-num" aria-live="polite"><strong>{Math.round(shown)}</strong><span>{kam(n)}, okvirno</span></div>
            <p>Priporočilo vključuje snemalnik in ogled na telefonu. Število se lahko spremeni glede na razpored prostorov in vaše želje.</p>
            <button type="button" className="btn" onClick={request}>Pošlji povpraševanje</button>
          </div>
        </div>
        <div className="calc-plan">
          <svg viewBox="0 0 400 260" role="img" aria-label={`Okvirna postavitev: ${n} ${kam(n)}`}>
            <g key={type + '-' + size} className={reduced ? '' : 'plan-in'}>
              {cams.map(([x, y, d], i) => (
                <path key={'k' + i} className="cone" d={sector(x, y, d, 92, 50)} style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 50}ms` }} />
              ))}
              <rect x={x0} y={y0} width={w} height={h} rx="3" className="bld" />
              <text x="200" y="134" textAnchor="middle" className="plan-label">{TYPES[type]}, {SIZES[type][size]}</text>
              {cams.map(([x, y], i) => (
                <g key={'m' + i}><circle cx={x} cy={y} r="6" className="cam" /><circle cx={x} cy={y} r="2.2" className="lens" /></g>
              ))}
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
