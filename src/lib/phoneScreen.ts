/** Izris zaslona telefona (2D canvas) – ilustracija aplikacije za nadzor. */
const MONO = '"JetBrains Mono Variable", monospace';
const DISP = '"Archivo Variable", sans-serif';
const EVENTS: [string, string, string, boolean][] = [
  ['02:14', 'Oseba pri vhodu', 'CAM 01', true],
  ['18:32', 'Vozilo na dovozu', 'CAM 02', false],
  ['12:05', 'Gibanje pri vratih', 'CAM 01', false],
  ['07:48', 'Gibanje na vrtu', 'CAM 05', false],
];

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function feed(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, label: string, t: number, person = -1) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#0d1220'); g.addColorStop(1, '#1b1e24');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = '#262a31'; c.fillRect(x, y + h * 0.62, w, h * 0.38);
  c.fillStyle = '#343941'; c.fillRect(x + w * 0.52, y + h * 0.2, w * 0.4, h * 0.5);
  c.fillStyle = '#0b0c0e'; c.fillRect(x + w * 0.62, y + h * 0.4, w * 0.1, h * 0.3);
  c.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < h; i += 4) c.fillRect(x, y + i, w, 1);
  c.fillRect(x, y + ((t * 60) % h), w, 6);
  if (person >= 0) {
    const px = x + w * (0.08 + 0.48 * person), py = y + h * 0.42, pw = w * 0.1, ph = h * 0.36;
    c.fillStyle = '#050506'; rr(c, px + pw * 0.25, py + ph * 0.2, pw * 0.5, ph * 0.8, 8); c.fill();
    c.beginPath(); c.arc(px + pw / 2, py + ph * 0.12, pw * 0.2, 0, 7); c.fill();
    c.strokeStyle = '#ff2a2a'; c.lineWidth = 3; c.strokeRect(px - 4, py - 6, pw + 8, ph + 12);
    c.fillStyle = '#D90B0B'; c.fillRect(px - 5, py - 30, 118, 22);
    c.fillStyle = '#fff'; c.font = `600 14px ${MONO}`; c.fillText('OSEBA 97 %', px + 1, py - 14);
  }
  c.fillStyle = '#F5F5F5'; c.font = `500 15px ${MONO}`; c.fillText(label, x + 12, y + 24);
  if (Math.sin(t * 5) > 0) { c.fillStyle = '#D90B0B'; c.beginPath(); c.arc(x + w - 18, y + 18, 5, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(245,245,245,0.18)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

export function drawScreen(c: CanvasRenderingContext2D, screen: number, t: number, since: number) {
  const W = 512, H = 1112;
  c.clearRect(0, 0, W, H);
  rr(c, 0, 0, W, H, 56); c.save(); c.clip();
  c.fillStyle = '#0A0A0A'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#F5F5F5'; c.font = `italic 850 30px ${DISP}`; c.fillText('MOJ OBJEKT', 32, 84);
  c.font = `500 16px ${MONO}`; c.fillStyle = 'rgba(245,245,245,0.65)';
  const d = new Date(); c.textAlign = 'right';
  c.fillText(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0'), W - 32, 82);
  c.textAlign = 'left';
  c.fillStyle = '#D90B0B'; c.fillRect(32, 104, 40, 3);
  const top = 136;
  if (screen === 0) {
    feed(c, 32, top, 448, 290, 'CAM 01 · VHOD · V ŽIVO', t);
    const names = ['CAM 02 · DOVOZ', 'CAM 03 · DVORIŠČE', 'CAM 04 · DESNO', 'CAM 05 · VRT'];
    names.forEach((n, i) => feed(c, 32 + (i % 2) * 230, top + 310 + ((i / 2) | 0) * 170, 218, 152, n, t + i));
    c.fillStyle = 'rgba(245,245,245,0.65)'; c.font = `500 15px ${MONO}`; c.fillText('6 KAMER · VSE DELUJEJO', 32, top + 690);
  } else if (screen === 1) {
    c.fillStyle = 'rgba(245,245,245,0.65)'; c.font = `500 15px ${MONO}`; c.fillText('DOGODKI · DANES', 32, top + 16);
    EVENTS.forEach(([time, text, cam, hot], i) => {
      const k = Math.min(1, Math.max(0, (since - i * 0.18) / 0.35));
      const y = top + 44 + i * 132, x = 32 + (1 - k) * 60;
      c.globalAlpha = k;
      c.fillStyle = '#15171A'; c.fillRect(x, y, 448, 116);
      c.fillStyle = hot ? '#D90B0B' : 'rgba(245,245,245,0.25)'; c.fillRect(x, y, 5, 116);
      c.fillStyle = '#F5F5F5'; c.font = `600 22px ${DISP}`; c.fillText(text, x + 24, y + 48);
      c.fillStyle = 'rgba(245,245,245,0.65)'; c.font = `500 15px ${MONO}`; c.fillText(`${time} · ${cam}`, x + 24, y + 84);
      c.globalAlpha = 1;
    });
  } else {
    const p = (since % 6) / 6;
    feed(c, 32, top, 448, 330, 'CAM 01 · POSNETEK 02:14', t, p);
    c.fillStyle = 'rgba(245,245,245,0.2)'; c.fillRect(32, top + 356, 448, 6);
    c.fillStyle = '#D90B0B'; c.fillRect(32, top + 356, 448 * p, 6);
    c.fillStyle = '#F5F5F5'; c.font = `600 24px ${DISP}`; c.fillText('Oseba pri vhodu', 32, top + 420);
    c.fillStyle = 'rgba(245,245,245,0.65)'; c.font = `500 15px ${MONO}`;
    c.fillText('SLEDENJE: CAM 04 → 03 → 02 → 01', 32, top + 456);
    c.fillText('ALARM SPROŽEN · OBVESTILO POSLANO', 32, top + 484);
  }
  // spodnji zavihki
  const tabs = ['ŽIVO', 'DOGODKI', 'POSNETKI'];
  c.fillStyle = '#15171A'; c.fillRect(0, H - 120, W, 120);
  tabs.forEach((n, i) => {
    c.fillStyle = i === screen ? '#F5F5F5' : 'rgba(245,245,245,0.5)';
    c.font = `600 16px ${MONO}`; c.textAlign = 'center'; c.fillText(n, W / 6 + (i * W) / 3, H - 62);
    if (i === screen) { c.fillStyle = '#D90B0B'; c.fillRect((i * W) / 3 + 40, H - 120, W / 3 - 80, 4); }
  });
  c.textAlign = 'left';
  c.restore();
}
