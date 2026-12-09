'use client';
import { useEffect, useRef } from 'react';
import imgL from '@/app/hisa-1600.webp';
import imgS from '@/app/hisa-960.webp';
import { IMG_W, IMG_H, PHOTO_CAMS, PLOT, HOUSE, photoCoverage, conePath } from '@/lib/photoCams';

const src = (m: unknown): string => (typeof m === 'string' ? m : (m as { src: string }).src);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

type Props = { on: boolean[]; hover: number; reduced: boolean; onCoverage: (p: number) => void };

/** Fotografija hiše z vidnimi polji kamer; izklopljena kamera pusti rdeče slepe pege. */
export default function CoveragePhoto({ on, hover, reduced, onCoverage }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const st = useRef({
    k: PHOTO_CAMS.map(() => 0),
    delay: PHOTO_CAMS.map((_, i) => (reduced ? 0 : 0.5 + i * 0.28)),
    on, hover, reduced, raf: 0, last: 0, pct: -1, fit: { s: 1, ox: 0, oy: 0 }, pattern: null as CanvasPattern | null,
  });
  st.current.on = on;
  st.current.hover = hover;
  st.current.reduced = reduced;

  useEffect(() => {
    const S = st.current;
    const canvas = cv.current!, ctx = canvas.getContext('2d')!;

    const pat = document.createElement('canvas');
    pat.width = pat.height = 12;
    const p = pat.getContext('2d')!;
    p.fillStyle = 'rgba(217,11,11,0.30)';
    p.fillRect(0, 0, 12, 12);
    p.strokeStyle = 'rgba(217,11,11,0.75)';
    p.lineWidth = 2;
    p.beginPath(); p.moveTo(-3, 15); p.lineTo(15, -3); p.moveTo(-3, 3); p.lineTo(3, -3); p.moveTo(9, 15); p.lineTo(15, 9); p.stroke();
    S.pattern = ctx.createPattern(pat, 'repeat');

    const poly = (P: [number, number][]) => { ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); };

    const draw = () => {
      const { s, ox, oy } = S.fit, dpr = Math.min(window.devicePixelRatio || 1, 2);
      const m = S.k.map((x) => clamp(x / 0.3));
      const cone = S.k.map((x) => { const c = clamp((x - 0.3) / 0.7); return 1 - Math.pow(1 - c, 3); });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr);
      // območje parcele brez hiše
      ctx.save();
      ctx.beginPath(); poly(PLOT); poly(HOUSE);
      ctx.clip('evenodd');
      if (S.pattern) { S.pattern.setTransform(new DOMMatrix().scale(1 / s, 1 / s)); ctx.fillStyle = S.pattern; }
      ctx.beginPath(); poly(PLOT); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      PHOTO_CAMS.forEach((c, i) => { if (cone[i] > 0) { ctx.beginPath(); conePath(ctx, c, cone[i]); ctx.fill(); } });
      ctx.globalCompositeOperation = 'source-over';
      PHOTO_CAMS.forEach((c, i) => {
        if (cone[i] <= 0) return;
        const hot = S.hover === i;
        ctx.beginPath(); conePath(ctx, c, cone[i]);
        ctx.fillStyle = hot ? 'rgba(217,11,11,0.22)' : 'rgba(255,255,255,0.14)';
        ctx.fill();
        ctx.lineWidth = (hot ? 3 : 1.2) / s;
        ctx.strokeStyle = hot ? 'rgba(255,40,40,0.95)' : 'rgba(255,255,255,0.6)';
        ctx.stroke();
      });
      ctx.restore();
      // oznake kamer
      const L = labels.current?.children;
      PHOTO_CAMS.forEach((c, i) => {
        const el = L?.[i] as HTMLElement | undefined;
        if (!el) return;
        el.style.transform = `translate(${(ox + c.label[0] * s).toFixed(1)}px,${(oy + c.label[1] * s).toFixed(1)}px) scale(${(0.6 + 0.4 * m[i]).toFixed(3)})`;
        el.style.opacity = m[i].toFixed(2);
        el.classList.toggle('hot', S.hover === i);
      });
      const pct = photoCoverage(cone);
      const r = pct > 99.4 ? 100 : Math.floor(pct);
      if (r !== S.pct) { S.pct = r; onCoverage(r); }
    };

    const tick = (t: number) => {
      const d = S.last ? Math.min((t - S.last) / 1000, 0.05) : 0.016;
      S.last = t;
      let moving = false;
      PHOTO_CAMS.forEach((_, i) => {
        const target = S.on[i] ? 1 : 0;
        if (S.delay[i] > 0) { S.delay[i] -= d; moving = true; return; }
        const cur = S.k[i];
        if (cur !== target) {
          const step = S.reduced ? 1 : d / 0.8;
          S.k[i] = target > cur ? Math.min(target, cur + step) : Math.max(target, cur - step);
          moving = true;
        }
      });
      draw();
      S.raf = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) S.last = 0;
    };
    const kick = () => { if (!S.raf) S.raf = requestAnimationFrame(tick); };
    (S as unknown as { kick: () => void }).kick = kick;

    const resize = () => {
      const w = wrap.current!.clientWidth, h = wrap.current!.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      const s = Math.max(w / IMG_W, h / IMG_H);
      S.fit = { s, ox: (w - IMG_W * s) / 2, oy: (h - IMG_H * s) / 2 };
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap.current!);
    resize();
    kick();
    return () => { ro.disconnect(); cancelAnimationFrame(S.raf); S.raf = 0; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { (st.current as unknown as { kick?: () => void }).kick?.(); }, [on, hover]);

  return (
    <div className="cov-photo" ref={wrap}>
      <img
        src={src(imgL)}
        srcSet={`${src(imgS)} 960w, ${src(imgL)} 1600w`}
        sizes="(max-width: 960px) 100vw, 60vw"
        alt="Sodobna družinska hiša s kamerami na vogalih, nad vhodom in garažo"
        width={1600}
        height={900}
        fetchPriority="high"
      />
      <canvas ref={cv} aria-hidden />
      <div className="cov-labels" ref={labels} aria-hidden>
        {PHOTO_CAMS.map((c, i) => <span key={c.name}>{i + 1}</span>)}
      </div>
    </div>
  );
}
