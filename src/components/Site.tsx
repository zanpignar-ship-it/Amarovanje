'use client';
import type React from 'react';
import { useEffect, useState } from 'react';
import { PHOTO_CAMS as CAMS } from '@/lib/photoCams';
import CoveragePhoto from './CoveragePhoto';
import { SERVICES } from '@/lib/services';
import Header from './Header';
import Services from './Services';
import Calculator from './Calculator';
import PhoneMock from './PhoneMock';
import { useCount } from './useCount';
import wordLight from '@/app/logo-word.png';

const src = (m: unknown): string => (typeof m === 'string' ? m : (m as { src: string }).src);
const MAIL = 'am1varovanje@gmail.com';

/** "s 6 kamerami", "z 1 kamero", "z 2 kamerama" … */
const withCams = (n: number) =>
  n === 0 ? 'brez kamer' : n === 1 ? 's 1 kamero' : n === 2 ? 's 2 kamerama' : `s ${n} kamerami`;

const STEPS: [string, string][] = [
  ['Ogled', 'Pridemo na objekt ter pregledamo vhode, dovoze in kritične točke.'],
  ['Načrt', 'Izrišemo postavitev kamer in vidna polja ter pripravimo ponudbo.'],
  ['Montaža', 'Napeljemo, pritrdimo in nastavimo opremo.'],
  ['Predaja', 'Pokažemo vam uporabo, namestimo aplikacijo in predamo delujoč sistem.'],
];

