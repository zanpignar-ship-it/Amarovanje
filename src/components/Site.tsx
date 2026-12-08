'use client';
import type React from 'react';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, decode } from '@/lib/gsap';
import { sim, CAMS } from '@/lib/sim';
import { SERVICES } from '@/lib/services';
import { AppSection, ServicesSection, ProcessSection, ConfigSection, RefSection } from './Sections';
import markImg from '@/app/logo-mark.png';
import wordImg from '@/app/logo-word.png';

const HeroCanvas = lazy(() => import('./HeroCanvas'));
const TerrainCanvas = lazy(() => import('./TerrainCanvas'));

const src = (m: any): string => (typeof m === 'string' ? m : m.src);
const SHIELD = 'M60 8 L108 26 C108 72 96 106 60 132 C24 106 12 72 12 26 Z';
type View = 'night' | 'day' | 'thermal';
const VIEWS: [View, string, string][] = [['day', 'DAN', 'Dnevni pogled'], ['night', 'NOČ', 'Nočni pogled'], ['thermal', 'TERMO', 'Termalni pogled']];

const LOG: [number, string, string][] = [
  [11.0, '02:14:07', 'CAM 04 · zaznano gibanje'],
  [11.7, '02:14:08', 'Prepoznava: oseba'],
  [14.7, '02:14:19', 'Predaja CAM 04 → CAM 03'],
  [16.5, '02:14:25', 'Predaja CAM 03 → CAM 02'],
  [18.65, '02:14:33', 'CAM 01 · oseba pri vhodu'],
  [19.0, '02:14:34', 'Alarm sprožen · reflektor vklopljen'],
  [19.5, '02:14:35', 'Obvestilo poslano na telefon'],
];

let seenMem = false;
function seen() {
  try { return sessionStorage.getItem('ams-boot') === '1' || seenMem; } catch { return seenMem; }
}
function markSeen() {
  seenMem = true;
  try { sessionStorage.setItem('ams-boot', '1'); } catch {}
}

function Boot({ onDone }: { onDone: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const n = { v: 0 };
    const ctx = gsap.context(() => {
      const pct = el.current!.querySelector('.boot-pct')!;
      gsap.timeline({ onComplete: () => { markSeen(); onDone(); } })
        .fromTo('.boot-shield', { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 0.3, ease: 'power2.out' })
        .to('.boot-shield', { morphSVG: SHIELD, duration: 0.4, ease: 'power3.inOut' })
        .fromTo('.boot-in', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.3, stagger: 0.05 }, '-=0.15')
        .to(n, { v: 100, duration: 1.0, ease: 'power1.inOut', onUpdate: () => { pct.textContent = String(Math.round(n.v)).padStart(3, '0'); } }, 0)
        .fromTo('.boot-logo', { autoAlpha: 0, scale: 1.15 }, { autoAlpha: 1, scale: 1, duration: 0.25 }, 0.85)
        .to('.boot-svg', { autoAlpha: 0, duration: 0.2 }, 0.85)
        .to(el.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.35, ease: 'power3.in' }, 1.1);
      decode(el.current!.querySelector('.boot-txt'), { dur: 0.6 });
    }, el);
    return () => ctx.revert();
  }, [onDone]);
  return (
    <div className="boot" ref={el} role="status" aria-live="polite">
      <div className="boot-mark">
        <svg className="boot-svg" viewBox="0 0 120 140" aria-hidden>
          <path className="boot-shield" d="M12 70 L36 70 L60 70 L84 70 L108 70" fill="none" stroke="var(--fg)" strokeWidth="3" />
          <path className="boot-in" d="M34 52 L84 44 L88 62 L40 72 Z" fill="none" stroke="var(--red)" strokeWidth="2.5" />
          <circle className="boot-in" cx="76" cy="54" r="7" fill="none" stroke="var(--fg)" strokeWidth="2.5" />
          <path className="boot-in" d="M44 72 L38 92 L30 92" fill="none" stroke="var(--fg)" strokeWidth="2.5" />
        </svg>
        <img className="boot-logo" src={src(markImg)} alt="" />
      </div>
      <p className="mono"><span className="boot-txt">Vzpostavljam povezavo…</span> <span className="boot-pct">000</span>&nbsp;%</p>
    </div>
  );
}

