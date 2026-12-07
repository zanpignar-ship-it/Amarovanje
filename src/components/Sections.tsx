'use client';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, Flip, decode } from '@/lib/gsap';
import { SERVICES } from '@/lib/services';
import ServiceDetail from './ServiceDetail';

const PhoneCanvas = lazy(() => import('./MiniCanvases').then((m) => ({ default: m.PhoneCanvas })));
const ObjectCanvas = lazy(() => import('./MiniCanvases').then((m) => ({ default: m.ObjectCanvas })));

type P = { lite: boolean; reduced: boolean; ready: boolean };

/** Prizor se predvaja sam, ko pride v pogled. Vrne: ali je trenutno viden in ali je bil že obiskan. */
function useScene(ref: React.RefObject<HTMLElement | null>, label: string, build: ((tl: gsap.core.Timeline, el: HTMLElement) => void) | null, deps: unknown[]) {
  const [active, setActive] = useState(false);
  const [near, setNear] = useState(false);
  const [entered, setEntered] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
      if (build) {
        build(tl, el);
        const h = el.querySelector<HTMLElement>('h2');
        if (h) tl.call(() => { decode(h, { dur: 0.9 }); }, undefined, 0.05);
      }
      ScrollTrigger.create({
        trigger: el, start: 'top 62%', end: 'bottom 38%',
        onEnter: () => { tl.play(); setEntered(true); },
        onToggle: (st) => {
          setActive(st.isActive);
          if (st.isActive) { const s = document.querySelector('[data-scene]'); if (s) s.textContent = label; }
        },
      });
      ScrollTrigger.create({ trigger: el, start: 'top bottom+=300', end: 'bottom top', onToggle: (st) => setNear(st.isActive) });
    }, el);
    return () => ctx.revert();
  }, deps); // eslint-disable-line
  return { active, near, entered };
}
const intro = (tl: gsap.core.Timeline) =>
  tl.from('.kick, .lead', { autoAlpha: 0, y: 24, duration: 0.5, stagger: 0.12 }, 0);

