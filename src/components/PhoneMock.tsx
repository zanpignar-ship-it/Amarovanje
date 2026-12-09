'use client';
import { useEffect, useRef } from 'react';
import { drawScreen } from '@/lib/phoneScreen';

/** Mirujoča ilustracija aplikacije na telefonu (enkratni izris, brez animacije). */
export default function PhoneMock() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const draw = () => drawScreen(ctx, 0, 0.4, 10);
    draw();
    document.fonts?.ready.then(draw);
  }, []);
  return (
    <div className="phone">
      <canvas ref={ref} width={512} height={1112} role="img" aria-label="Primer prikaza kamer v živo v aplikaciji na telefonu" />
    </div>
  );
}
