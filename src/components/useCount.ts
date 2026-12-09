'use client';
import { useEffect, useRef, useState } from 'react';

/** Število, ki se ob spremembi mehko prešteje do nove vrednosti. */
export function useCount(target: number, reduced: boolean, ms = 600) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (reduced) { from.current = target; setV(target); return; }
    const a = from.current, t0 = performance.now();
    let id = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      const val = a + (target - a) * (1 - Math.pow(1 - p, 3));
      from.current = val;
      setV(val);
      if (p < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [target, reduced, ms]);
  return v;
}
