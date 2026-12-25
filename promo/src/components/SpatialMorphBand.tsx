import { useEffect, useRef, useState } from 'react';
import { SlitShutterEngine } from '../engine/slitShutterEngine';
import { OrbitMorphEngine } from '../engine/orbitMorphEngine';
import { TypeTunnelEngine } from '../engine/typeTunnelEngine';
import { scrollChoreographer } from '../engine/scrollChoreographer';
import { weightedScroll } from '../engine/weightedScroll';
import { tactileAudio } from '../engine/tactileAudio';
import type { ArtifactTheme } from '../data/genomePlates';

export type MorphVariant = 'shutter' | 'orbit' | 'tunnel';

interface SpatialMorphBandProps {
  id: string;
  variant: MorphVariant;
  theme: ArtifactTheme;
  ariaLabel: string;
  phases: Array<{ p: number; label: string }>;
}

interface MorphInstance {
  setTheme(t: ArtifactTheme): void;
  setProgress(p: number): void;
  destroy(): void;
}

export function SpatialMorphBand({
  id,
  variant,
  theme,
  ariaLabel,
  phases,
}: SpatialMorphBandProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<MorphInstance | null>(null);
  const [activePhase, setActivePhase] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const engine: MorphInstance =
      variant === 'shutter'
        ? new SlitShutterEngine(canvas, theme)
        : variant === 'orbit'
          ? new OrbitMorphEngine(canvas, theme)
          : new TypeTunnelEngine(canvas, theme);
    engineRef.current = engine;

    const unregister = scrollChoreographer.register(id, section, (m) => {
      engine.setProgress(m.progress);
      // Match bottom-left engine readout phase thresholds identically!
      const idx =
        variant === 'shutter'
          ? m.progress < 0.36 ? 0 : m.progress < 0.68 ? 1 : 2
          : variant === 'orbit'
            ? m.progress < 0.34 ? 0 : m.progress < 0.7 ? 1 : 2
            : m.progress < 0.46 ? 0 : m.progress < 0.84 ? 1 : 2;
      setActivePhase(idx);
    });

    return () => {
      unregister();
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, variant]);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  const jumpTo = (frac: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const span = Math.max(1, el.offsetHeight - window.innerHeight);
    weightedScroll.scrollToY(el.offsetTop + frac * span);
    tactileAudio.playDetent(720);
  };

  return (
    <section id={id} ref={sectionRef} className="void-portal-section">
      <div className="void-portal-sticky">
        <canvas ref={canvasRef} className="void-portal-canvas" aria-label={ariaLabel} />

        <div className="void-portal-nav">
          {phases.map((ph, idx) => (
            <button
              key={ph.label}
              type="button"
              className={`hairline-action${activePhase === idx ? ' is-active' : ''}`}
              onClick={() => jumpTo(ph.p)}
            >
              {ph.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
