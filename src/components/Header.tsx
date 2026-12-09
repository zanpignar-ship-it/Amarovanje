import mark from '@/app/logo-mark-dark.png';
import word from '@/app/logo-word-dark.png';

const src = (m: unknown): string => (typeof m === 'string' ? m : (m as { src: string }).src);

/** Glava strani. `base` je '' na prvi strani in '/' na podstraneh. */
export default function Header({ base = '' }: { base?: string }) {
  return (
    <header className="hdr">
      <div className="hdr-in">
        <a className="hdr-brand" href={base || '#top'} aria-label="AM SECURE – na začetek">
          <img className="m" src={src(mark)} alt="" width="46" height="35" />
          <img className="w" src={src(word)} alt="AM SECURE – videonadzor, alarmni sistemi" width="150" height="22" />
        </a>
        <nav className="hdr-nav" aria-label="Glavna navigacija">
          <a href={`${base}#pokritost`}>Pokritost</a>
          <a href={`${base}#storitve`}>Storitve</a>
          <a href={`${base}#kalkulator`}>Kalkulator</a>
          <a href={`${base}#reference`}>Reference</a>
        </nav>
        <a className="btn btn-sm" href={`${base}#kontakt`}>Brezplačen ogled</a>
      </div>
    </header>
  );
}
