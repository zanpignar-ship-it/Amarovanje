'use client';
import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';

/** Če prizor ne dosega tekočega predvajanja, postopno zniža ločljivost izrisa (nikoli pod `min`). */
export default function AdaptiveDpr({ min = 1 }: { min?: number }) {
  const setDpr = useThree((s) => s.setDpr);
  const get = useThree((s) => s.get);
  const a = useRef({ t: 0, n: 0 });
  useFrame((_, dt) => {
    if (dt > 0.25) return; // zavihek je bil v ozadju
    a.current.t += dt;
    a.current.n++;
    if (a.current.n >= 45) {
      const fps = a.current.n / a.current.t;
      a.current.t = 0;
      a.current.n = 0;
      const cur = get().viewport.dpr;
      if (fps < 50 && cur > min) setDpr(Math.max(min, cur - 0.25));
    }
  });
  return null;
}
