import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SERVICES } from '@/lib/services';
import ServiceDetail from '@/components/ServiceDetail';
import mark from '@/app/logo-mark.png';
import word from '@/app/logo-word.png';

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  return s ? { title: `${s.name} – AM SECURE`, description: s.short, alternates: { canonical: `/storitve/${s.slug}` } } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  if (!s) notFound();
  return (
    <div className="subpage">
      <header className="hud">
        <a className="brand" href="/" aria-label="AM SECURE – domov">
          <img className="brand-mark" src={mark.src} alt="" width="54" height="42" />
          <img className="brand-word" src={word.src} alt="AM SECURE – videonadzor, alarmni sistemi" width="150" height="22" />
        </a>
        <nav className="sub-nav mono" aria-label="Storitve">
          {SERVICES.map((x) => <a key={x.slug} href={`/storitve/${x.slug}`} aria-current={x.slug === slug ? 'page' : undefined}>{x.name}</a>)}
        </nav>
      </header>
      <main><ServiceDetail s={s} contactHref="/#kontakt" /></main>
    </div>
  );
}
