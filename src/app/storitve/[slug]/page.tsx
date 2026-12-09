import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SERVICES } from '@/lib/services';
import ServiceDetail from '@/components/ServiceDetail';
import Header from '@/components/Header';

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
    <>
      <Header base="/" />
      <main>
        <ServiceDetail s={s} contactHref="/#kontakt" />
        <nav className="detail-nav" aria-label="Druge storitve">
          {SERVICES.filter((x) => x.slug !== slug).map((x) => <a key={x.slug} href={`/storitve/${x.slug}`}>{x.name}</a>)}
        </nav>
      </main>
    </>
  );
}
