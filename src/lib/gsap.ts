import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { Flip } from 'gsap/Flip';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MorphSVGPlugin, Flip);
}

const GLYPHS = 'XK7#/4N0Z9<>VE3';

/** Terminalski izpis: znaki se "dekodirajo" iz naključnih v končno besedilo. */
export function decode(el: HTMLElement | null, opts: { dur?: number; delay?: number } = {}) {
  if (!el) return null;
  const split = new SplitText(el, { type: 'words,chars' });
  const chars = split.chars as HTMLElement[];
  const fin = chars.map((c) => c.textContent || '');
  chars.forEach((c) => {
    const w = c.getBoundingClientRect().width;
    c.style.display = 'inline-block';
    c.style.width = w + 'px';
    c.style.textAlign = 'center';
    c.style.opacity = '0';
  });
  const st = { p: 0 };
  const n = chars.length;
  return gsap.to(st, {
    p: 1,
    duration: opts.dur ?? 1.1,
    delay: opts.delay ?? 0,
    ease: 'none',
    onUpdate() {
      chars.forEach((c, i) => {
        const th = (i / n) * 0.75;
        if (st.p >= th + 0.25) {
          if (c.textContent !== fin[i]) c.textContent = fin[i];
          c.style.opacity = '1';
          c.classList.remove('scr');
        } else if (st.p > th - 0.08) {
          c.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
          c.style.opacity = '1';
          c.classList.add('scr');
        }
      });
    },
    onComplete() {
      split.revert();
    },
  });
}

export { gsap, ScrollTrigger, SplitText, Flip };
