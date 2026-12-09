import type { Service } from '@/lib/services';
import ServiceIcon from './ServiceIcon';

/** Daljši opis storitve – ista vsebina za pogled na prvi strani in za podstran /storitve/[slug]. */
export default function ServiceDetail({ s, contactHref, onContact }: { s: Service; contactHref: string; onContact?: () => void }) {
  return (
    <article className="detail">
      <header className="detail-top">
        <ServiceIcon slug={s.slug} className="detail-ic" />
        <h1 className="detail-h">{s.name}</h1>
        <div className="detail-intro">{s.intro.map((p) => <p key={p}>{p}</p>)}</div>
      </header>

      <section className="detail-row">
        <h2>Kaj vključuje</h2>
        <ul className="detail-list">{s.includes.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>

      <section className="detail-row">
        <h2>Kako poteka</h2>
        <ol className="detail-steps">
          {s.steps.map((x, i) => <li key={x}><span>{i + 1}</span>{x}</li>)}
        </ol>
      </section>

      <section className="detail-row">
        <h2>Za koga</h2>
        <div className="detail-for">
          <div><h3>Hiša</h3><p>{s.houseLong}</p></div>
          <div><h3>Podjetje</h3><p>{s.businessLong}</p></div>
        </div>
      </section>

      <div className="detail-cta">
        <p>Želite predlog za vaš objekt? Ogled je brezplačen.</p>
        <a className="btn" href={contactHref} onClick={onContact ? (e) => { e.preventDefault(); onContact(); } : undefined}>
          Brezplačen ogled objekta
        </a>
      </div>
    </article>
  );
}
