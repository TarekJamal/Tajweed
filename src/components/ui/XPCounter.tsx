'use client';

import { useEffect, useRef, useState } from 'react';
import { arNumber } from '@/lib/utils';

/** عدّاد رقمي متحرك (يُستخدم لنقاط الخبرة). */
export function XPCounter({ value, className }: { value: number; className?: string }) {
  const [display, setDisplay] = useState(value);
  const previous = useRef(value);

  useEffect(() => {
    const from = previous.current;
    const to = value;
    previous.current = value;
    if (from === to) return;

    const duration = 700;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <span className={className} aria-live="polite">
      {arNumber(display)}
    </span>
  );
}