export default function Site() {
  const [mounted, setMounted] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [on, setOn] = useState<boolean[]>(() => CAMS.map(() => true));
  const [hover, setHover] = useState(-1);
  const [cov, setCov] = useState(0);
  const covShown = useCount(cov, reduced, 450);
  const [sent, setSent] = useState(false);
  const active = on.filter(Boolean).length;

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    setMounted(true);
  }, []);

  const toggle = (i: number) => setOn((o) => o.map((v, j) => (j === i ? !v : v)));

  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) || '').trim();
    const body = `Ime: ${g('ime')}\nTelefon: ${g('telefon')}\nE-pošta: ${g('email')}\nObjekt: ${g('objekt')}\n\n${g('sporocilo')}`;
    window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Povpraševanje – ogled objekta')}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <>
      <a className="skip" href="#vsebina">Preskoči na vsebino</a>
      <Header />
      <main id="vsebina">
        <section className="hero" id="top">
          <div className="hero-copy">
            <h1>Vse vidite. Tudi ko vas ni tam.</h1>
            <p className="lead">Videonadzor in alarmni sistemi za hiše in podjetja. Svetujemo, načrtujemo in montiramo – od prvega ogleda do predaje delujočega sistema.</p>
            <div className="hero-cta">
              <a className="btn" href="#kontakt">Brezplačen ogled objekta</a>
              <a className="btn btn-ghost" href="#kalkulator">Koliko kamer potrebujem?</a>
            </div>
            <ul className="hero-facts">
              <li>Hiše in podjetja</li>
              <li>Brezplačen ogled</li>
              <li>Montaža in vzdrževanje</li>
            </ul>
          </div>

          <figure className="cov" id="pokritost">
            <div className="cov-stage">
              <CoveragePhoto on={on} hover={hover} reduced={reduced} onCoverage={setCov} />
            </div>
            <figcaption className="cov-panel">
              <div className="cov-read">
                <div className="cov-num" aria-live="polite">{Math.round(covShown)}<small>%</small></div>
                <div className="cov-meta">
                  <span>Pokritost parcele {withCams(active)}</span>
                  <div className="cov-bar"><i style={{ transform: `scaleX(${covShown / 100})` }} /></div>
                </div>
              </div>
              <div className="cov-chips" role="group" aria-label="Kamere na hiši">
                {CAMS.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-pressed={on[i]}
                    onClick={() => toggle(i)}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(-1)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(-1)}
                  >
                    <b>{i + 1}</b>{c.name}
                  </button>
                ))}
              </div>
              <p className="cov-hint">Izklopite kamero in poglejte, kje nastanejo slepe pege. Rdeče površine niso pokrite. Fotografija je ilustrativna.</p>
            </figcaption>
          </figure>
        </section>

        <div className="band">
          <Services />
        </div>

        <Calculator reduced={reduced} />

        <div className="band">
          <section className="sec app" aria-labelledby="app-h">
            <div className="app-copy">
              <div className="sec-head">
                <h2 id="app-h">Objekt imate vedno na telefonu.</h2>
                <p className="lead">Sistem povežemo z aplikacijo na vašem telefonu, zato ga lahko spremljate kjerkoli ste.</p>
              </div>
              <ul className="app-list">
                <li><b>Živa slika</b><span>Vse kamere v živo, doma ali na poti.</span></li>
                <li><b>Obvestila</b><span>Ob zaznani osebi ali alarmu vas telefon takoj opozori.</span></li>
                <li><b>Posnetki</b><span>Dogodke pregledate po času in jih po potrebi shranite.</span></li>
              </ul>
              <p className="app-note">Prikaz je ilustrativen. Videz aplikacije je odvisen od izbrane opreme.</p>
            </div>
            {mounted ? <PhoneMock /> : <div className="phone" aria-hidden />}
          </section>
        </div>

        <section className="sec" aria-labelledby="steps-h">
          <div className="sec-head">
            <h2 id="steps-h">Kako poteka sodelovanje</h2>
          </div>
          <ol className="steps">
            {STEPS.map(([t, d], i) => (
              <li key={t}><span className="n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </section>

        <div className="band">
          <section id="reference" className="sec" aria-labelledby="ref-h">
            <div className="sec-head">
              <h2 id="ref-h">Reference</h2>
              <p className="lead">Fotografije in opis izvedenih objektov dodamo po dogovoru z lastniki.</p>
            </div>
            <ul className="refs-grid">
              {['Stanovanjska hiša 01', 'Stanovanjska hiša 02'].map((n) => (
                <li key={n} className="ref">
                  <div className="ref-img" aria-hidden>
                    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"><path d="M8 30 32 10l24 20M14 26v28h36V26M27 54V40h10v14" /></svg>
                  </div>
                  <h3>{n}</h3>
                  <p>Fotografija in opis sledita.</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section id="kontakt" className="contact" aria-labelledby="ct-h">
          <div className="contact-in">
            <div className="contact-copy">
              <h2 id="ct-h">Dogovorimo se za ogled.</h2>
              <p className="lead">Pišite nam. Pridemo na objekt, pregledamo kritične točke in pripravimo predlog postavitve kamer.</p>
              <a className="mail" href={`mailto:${MAIL}`}>{MAIL}</a>
            </div>
            <form className="cform" onSubmit={send}>
              <label>Ime in priimek<input name="ime" type="text" autoComplete="name" required /></label>
              <div className="cform-row">
                <label>Telefon<input name="telefon" type="tel" autoComplete="tel" required /></label>
                <label>E-pošta<input name="email" type="email" autoComplete="email" /></label>
              </div>
              <label>Objekt
                <select name="objekt" defaultValue="Hiša">
                  <option>Hiša</option><option>Podjetje</option><option>Poslovni prostor</option><option>Hala</option><option>Drugo</option>
                </select>
              </label>
              <label>Sporočilo<textarea name="sporocilo" rows={4} placeholder="Kraj objekta, kaj želite nadzorovati …" /></label>
              <button className="btn" type="submit">Pripravi e-sporočilo</button>
              <p className="cform-note" role="status">
                {sent
                  ? `Odprl se je vaš e-poštni program s pripravljenim sporočilom – pošljite ga tam. Če se ni odprl, pišite na ${MAIL}.`
                  : 'Gumb odpre vaš e-poštni program s pripravljenim sporočilom. Podatke uporabimo samo za odgovor na povpraševanje.'}
              </p>
            </form>
          </div>
          <footer className="foot">
            <img src={src(wordLight)} alt="AM SECURE – videonadzor, alarmni sistemi" width="150" height="22" />
            {!process.env.NEXT_PUBLIC_PREVIEW && (
              <nav className="foot-nav" aria-label="Storitve">
                {SERVICES.map((x) => <a key={x.slug} href={`/storitve/${x.slug}`}>{x.name}</a>)}
              </nav>
            )}
            <span className="foot-meta">
              {!process.env.NEXT_PUBLIC_PREVIEW && <a className="foot-mode" href="/takticno">Taktični prikaz</a>}
              <span>Izdelava: zgradimostran.si</span>
            </span>
          </footer>
        </section>
      </main>
    </>
  );
}
