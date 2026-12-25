import { useEffect, useRef, useState } from 'react';
import { MonolithCanvasEngine } from '../engine/monolithCanvas';
import { scrollChoreographer } from '../engine/scrollChoreographer';
import { tactileAudio } from '../engine/tactileAudio';
import type { ArtifactTheme, BrickPoseName } from '../data/genomePlates';

interface HeroSeamBandProps {
  theme: ArtifactTheme;
  reducedMotion: boolean;
  onJumpCaster: () => void;
}

const POSE_OPTIONS: Array<{ id: BrickPoseName; label: string }> = [
  { id: 'monolith', label: 'Cast' },
  { id: 'exploded', label: 'Strata' },
  { id: 'split', label: 'Split' },
  { id: 'fractured', label: 'Fracture' },
];

export function HeroSeamBand({
  theme,
  reducedMotion,
  onJumpCaster,
}: HeroSeamBandProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<MonolithCanvasEngine | null>(null);
  const [pose, setPose] = useState<BrickPoseName>(theme.brickPose);
  const [explodeManual, setExplodeManual] = useState(0.08);
  const [wireOnly, setWireOnly] = useState(false);

  useEffect(() => {
    setPose(theme.brickPose);
  }, [theme.brickPose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const engine = new MonolithCanvasEngine(canvas, {
      scrollProgress: 0,
      explodeManual,
      theme,
      pose,
      wireOnly,
      reducedMotion,
    });
    engineRef.current = engine;

    const unregister = scrollChoreographer.register('specimen', section, () => {
      const rect = section.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, section.offsetHeight)));
      section.style.setProperty('--scroll-p', progress.toFixed(4));
      engine.updateState({ scrollProgress: progress });
    });

    return () => {
      unregister();
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.updateState({
      theme,
      pose,
      explodeManual,
      wireOnly,
      reducedMotion,
    });
  }, [theme, pose, explodeManual, wireOnly, reducedMotion]);

  return (
    <section id="specimen" ref={sectionRef} className="hero-seam">
      <canvas
        ref={canvasRef}
        className="hero-monolith-canvas"
        onClick={() => tactileAudio.playStamp()}
        aria-label="Interactive 3D fractured kiln-brick casting monolith straddling olive and bone seam"
      />

      <div className="hero-overlay-copy">
        <div className="hero-title-block">
          <p className="hero-eyebrow">[ 7-AXIS GENOME · 0PX · ZERO GRADIENT ]</p>
          <h1 className="hero-wordmark">
            offmold
            <span className="hero-wordmark-italic">
              forma<span className="hero-crimson-period">.</span>
            </span>
          </h1>
        </div>

        <div className="hero-controls">
          <div className="hero-control-group">
            {POSE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={pose === opt.id}
                className={`hairline-action${pose === opt.id ? ' is-active' : ''}`}
                onClick={() => {
                  setPose(opt.id);
                  setExplodeManual(opt.id === 'exploded' ? 0.52 : opt.id === 'fractured' ? 0.35 : 0.08);
                  engineRef.current?.triggerStamp();
                  tactileAudio.playStamp();
                }}
              >
                {opt.label}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={wireOnly}
              className={`hairline-action${wireOnly ? ' is-active' : ''}`}
              onClick={() => setWireOnly((w) => !w)}
            >
              {wireOnly ? 'Solid' : 'X-Ray'}
            </button>
          </div>

          <div className="hero-control-group">
            <span className="hero-metric-line">17 KEPT · 04 SKIPPED · CLICK BRICK</span>
            <button type="button" className="hairline-action" onClick={onJumpCaster}>
              Cast Poster →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