/* ───────── PRIZOR 5 — aplikacija ───────── */
const SCREENS = [
  ['Živa slika', 'Vse kamere v živo, kjerkoli ste.'],
  ['Dogodki', 'Časovnica zaznav, od najnovejše navzdol.'],
  ['Posnetki', 'Posnetek dogodka, pripravljen za ogled.'],
];
export function AppSection({ lite, reduced, ready }: P) {
  const ref = useRef<HTMLElement>(null);
  const [screen, setScreen] = useState(0);
  const [auto, setAuto] = useState(true);
  const { active, near } = useScene(ref, 'CAM 04 · APLIKACIJA', reduced ? null : (tl) => {
    intro(tl)
      .from('.app-stage', { autoAlpha: 0, x: 80, duration: 0.9 }, 0.1)
      .from('.app-tabs li', { autoAlpha: 0, x: -30, duration: 0.45, stagger: 0.12 }, 0.4)
      .from('.app-ring', { autoAlpha: 0, duration: 1.1, stagger: 0.15 }, 0.2);
  }, [reduced]);
  useEffect(() => {
    if (!active || !auto || reduced) return;
    const id = setInterval(() => setScreen((s) => (s + 1) % 3), 4200);
    return () => clearInterval(id);
  }, [active, auto, reduced]);
  return (
    <section id="aplikacija" className="sec app" ref={ref}>
      <div className="sec-copy">
        <p className="kick mono">Nadzor na telefonu</p>
        <h2>Ves objekt na enem zaslonu.</h2>
        <p className="lead">Sistem povežemo z aplikacijo na vašem telefonu. V njej gledate kamere v živo ter pregledujete dogodke in posnetke, kjerkoli ste. Prikaz je ilustrativen, videz aplikacije je odvisen od izbrane opreme.</p>
        <ul className="app-tabs">
          {SCREENS.map(([t, d], i) => (
            <li key={t}>
              <button type="button" aria-pressed={screen === i} onClick={() => { setScreen(i); setAuto(false); }}>
                <b>{t}</b><span>{d}</span>
                {screen === i && auto && active && !reduced && <i key={screen} className="app-prog" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="app-stage">
        <span className="app-ring" aria-hidden /><span className="app-ring r2" aria-hidden />
        {ready && near && <Suspense fallback={null}><PhoneCanvas lite={lite} run={active} still={reduced} screen={screen} /></Suspense>}
      </div>
    </section>
  );
}

/* ───────── PRIZOR 6 — storitve ───────── */
const ICONS = [
  'M10 36 L62 24 L68 46 L18 58 Z M68 31 L86 31 L86 43 L68 43 Z M30 56 L26 76 L14 76',
  'M30 68 L30 46 C30 20 70 20 70 46 L70 68 Z M20 68 L80 68 L80 78 L20 78 Z M44 84 L56 84',
  'M14 22 L86 22 L86 62 L52 62 L34 80 L34 62 L14 62 Z M28 36 L72 36 M28 48 L58 48',
  'M20 82 L54 48 C44 32 60 14 78 22 L64 34 L68 40 L82 28 C88 44 72 60 58 52 L24 86 Z M30 70 L34 74',
  'M50 12 L84 24 C84 56 74 76 50 88 C26 76 16 56 16 24 Z M34 50 L46 62 L68 38',
];
export function ServicesSection({ lite, reduced, ready }: P) {
  const ref = useRef<HTMLElement>(null);
  const [kind, setKind] = useState(0);
  const [on, setOn] = useState(0);
  const [auto, setAuto] = useState(true);
  const flip = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const dlg = useRef<HTMLDivElement>(null);
  const open = (slug: string) => { setDetail(slug); try { history.replaceState(null, '', '#' + slug); } catch {} };
  const close = () => { setDetail(null); try { history.replaceState(null, '', '#storitve'); } catch {} };
  // neposredna povezava: #videonadzor, #alarmni-sistemi … odpre daljši opis
  useEffect(() => {
    const sync = () => { const h = location.hash.slice(1); setDetail(SERVICES.some((x) => x.slug === h) ? h : null); };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    if (!detail) return;
    const el = dlg.current!;
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = 'hidden';
    el.querySelector<HTMLElement>('.detail-close')?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', key);
    let ctx: gsap.Context | undefined;
    if (!reduced) ctx = gsap.context(() => {
      gsap.fromTo(el, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 0.5, ease: 'power3.out' });
      gsap.from('.detail > *, .detail-grid > *', { autoAlpha: 0, y: 24, duration: 0.45, stagger: 0.06, delay: 0.2, ease: 'power2.out' });
      decode(el.querySelector('.detail-h'), { dur: 0.8, delay: 0.2 });
    }, el);
    return () => { window.removeEventListener('keydown', key); document.documentElement.style.overflow = ''; ctx?.revert(); prev?.focus?.(); };
  }, [detail, reduced]); // eslint-disable-line
  const cur = SERVICES.find((x) => x.slug === detail);
  const { active, near } = useScene(ref, 'CAM 05 · STORITVE', reduced ? null : (tl) => {
    intro(tl)
      .from('.srv-visual', { autoAlpha: 0, scale: 0.9, duration: 0.8 }, 0.1)
      .fromTo('.srv-icon path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1, ease: 'power2.inOut' }, 0.2)
      .from('.srv-row', { autoAlpha: 0, x: 50, duration: 0.45, stagger: 0.08 }, 0.3)
      .from('.seg', { autoAlpha: 0, y: 16, duration: 0.4 }, 0.3);
  }, [reduced]);
  const snap = () => { if (!reduced && ref.current) flip.current = Flip.getState(ref.current.querySelectorAll('.srv-row, .seg-ind')); };
  const pick = (i: number, user = true) => { snap(); setOn(i); if (user) setAuto(false); };
  useEffect(() => {
    if (!active || !auto || reduced) return;
    const id = setInterval(() => { snap(); setOn((s) => (s + 1) % SERVICES.length); }, 3800);
    return () => clearInterval(id);
  }, [active, auto, reduced]); // eslint-disable-line
  useLayoutEffect(() => {
    if (reduced || !ref.current) return;
    if (flip.current) {
      Flip.from(flip.current, { duration: 0.5, ease: 'power2.inOut', onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.3 }) });
      flip.current = null;
    }
    gsap.fromTo(ref.current.querySelectorAll('.srv-row.on .srv-body > *'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.07, delay: 0.15 });
    gsap.to(ref.current.querySelector('.srv-icon path'), { morphSVG: ICONS[on], duration: 0.7, ease: 'power2.inOut' });
  }, [on, kind, reduced]);
  return (
    <section id="storitve" className="sec srv" ref={ref}>
      <div className="sec-copy">
        <p className="kick mono">Storitve</p>
        <h2>Od prve kamere do rednega pregleda.</h2>
        <p className="lead">Izberite, kaj varujete. Primeri in objekt se prilagodijo.</p>
        <div className="seg" role="group" aria-label="Vrsta objekta">
          <span className="seg-ind" data-flip-id="seg" style={{ gridColumn: kind + 1 }} aria-hidden />
          {['Hiša', 'Podjetje'].map((k, i) => (
            <button key={k} type="button" className="mono" aria-pressed={kind === i} onClick={() => { snap(); setKind(i); }}>{k}</button>
          ))}
        </div>
        <div className="srv-visual">
          <svg className="srv-icon" viewBox="0 0 100 100" aria-hidden><path d={ICONS[0]} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></svg>
          <div className="srv-obj">
            {ready && near && <Suspense fallback={null}><ObjectCanvas lite={lite} run={active} still={reduced} kind={kind} /></Suspense>}
          </div>
        </div>
      </div>
      <ul className="srv-list">
        {SERVICES.map(({ name, short: desc, house: h, business: p, slug }, i) => (
          <li key={name} className={'srv-row' + (on === i ? ' on' : '')} data-flip-id={'srv' + i}>
            <button type="button" aria-expanded={on === i} onClick={() => pick(i)}>
              <span className="mono">{'0' + (i + 1)}</span><b>{name}</b>
            </button>
            {on === i && (
              <div className="srv-body">
                <p>{desc}</p>
                <p className="srv-ex"><span className="mono">{kind === 0 ? 'Hiša' : 'Podjetje'}</span>{kind === 0 ? h : p}</p>
                <a className="link mono srv-more" href={'#' + slug} onClick={(e) => { e.preventDefault(); setAuto(false); open(slug); }}>Več o storitvi →</a>
              </div>
            )}
          </li>
        ))}
      </ul>
      {cur && (
        <div className="detail-wrap" ref={dlg} role="dialog" aria-modal="true" aria-label={cur.name}>
          <div className="detail-bar mono">
            <span>Storitve / {cur.name}</span>
            <button type="button" className="detail-close mono" onClick={close}>Zapri ✕</button>
          </div>
          <ServiceDetail s={cur} contactHref="#kontakt" onContact={() => { setDetail(null); }} />
          <nav className="detail-nav mono" aria-label="Druge storitve">
            {SERVICES.filter((x) => x.slug !== cur.slug).map((x) => <a key={x.slug} href={'#' + x.slug} onClick={(e) => { e.preventDefault(); open(x.slug); dlg.current?.scrollTo(0, 0); }}>{x.name}</a>)}
          </nav>
        </div>
      )}
    </section>
  );
}

/* ───────── PRIZOR 7 — postopek ───────── */
const PHASES: [string, string][] = [
  ['Ogled', 'Pridemo na objekt ter pregledamo vhode, dovoze in kritične točke.'],
  ['Načrt', 'Izrišemo postavitev kamer in vidna polja ter pripravimo ponudbo.'],
  ['Montaža', 'Napeljemo, pritrdimo in nastavimo opremo.'],
  ['Predaja', 'Pokažemo vam uporabo, namestimo aplikacijo in predamo delujoč sistem.'],
];
const sector = (x: number, y: number, dir: number, fov: number, r: number) => {
  const a = ((dir - fov / 2) * Math.PI) / 180, b = ((dir + fov / 2) * Math.PI) / 180;
  return `M${x} ${y} L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)} A${r} ${r} 0 0 1 ${(x + Math.cos(b) * r).toFixed(1)} ${(y + Math.sin(b) * r).toFixed(1)} Z`;
};
const PCAMS: [number, number, number][] = [[90, 70, 225], [310, 70, 315], [310, 230, 45], [90, 230, 135], [200, 230, 90]];
export function ProcessSection({ reduced }: P) {
  const ref = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState(reduced ? 3 : -1);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  useScene(ref, 'CAM 06 · POSTOPEK', reduced ? null : (tl) => {
    tlRef.current = tl;
    const D = 2.4;
    intro(tl).from('.proc-list li', { autoAlpha: 0, x: -30, duration: 0.4, stagger: 0.1 }, 0.2)
      .addLabel('f0', 0.6).call(() => setPhase(0), undefined, 0.6)
      .fromTo('.pl-out', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.6, ease: 'power1.inOut' }, 0.6)
      .fromTo('.pl-dim', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, stagger: 0.1 }, 1.6)
      .addLabel('f1', 0.6 + D).call(() => setPhase(1), undefined, 0.6 + D)
      .fromTo('.pl-in', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.9, stagger: 0.08 }, 0.6 + D)
      .fromTo('.pl-cam', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, stagger: 0.12, ease: 'back.out(3)' }, 1.1 + D)
      .fromTo('.pl-cone', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.7, stagger: 0.12 }, 1.2 + D)
      .addLabel('f2', 0.6 + 2 * D).call(() => setPhase(2), undefined, 0.6 + 2 * D)
      .fromTo('.pl-wire', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.8, stagger: 0.15, ease: 'none' }, 0.6 + 2 * D)
      .fromTo('.pl-nvr', { autoAlpha: 0, scale: 0.5, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, 1.6 + 2 * D)
      .addLabel('f3', 0.6 + 3 * D).call(() => setPhase(3), undefined, 0.6 + 3 * D)
      .to('.pl-cone', { fillOpacity: 0.16, duration: 0.6, stagger: 0.08 }, 0.6 + 3 * D)
      .fromTo('.pl-ok', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 1.2 + 3 * D);
  }, [reduced]);
  const go = (i: number) => { const t = tlRef.current; if (t) t.play('f' + i); else setPhase(i); };
  return (
    <section id="postopek" className="sec proc" ref={ref}>
      <div className="sec-copy">
        <p className="kick mono">Postopek</p>
        <h2>Štiri faze do delujočega sistema.</h2>
        <ol className="proc-list">
          {PHASES.map(([n, d], i) => (
            <li key={n} className={phase === i ? 'on' : phase > i ? 'done' : ''}>
              <button type="button" onClick={() => go(i)} aria-current={phase === i ? 'step' : undefined}>
                <span className="mono">Faza {'0' + (i + 1)}</span><b>{n}</b><span className="proc-d">{d}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="proc-plan">
        <svg viewBox="0 0 400 300" role="img" aria-label="Tloris objekta s postavitvijo kamer, ki se izrisuje po fazah">
          {PCAMS.map(([x, y, d], i) => <path key={'c' + i} className="pl-cone" d={sector(x, y, d, 86, i === 4 ? 46 : 58)} fill="var(--fg)" fillOpacity={reduced ? 0.16 : 0} stroke="currentColor" strokeWidth="1" />)}
          <path className="pl-out" d="M90 70 H310 V230 H90 Z" fill="var(--bg)" stroke="currentColor" strokeWidth="3" />
          {['M170 70 V140', 'M170 180 V230', 'M90 150 H170', 'M250 70 V120 H310', 'M250 160 V230'].map((d) => <path key={d} className="pl-in" d={d} fill="none" stroke="currentColor" strokeWidth="1.5" />)}
          {PCAMS.map(([x, y], i) => <path key={'w' + i} className="pl-wire" d={`M${x} ${y} L${x} 150 L210 150`} fill="none" stroke="var(--red)" strokeWidth="1.2" />)}
          <g className="pl-nvr"><rect x="192" y="140" width="36" height="20" fill="var(--red)" /><text x="210" y="154" textAnchor="middle" style={{ fill: '#fff' }}>NVR</text></g>
          {PCAMS.map(([x, y], i) => <g key={'m' + i} className="pl-cam"><circle cx={x} cy={y} r="7" fill="var(--bg)" stroke="currentColor" strokeWidth="2" /><circle cx={x} cy={y} r="2.5" fill="var(--red)" /></g>)}
          <text className="pl-dim" x="200" y="56" textAnchor="middle">TLORIS · PRITLIČJE</text>
          <text className="pl-dim" x="200" y="262" textAnchor="middle">VHOD</text>
          <text className="pl-ok" x="200" y="290" textAnchor="middle">SISTEM PREDAN · 5 KAMER AKTIVNIH</text>
        </svg>
      </div>
    </section>
  );
}

/* ───────── PRIZOR 8 — konfigurator ───────── */
const TYPES = ['Hiša', 'Lokal', 'Hala'];
const SIZES = [['do 120 m²', '120–250 m²', 'nad 250 m²'], ['do 80 m²', '80–200 m²', 'nad 200 m²'], ['do 500 m²', '500–2000 m²', 'nad 2000 m²']];
const COUNT = [[3, 4, 6], [3, 5, 7], [4, 8, 12]];
const DIMS = [[[120, 86], [150, 100], [186, 116]], [[130, 80], [170, 94], [210, 110]], [[180, 100], [240, 120], [300, 140]]];
const kam = (n: number) => (n === 3 || n === 4 ? 'kamere' : 'kamer');
function layout(w: number, h: number, n: number) {
  const x0 = 200 - w / 2, y0 = 130 - h / 2, P = 2 * (w + h), out: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    let s = (i / n) * P;
    const corner = (cx: number, cy: number, d: number) => out.push([cx, cy, d]);
    if (s < 1) corner(x0, y0, 225);
    else if (s < w) out.push([x0 + s, y0, 270]);
    else if ((s -= w) < 1) corner(x0 + w, y0, 315);
    else if (s < h) out.push([x0 + w, y0 + s, 0]);
    else if ((s -= h) < 1) corner(x0 + w, y0 + h, 45);
    else if (s < w) out.push([x0 + w - s, y0 + h, 90]);
    else if ((s -= w) < 1) corner(x0, y0 + h, 135);
    else out.push([x0, y0 + h - s, 180]);
  }
  return { x0, y0, cams: out };
}
export function ConfigSection({ reduced }: P) {
  const ref = useRef<HTMLElement>(null);
  const [type, setType] = useState(0);
  const [size, setSize] = useState(1);
  const numEl = useRef<HTMLSpanElement>(null);
  const shown = useRef({ v: 0 });
  const { entered } = useScene(ref, 'KONFIGURATOR', reduced ? null : (tl) => {
    intro(tl).from('.cfg-opts > *', { autoAlpha: 0, y: 20, duration: 0.4, stagger: 0.08 }, 0.2).from('.cfg-out', { autoAlpha: 0, scale: 0.94, duration: 0.6 }, 0.2);
  }, [reduced]);
  const n = COUNT[type][size];
  const [w, h] = DIMS[type][size];
  const { x0, y0, cams } = layout(w, h, n);
  useLayoutEffect(() => {
    if (!ref.current || !numEl.current) return;
    if (reduced) { numEl.current.textContent = String(n); return; }
    if (!entered) return;
    const q = (s: string) => ref.current!.querySelectorAll(s);
    gsap.to(shown.current, { v: n, duration: 0.7, ease: 'power2.out', onUpdate: () => { if (numEl.current) numEl.current.textContent = String(Math.round(shown.current.v)); } });
    gsap.fromTo(q('.cf-b'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.7, ease: 'power2.inOut' });
    gsap.fromTo(q('.cf-cone'), { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, stagger: 0.06, delay: 0.35, ease: 'power2.out' });
    gsap.fromTo(q('.cf-cam'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, stagger: 0.06, delay: 0.25, ease: 'back.out(3)' });
  }, [type, size, entered, reduced, n]);
  const request = () => {
    const f = document.querySelector<HTMLFormElement>('.cform');
    if (f) {
      (f.elements.namedItem('objekt') as HTMLSelectElement).value = TYPES[type];
      (f.elements.namedItem('sporocilo') as HTMLTextAreaElement).value = `Konfigurator: ${TYPES[type].toLowerCase()}, ${SIZES[type][size]}, okvirno ${n} ${kam(n)}. Prosim za brezplačen ogled objekta.`;
    }
    document.getElementById('kontakt')?.scrollIntoView();
  };
  return (
    <section id="konfigurator" className="sec cfg" ref={ref}>
      <div className="sec-copy">
        <p className="kick mono">Konfigurator</p>
        <h2>Koliko kamer potrebuje vaš objekt?</h2>
        <p className="lead">Izberite vrsto in velikost. Dobili boste okvirno postavitev, točno določimo na ogledu.</p>
        <div className="cfg-opts">
          <p className="mono">Vrsta objekta</p>
          <div className="opt" role="group" aria-label="Vrsta objekta">
            {TYPES.map((t, i) => <button key={t} type="button" aria-pressed={type === i} onClick={() => setType(i)}>{t}</button>)}
          </div>
          <p className="mono">Velikost</p>
          <div className="opt" role="group" aria-label="Velikost objekta">
            {SIZES[type].map((t, i) => <button key={t} type="button" aria-pressed={size === i} onClick={() => setSize(i)}>{t}</button>)}
          </div>
        </div>
      </div>
      <div className="cfg-out">
        <svg viewBox="0 0 400 260" role="img" aria-label={`Okvirna postavitev: ${n} ${kam(n)}`}>
          <g key={type + '-' + size}>
            {cams.map(([x, y, d], i) => <path key={'k' + i} className="cf-cone" d={sector(x, y, d, 92, 52)} fill="var(--fg)" fillOpacity="0.1" stroke="currentColor" strokeWidth="1" style={{ transformOrigin: `${x}px ${y}px` }} />)}
            <rect className="cf-b" x={x0} y={y0} width={w} height={h} fill="var(--bg)" stroke="currentColor" strokeWidth="3" />
            <text x="200" y="134" textAnchor="middle">{TYPES[type].toUpperCase()} · {SIZES[type][size].toUpperCase()}</text>
            {cams.map(([x, y], i) => <g key={'m' + i} className="cf-cam"><circle cx={x} cy={y} r="7" fill="var(--bg)" stroke="currentColor" strokeWidth="2" /><circle cx={x} cy={y} r="2.5" fill="var(--red)" /></g>)}
          </g>
        </svg>
        <div className="cfg-res">
          <div className="cfg-num"><span ref={numEl}>{n}</span><small className="mono">{kam(n)}<br />okvirno</small></div>
          <p>Priporočilo vključuje snemalnik in ogled na telefonu. Število se lahko spremeni glede na razpored prostorov in vaše želje.</p>
          <button type="button" className="btn glitch" data-magnetic onClick={request}>Pošlji povpraševanje</button>
        </div>
      </div>
    </section>
  );
}

/* ───────── PRIZOR 9 — reference ───────── */
export function RefSection({ reduced }: P) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, 'REFERENCE', reduced ? null : (tl) => {
    intro(tl).from('.mon', { autoAlpha: 0, scaleY: 0.02, duration: 0.35, stagger: { each: 0.09, from: 'random' }, ease: 'power3.out' }, 0.2);
  }, [reduced]);
  return (
    <section id="reference" className="sec refs" ref={ref}>
      <div className="sec-copy">
        <p className="kick mono">Izvedeni projekti</p>
        <h2>Reference</h2>
        <p className="lead">Prva izvedena objekta. Fotografije in opis dodamo po dogovoru z lastniki.</p>
      </div>
      <ul className="mons">
        {['Stanovanjska hiša 01', 'Stanovanjska hiša 02'].map((n, i) => (
          <li key={n} className="mon">
            <span className="mono">CAM {'0' + (i + 1)}</span>
            <b className="mon-t">{n}</b>
            <span className="mono mon-s">Fotografija in opis sledita</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
