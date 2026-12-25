import { useEffect, useRef, useState } from 'react';
import {
  ARCHIVE_SPECIMENS,
  type ArchiveSpecimen,
  type ArtifactTheme,
} from '../data/genomePlates';
import { RejectionFilmstripEngine } from '../engine/blueprintRenderer';

interface RejectionFilmstripProps {
  theme: ArtifactTheme;
}

export function RejectionFilmstrip({ theme }: RejectionFilmstripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<RejectionFilmstripEngine | null>(null);
  const [active, setActive] = useState<ArchiveSpecimen>(ARCHIVE_SPECIMENS[1]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new RejectionFilmstripEngine(canvas, theme, (spec) => {
      setActive(spec);
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  return (
    <section id="archive" className="archive-section">
      <header className="section-header">
        <div>
          <span className="section-kicker">[ 04 · DISTILLED ARCHIVE ]</span>
          <h2 className="section-title">
            17 Kept<em>, 04 Cut.</em>
          </h2>
        </div>
        <span className="section-counter">
          [ {active.code} · {active.status.toUpperCase()} ]
        </span>
      </header>

      <canvas
        ref={canvasRef}
        className="archive-canvas"
        aria-label="Interactive 21-column slit-scrub filmstrip comparing 17 kept visual architectures against 4 rejected slop patterns"
      />
    </section>
  );
}
