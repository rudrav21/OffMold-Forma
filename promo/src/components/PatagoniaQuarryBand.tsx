import { useEffect, useRef } from 'react';
import { PatagoniaContoursEngine } from '../engine/patagoniaContours';
import type { ArtifactTheme } from '../data/genomePlates';

interface PatagoniaQuarryBandProps {
  theme: ArtifactTheme;
  reducedMotion: boolean;
}

export function PatagoniaQuarryBand({
  theme,
  reducedMotion,
}: PatagoniaQuarryBandProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<PatagoniaContoursEngine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new PatagoniaContoursEngine(canvas, theme, reducedMotion);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [theme, reducedMotion]);

  return (
    <section className="contour-section" aria-label="Patagonian Quarry Topographic Elevation">
      <canvas
        ref={canvasRef}
        className="contour-canvas"
        aria-label="Interactive marching-squares topographic elevation map with crimson fault line and live cursor cross-section"
      />
    </section>
  );
}
