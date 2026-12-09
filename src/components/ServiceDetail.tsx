import type { Service } from '@/lib/services';

/** Daljši opis storitve – ista vsebina za pogled na prvi strani in za podstran /storitve/[slug]. */
export default function ServiceDetail({ s, contactHref, onContact }: { s: Service; contactHref: string; onContact?: () => void }) {
  return (
    <article className="detail">
      <h1 className="detail-h">{s.name}</h1>
      <div className="detail-intro">{s.intro.map((p) => <p key={p}>{p}</p>)}</div>
      <div className="detail-grid">
        <section>
          <h2>Kaj vključuje</h2>
          <ul className="detail-list">{s.includes.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <section>
          <h2>Kako poteka</h2>
          <ol className="detail-steps">{s.steps.map((x, i) => <li key={x}><span>{i + 1}</span>{x}</li>)}</ol>
        </section>
        <section>
          <h2>Za hišo</h2>
          <p>{s.houseLong}</p>
        </section>
        <section>
          <h2>Za podjetje</h2>
          <p>{s.businessLong}</p>
        </section>
      </div>
      <a
        className="btn"
        href={contactHref}
        onClick={onContact ? (e) => { e.preventDefault(); onContact(); } : undefined}
      >
        Brezplačen ogled objekta
      </a>
    </article>
  );
}
