import { useEffect, useRef, useState } from 'react';

export interface ScrollTelemetry {
  progress: number;
  velocity: number;
  scrollY: number;
  depthMm: number;
}

export function useScrollProgress(): ScrollTelemetry {
  const [telemetry, setTelemetry] = useState<ScrollTelemetry>({
    progress: 0,
    velocity: 0,
    scrollY: 0,
    depthMm: 0,
  });
  const lastYRef = useRef(0);
  const lastTRef = useRef(0);
  const rafRef = useRef(0);
  const decayRef = useRef(0);

  useEffect(() => {
    lastYRef.current = window.scrollY;
    lastTRef.current = performance.now();

    const read = () => {
      rafRef.current = 0;
      const now = performance.now();
      const y = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const dt = Math.max(8, now - lastTRef.current);
      const rawVel = (y - lastYRef.current) / dt;
      const clampedVel = Math.max(-3.5, Math.min(3.5, rawVel));

      lastYRef.current = y;
      lastTRef.current = now;

      const progress = Math.max(0, Math.min(1, y / maxScroll));
      setTelemetry({
        progress,
        velocity: clampedVel,
        scrollY: y,
        depthMm: Math.round(progress * 1420),
      });

      window.clearTimeout(decayRef.current);
      if (Math.abs(clampedVel) > 0.01) {
        decayRef.current = window.setTimeout(() => {
          setTelemetry((prev) => ({ ...prev, velocity: 0 }));
        }, 120);
      }
    };

    const onScroll = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(read);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    read();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.clearTimeout(decayRef.current);
    };
  }, []);

  return telemetry;
}