export default function Site() {
  const root = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [lite, setLite] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [view, setView] = useState<View>('night');
  const [boot, setBoot] = useState<'check' | 'run' | 'done'>('check');
  const [heroRun, setHeroRun] = useState(true);
  const [terrRun, setTerrRun] = useState(false);
  const [terr3d, setTerr3d] = useState(false);
  const [terrEl, setTerrEl] = useState<HTMLElement | null>(null);
  const [telem, setTelem] = useState<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [terrLive, setTerrLive] = useState(false);
  const terrIn = useRef(false);
  // 3D teren se izrisuje samo med predvajanjem; potem miruje in ne obremenjuje računalnika
  useEffect(() => {
    if (playing) { setTerrLive(true); return; }
    const id = setTimeout(() => setTerrLive(false), 700);
    return () => clearTimeout(id);
  }, [playing]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const toggle = () => { const t = tlRef.current; if (!t) return; if (t.progress() === 1) { t.restart(); setPlaying(true); } else if (t.paused()) { t.play(); setPlaying(true); } else { t.pause(); setPlaying(false); } };
  const [sent, setSent] = useState(false);
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) || '').trim();
    const body = `Ime: ${g('ime')}\nTelefon: ${g('telefon')}\nE-pošta: ${g('email')}\nObjekt: ${g('objekt')}\n\n${g('sporocilo')}`;
    window.location.href = `mailto:am1varovanje@gmail.com?subject=${encodeURIComponent('Povpraševanje – ogled objekta')}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  const replay = () => { tlRef.current?.restart(); setPlaying(true); };

  useLayoutEffect(() => {
    const red = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(red);
    setLite(window.matchMedia('(max-width: 820px), (pointer: coarse)').matches);
    if (red) Object.assign(sim, { c0: 1, c1: 1, c2: 1, c3: 1, c4: 1, c5: 1 });
    setBoot(red || seen() ? 'done' : 'run');
    setMounted(true);
    const id = window.setTimeout(() => setTerr3d(true), 900);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => { document.documentElement.dataset.view = view; }, [view]);

  // živa ura
  useEffect(() => {
    const els = root.current!.querySelectorAll<HTMLElement>('[data-clock]');
    const tick = () => {
      const d = new Date();
      const date = d.toLocaleDateString('sl-SI', { timeZone: 'Europe/Ljubljana', day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\s/g, '');
      const time = d.toLocaleTimeString('sl-SI', { timeZone: 'Europe/Ljubljana', hour12: false });
      els.forEach((e) => { e.textContent = e.dataset.clock === 'date' ? date : time; });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // kazalec kot tarča + magnetni gumbi (samo miška)
  useEffect(() => {
    if (reduced || !window.matchMedia('(pointer: fine)').matches) return;
    const ret = root.current!.querySelector<HTMLElement>('.reticle')!;
    const x = gsap.quickTo(ret, 'x', { duration: 0.18, ease: 'power3' });
    const y = gsap.quickTo(ret, 'y', { duration: 0.18, ease: 'power3' });
    let mag: HTMLElement | null = null;
    let pend: PointerEvent | null = null;
    const mv = (e: PointerEvent) => { if (!pend) requestAnimationFrame(() => { const ev = pend!; pend = null; handle(ev); }); pend = e; };
    const handle = (e: PointerEvent) => {
      ret.style.opacity = '1';
      const t = (e.target as HTMLElement).closest?.('a,button,[data-lock]') as HTMLElement | null;
      ret.classList.toggle('lock', !!t);
      if (t) { const r = t.getBoundingClientRect(); x(r.left + r.width / 2); y(r.top + r.height / 2); ret.style.setProperty('--w', r.width + 14 + 'px'); ret.style.setProperty('--h', r.height + 14 + 'px'); }
      else { x(e.clientX); y(e.clientY); }
      const m = (e.target as HTMLElement).closest?.('[data-magnetic]') as HTMLElement | null;
      if (mag && mag !== m) gsap.to(mag, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1,0.4)' });
      mag = m;
      if (m) { const r = m.getBoundingClientRect(); gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.3 }); }
    };
    window.addEventListener('pointermove', mv, { passive: true });
    return () => window.removeEventListener('pointermove', mv);
  }, [reduced]);

  // uvodna sekvenca po zagonu
  useLayoutEffect(() => {
    if (boot !== 'done' || reduced || !mounted) return;
    const ctx = gsap.context(() => {
      gsap.timeline()
        .fromTo('.frame path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.8, ease: 'power2.inOut' }, 0)
        .from('.hud > *', { y: -20, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out' }, 0.05)
        .from('.hero-sub, .hero-cta, .hero-kick', { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' }, 0.5)
        .from('.hero-canvas', { autoAlpha: 0, duration: 1, ease: 'power2.out' }, 0.1)
        .from('.radar', { autoAlpha: 0, scale: 0.6, duration: 1 }, 0.2)
        .from('.hero-telem', { autoAlpha: 0, duration: 0.5 }, 0.9);
      decode(root.current!.querySelector('.hero h1'), { dur: 1.2, delay: 0.15 });
    }, root);
    return () => ctx.revert();
  }, [boot, reduced, mounted]);

  // časovnice, ki se predvajajo same, ko prizor pride v pogled
  useLayoutEffect(() => {
    if (!mounted || reduced) return;
    const $ = (s: string) => root.current!.querySelector<HTMLElement>(s)!;
    const sceneEl = $('[data-scene]');
    const ctx = gsap.context(() => {
      ScrollTrigger.config({ ignoreMobileResize: true });

      // PRIZOR 2 — hero: ob prvem pomiku navzdol kamera sama zapelje skozi objektiv v naslednji prizor
      const terr = $('#pokritost');
      const html = document.documentElement;
      const zoomTl = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.inOut' },
        onComplete: () => {
          html.style.overflow = '';
          window.scrollTo(0, terr.getBoundingClientRect().top + window.scrollY);
          ScrollTrigger.update();
        },
      })
        .to('.hero-copy', { yPercent: -25, autoAlpha: 0, duration: 0.5 }, 0)
        .to('.hero-grid', { scale: 1.5, opacity: 0.15, duration: 1.4 }, 0)
        .to('.radar', { scale: 1.8, autoAlpha: 0, duration: 0.7 }, 0)
        .to('.hero-telem', { yPercent: -80, autoAlpha: 0, duration: 0.4 }, 0)
        .to(sim, { zoom: 1, duration: 1.3, ease: 'power2.in' }, 0.05)
        .fromTo('.iris', { scale: 0 }, { scale: 1, duration: 0.4, ease: 'power2.in' }, 1.0);
      ScrollTrigger.create({
        trigger: '#pregled', start: 'top top-=30', end: 'bottom top',
        onEnter: () => { if (zoomTl.progress() === 0 && window.scrollY < window.innerHeight * 0.6) { html.style.overflow = 'hidden'; zoomTl.play(); } },
        onLeaveBack: () => { html.style.overflow = ''; zoomTl.pause(0); },
      });
      ScrollTrigger.create({ trigger: '#pregled', start: 'top bottom', end: 'bottom top', onToggle: (st) => setHeroRun(st.isActive) });

      // PRIZORA 3 + 4 — pokritost in simulacija na istem terenu
      const clock = { m: 17 * 60 + 42 };
      const clockEl = $('[data-simclock]');
      const bar = $('.ctrl i');
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.out' },
        onUpdate: () => {
          terr.classList.toggle('is-night', sim.night > 0.5);
          bar.style.transform = `scaleX(${tl.progress()})`;
          if (terrIn.current) sceneEl.textContent = sim.night > 0.02 ? 'CAM 03 · SIMULACIJA' : 'CAM 02 · POKRITOST';
        },
        onComplete: () => setPlaying(false),
      });
      tl.timeScale(0.8);
      tlRef.current = tl;
      ScrollTrigger.create({
        trigger: terr, start: 'top 45%', end: 'bottom top',
        onEnter: () => { if (tl.progress() === 0) { tl.play(); setPlaying(true); } },
        onLeaveBack: () => { zoomTl.pause(0); sceneEl.textContent = 'CAM 01 · PREGLED'; },
      });
      ScrollTrigger.create({ trigger: terr, start: 'top bottom', end: 'bottom top', onToggle: (st) => setTerrRun(st.isActive) });
      ScrollTrigger.create({ trigger: terr, start: 'top 50%', end: 'bottom 50%', onToggle: (st) => { terrIn.current = st.isActive; } });
      tl.fromTo('.cover', { '--r': '0%' }, { '--r': '105%', duration: 0.8, ease: 'power1.inOut' }, 0)
        .fromTo(sim, { tz: 1.35 }, { tz: 1, duration: 1.1 }, 0)
        .to('.terr-grid', { x: 160, y: 96, duration: 22, ease: 'none' }, 0)
        .fromTo('.panel-a', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.35)
        .call(() => { decode($('.panel-a h2'), { dur: 0.9 }); }, undefined, 0.4)
        .fromTo('.meter', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.5)
        .fromTo('.topo', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 0.6);
      for (let i = 0; i < 6; i++) {
        tl.to(sim, { ['c' + i]: 1, duration: 0.9, ease: 'none' }, 1 + i)
          .fromTo(`.topo-l${i}`, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5 }, 1.2 + i)
          .fromTo(`.topo-n${i}`, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, ease: 'back.out(3)' }, 1.1 + i);
      }
      tl.fromTo('.full', { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.3 }, 7)
        .to('.full', { autoAlpha: 0, duration: 0.3 }, 7.7)
        // prehod: zamah čez zaslon, dan -> noč
        .fromTo('.wipe', { xPercent: -110, autoAlpha: 1 }, { xPercent: 110, autoAlpha: 1, duration: 1.1, ease: 'none' }, 7.8)
        .to('.panel-a', { autoAlpha: 0, y: -20, duration: 0.3 }, 7.9)
        .to('.topo', { autoAlpha: 0, duration: 0.3 }, 7.9)
        .to('.meter', { autoAlpha: lite ? 0 : 1, duration: 0.3 }, 8)
        .fromTo('.badge-sim', { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 8.2)
        .fromTo('.panel-b', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 8.3)
        .call(() => { decode($('.panel-b h2'), { dur: 0.9 }); }, undefined, 8.35)
        .to(sim, { night: 1, duration: 1.8, ease: 'none' }, 8.2)
        .to('.terr-night', { opacity: 1, duration: 1.8, ease: 'none' }, 8.2)
        .to(clock, {
          m: 26 * 60 + 14, duration: 1.8, ease: 'power1.inOut',
          onUpdate: () => { const m = Math.round(clock.m) % 1440; clockEl.textContent = String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
        }, 8.2)
        .fromTo('.log', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 9.8)
        .set(sim, { walk: 0 }, 10.45)
        .to(sim, { walk: 1, duration: 8.5, ease: 'none' }, 10.5);
      LOG.forEach(([at], i) => {
        tl.fromTo(`.log li:nth-child(${i + 1})`, { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 0.25 }, at);
      });
      tl.fromTo('.phone', { xPercent: 130, rotate: 6, autoAlpha: 0 }, { xPercent: 0, rotate: 0, autoAlpha: 1, duration: 0.9 }, 18.2)
        .to(sim, { alarm: 1, duration: 0.25 }, 19)
        .fromTo('.flash', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, repeat: 3, yoyo: true, ease: 'none' }, 19)
        .fromTo('.notif', { y: -30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'back.out(2)' }, 19.5)
        .to('.panel-b', { autoAlpha: 0, y: -20, duration: 0.3 }, 20.3)
        .fromTo('.final', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 20.5)
        .to({}, { duration: 1.2 }, 21);

      // PRIZOR 10 — kontakt: predvaja se sam ob prihodu
      const ct = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } })
        .from('.contact .kick, .contact-lead', { autoAlpha: 0, y: 24, duration: 0.5, stagger: 0.15 }, 0)
        .call(() => { decode($('.contact h2'), { dur: 0.9 }); }, undefined, 0.05)
        .from('.channels li', { autoAlpha: 0, x: -40, duration: 0.5, stagger: 0.14 }, 0.3)
        .fromTo('.cform-frame path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.1, ease: 'power2.inOut' }, 0.2)
        .from('.cform > *:not(svg)', { autoAlpha: 0, y: 20, duration: 0.4, stagger: 0.07 }, 0.5)
        .from('.signal i', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.3, stagger: 0.08, ease: 'back.out(3)' }, 0.9)
        .from('.signal span', { autoAlpha: 0, duration: 0.3 }, 1.3);
      ScrollTrigger.create({
        trigger: '#kontakt', start: 'top 60%', end: 'bottom top',
        onEnter: () => ct.play(),
        onToggle: (st) => { if (st.isActive) sceneEl.textContent = 'KONTAKT'; },
      });

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    }, root);
    return () => ctx.revert();
  }, [mounted, reduced, lite]);

  return (
    <div ref={root} className={'site' + (reduced ? ' reduced' : '')}>
      <a className="skip" href="#vsebina">Preskoči na vsebino</a>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <filter id="thermal" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0.33 0.5 0.17 0 0  0.33 0.5 0.17 0 0  0.33 0.5 0.17 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.05 0.45 0.9 1 1" />
            <feFuncG type="table" tableValues="0 0.02 0.25 0.75 1" />
            <feFuncB type="table" tableValues="0.2 0.55 0.15 0 0.75" />
          </feComponentTransfer>
        </filter>
      </svg>

      {boot === 'run' && <Boot onDone={() => setBoot('done')} />}

      <header className="hud">
        <a className="brand" href="#pregled" aria-label="AM SECURE – na vrh">
          <img className="brand-mark" src={src(markImg)} alt="" width="54" height="42" />
          <img className="brand-word" src={src(wordImg)} alt="AM SECURE – videonadzor, alarmni sistemi" width="150" height="22" />
        </a>
        <div className="hud-status mono" aria-hidden>
          <span className="rec"><i />REC</span>
          <span className="hud-date" data-clock="date" />
          <span data-clock="time" />
          <span className="hud-scene" data-scene>CAM 01 · PREGLED</span>
        </div>
        <div className="views" role="group" aria-label="Način pogleda">
          {VIEWS.map(([v, label, title]) => (
            <button key={v} type="button" className="mono" aria-pressed={view === v} title={title} onClick={() => setView(v)}>{label}</button>
          ))}
        </div>
        <a className="btn btn-sm glitch" href="#kontakt" data-magnetic>Ogled objekta</a>
      </header>

      <div className="frame" aria-hidden>
        {['tl', 'tr', 'bl', 'br'].map((c) => (
          <svg key={c} className={c} viewBox="0 0 40 40"><path d="M2 38 V2 H38" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        ))}
      </div>
      <div className="scan" aria-hidden />
      <div className="reticle" aria-hidden><i /><i /><i /><i /></div>

      <main id="vsebina">
        {/* PRIZOR 2 */}
        <section id="pregled" className="scene hero">
          <div className="hero-grid" aria-hidden />
          <div className="radar" aria-hidden />
          <div className="hero-canvas">
            {mounted && <Suspense fallback={null}><HeroCanvas lite={lite} run={heroRun} still={reduced} telem={telem} /></Suspense>}
          </div>
          <div className="hero-copy">
            <p className="hero-kick mono">Videonadzor · Alarmni sistemi</p>
            <h1>Vse vidite. Tudi ko vas ni tam.</h1>
            <p className="hero-sub">Videonadzor in alarmni sistemi za hiše in podjetja. Svetujemo, načrtujemo in montiramo – od prvega ogleda do predaje sistema.</p>
            <div className="hero-cta">
              <a className="btn glitch" href="#kontakt" data-magnetic>Brezplačen ogled objekta</a>
              <a className="link mono" href="#pokritost">Kako pokrijemo objekt ↓</a>
            </div>
          </div>
          <div className="hero-telem mono" aria-hidden>
            <span>CAM 01 · V ŽIVO</span>
            <span ref={setTelem}>PAN +00.0°  TILT +00.0°</span>
            <span>Objektiv sledi vašemu kazalcu</span>
          </div>
          <div className="iris" aria-hidden />
        </section>

        {/* PRIZORA 3 + 4 */}
        <section id="pokritost" className="scene terr" ref={setTerrEl}>
          <div className="terr-night" aria-hidden />
          <div className="terr-grid" aria-hidden />
          <div className="terr-canvas">
            {mounted && terr3d && <Suspense fallback={null}><TerrainCanvas lite={lite} run={terrRun && terrLive} still={reduced} hud={terrEl} /></Suspense>}
            <div className="terr-hud mono" aria-hidden>
              {CAMS.map((c) => <span key={c.id} data-h="label" className="camlabel">{c.id}</span>)}
              <div data-h="box" className="trackbox"><b>OSEBA <span data-h="conf">97</span> %</b><i /><i /><i /><i /></div>
            </div>
          </div>

          <div className="panel panel-a">
            <p className="kick mono">Pokritost objekta</p>
            <h2>Vsak kot ima svojo kamero.</h2>
            <p>Pred montažo izrišemo vidna polja in poiščemo slepe pege. Kamere postavimo tako, da se polja prekrivajo.</p>
          </div>
          <div className="panel panel-b">
            <p className="kick mono">Kaj se zgodi ponoči</p>
            <h2>Sistem opazi, sledi in vas obvesti.</h2>
            <p>Prikaz delovanja: zaznava osebe, sledenje od kamere do kamere in obvestilo na vaš telefon.</p>
          </div>

          <div className="meter mono">
            <div className="meter-num"><span data-h="pct">0</span><small>%</small></div>
            <div className="meter-side">
              <span>Pokritost parcele</span>
              <div className="meter-bar"><i data-h="bar" /></div>
              <span className="blind">Slepe pege <b data-h="blind">100</b> %</span>
            </div>
            <ul className="chips" aria-label="Kamere">
              {CAMS.map((c) => <li key={c.id} data-h="chip"><b>{c.id.slice(4)}</b><span>{c.name}</span></li>)}
            </ul>
          </div>

          <svg className="topo" viewBox="0 0 220 150" aria-hidden>
            {[[30, 20], [110, 12], [190, 20], [190, 130], [110, 138], [30, 130]].map(([x, y], i) => (
              <g key={i}>
                <path className={`topo-l${i}`} d={`M${x} ${y} L${x} 75 L110 75`} fill="none" stroke="currentColor" strokeWidth="1.5" />
                <g className={`topo-n${i}`}><rect x={x - 14} y={y - 8} width="28" height="16" fill="var(--bg)" stroke="currentColor" /><text x={x} y={y + 4} textAnchor="middle">{'0' + (i + 1)}</text></g>
              </g>
            ))}
            <rect x="80" y="63" width="60" height="24" fill="var(--red)" /><text x="110" y="78" textAnchor="middle" style={{ fill: '#fff' }}>SNEMALNIK</text>
          </svg>

          <div className="full mono" aria-hidden>Pokritost 100 % · brez slepih peg</div>
          <div className="wipe" aria-hidden />
          <div className="badge-sim mono"><i />SIMULACIJA · prikaz delovanja sistema · <span data-simclock>17:42</span></div>

          <ol className="log mono" aria-label="Potek simulacije">
            <li className="log-head">Aktivna kamera: <b data-h="act">pripravljenost</b></li>
            {LOG.map(([, t, s]) => <li key={t}><time>{t}</time>{s}</li>)}
          </ol>

          <div className="phone" aria-hidden>
            <div className="phone-ui mono"><span>Obvestila</span><span data-clock="time" /></div>
            <div className="phone-feed mono"><i />CAM 01 · Vhod</div>
            <div className="notif">
              <i className="notif-ic" />
              <div><b>Zaznana oseba pri vhodu</b><span className="mono">CAM 01 · 02:14 · posnetek shranjen</span></div>
            </div>
          </div>

          <div className="final">
            <h3>Zaznava. Sledenje. Obvestilo.</h3>
            <p>Posnetek dogodka ostane shranjen, vi pa odločite, kaj sledi.</p>
            <a className="btn glitch" href="#kontakt" data-magnetic>Brezplačen ogled objekta</a>
          </div>
          <div className="ctrl mono">
            <button type="button" onClick={toggle}>{playing ? 'Premor' : 'Predvajaj'}</button>
            <button type="button" onClick={replay}>Znova</button>
            <i aria-hidden />
          </div>
          <div className="flash" aria-hidden />
          <div className="cover" aria-hidden />
        </section>

        <AppSection lite={lite} reduced={reduced} ready={mounted} />
        <ServicesSection lite={lite} reduced={reduced} ready={mounted} />
        <ProcessSection lite={lite} reduced={reduced} ready={mounted} />
        <ConfigSection lite={lite} reduced={reduced} ready={mounted} />
        <RefSection lite={lite} reduced={reduced} ready={mounted} />

        {/* PRIZOR 10 — kontakt */}
        <section id="kontakt" className="contact">
          <div className="hero-grid" aria-hidden />
          <div className="contact-info">
            <p className="kick mono">Kontakt</p>
            <h2>Odprite kanal.</h2>
            <p className="contact-lead">Pišite nam. Dogovorimo se za brezplačen ogled objekta in pripravimo predlog postavitve kamer.</p>
            <ul className="channels">
              <li>
                <span className="mono">E-pošta</span>
                <a className="chan chan-mail glitch" href="mailto:am1varovanje@gmail.com">am1varovanje@gmail.com</a>
              </li>
            </ul>
            <div className="signal mono" aria-hidden><i /><i /><i /><i /><i /><span>Zveza vzpostavljena</span></div>
          </div>

          <form className="cform" onSubmit={send} noValidate={false}>
            <svg className="cform-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <path d="M0 12 V0 H100 V88 M100 88 L88 100 H0 V12" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </svg>
            <p className="mono cform-head"><i />Povpraševanje</p>
            <label>Ime in priimek<input name="ime" type="text" autoComplete="name" required /></label>
            <div className="cform-row">
              <label>Telefon<input name="telefon" type="tel" autoComplete="tel" required /></label>
              <label>E-pošta<input name="email" type="email" autoComplete="email" /></label>
            </div>
            <label>Objekt
              <select name="objekt" defaultValue="Hiša">
                <option>Hiša</option><option>Podjetje</option><option>Lokal</option><option>Hala</option><option>Drugo</option>
              </select>
            </label>
            <label>Sporočilo<textarea name="sporocilo" rows={4} placeholder="Kraj objekta, kaj želite nadzorovati …" /></label>
            <button className="btn glitch" type="submit" data-magnetic>Pripravi e-sporočilo</button>
            <p className="cform-note" role="status">{sent ? 'Odprl se je vaš e-poštni program s pripravljenim sporočilom – pošljite ga tam. Če se ni odprl, pišite na am1varovanje@gmail.com.' : 'Gumb odpre vaš e-poštni program s pripravljenim sporočilom. Podatke uporabimo samo za odgovor na povpraševanje.'}</p>
          </form>

          <footer className="foot mono">
            <span>AM SECURE · videonadzor · alarmni sistemi</span>
            {!process.env.NEXT_PUBLIC_PREVIEW && (
              <nav className="foot-nav" aria-label="Storitve">
                {SERVICES.map((x) => <a key={x.slug} href={`/storitve/${x.slug}`}>{x.name}</a>)}
              </nav>
            )}
            <span>Izdelava: zgradimostran.si</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
