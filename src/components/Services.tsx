'use client';
import { useEffect, useRef, useState } from 'react';
import { SERVICES } from '@/lib/services';
import ServiceDetail from './ServiceDetail';
import ServiceIcon from './ServiceIcon';

export default function Services() {
  const [detail, setDetail] = useState<string | null>(null);
  const dlg = useRef<HTMLDivElement>(null);
  const setHash = (h: string) => { try { history.replaceState(null, '', '#' + h); } catch {} };
  const open = (slug: string) => { setDetail(slug); setHash(slug); };
  const close = () => { setDetail(null); setHash('storitve'); };

  // neposredna povezava (#videonadzor, #alarmni-sistemi …) odpre daljši opis
  useEffect(() => {
    const sync = () => { const h = location.hash.slice(1); setDetail(SERVICES.some((x) => x.slug === h) ? h : null); };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    if (!detail) return;
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = 'hidden';
    dlg.current?.scrollTo(0, 0);
    dlg.current?.querySelector<HTMLElement>('.detail-close')?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); document.documentElement.style.overflow = ''; prev?.focus?.(); };
  }, [detail]); // eslint-disable-line react-hooks/exhaustive-deps

  const cur = SERVICES.find((x) => x.slug === detail);
  const toContact = () => {
    close();
    setTimeout(() => document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  return (
    <section id="storitve" className="sec">
      <div className="sec-head">
        <h2>Od svetovanja do vzdrževanja.</h2>
        <p className="lead">Izberite storitev za podroben opis.</p>
      </div>
      <ul className="svc-grid">
        {SERVICES.map((s) => (
          <li key={s.slug}>
            <button type="button" className="svc-card" onClick={() => open(s.slug)} aria-haspopup="dialog">
              <ServiceIcon slug={s.slug} className="svc-ic" />
              <span className="svc-plus" aria-hidden />
              <h3>{s.name}</h3>
            </button>
          </li>
        ))}
      </ul>

      {cur && (
        <div className="detail-wrap" ref={dlg} role="dialog" aria-modal="true" aria-label={cur.name}>
          <div className="detail-bar">
            <span>Storitve / {cur.name}</span>
            <button type="button" className="detail-close" onClick={close}>Zapri</button>
          </div>
          <ServiceDetail s={cur} contactHref="#kontakt" onContact={toContact} />
          <nav className="detail-nav" aria-label="Druge storitve">
            {SERVICES.filter((x) => x.slug !== cur.slug).map((x) => (
              <a key={x.slug} href={'#' + x.slug} onClick={(e) => { e.preventDefault(); open(x.slug); }}>{x.name}</a>
            ))}
          </nav>
        </div>
      )}
    </section>
  );
}
