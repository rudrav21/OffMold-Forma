import { useEffect, useRef, useState } from 'react';
import {
  ANATOMY_LAYERS,
  BlueprintScrollEngine,
} from '../engine/blueprintScrollEngine';
import { scrollChoreographer } from '../engine/scrollChoreographer';
import { tactileAudio } from '../engine/tactileAudio';
import type { ArtifactTheme } from '../data/genomePlates';

interface BlueprintScrollRevealProps {
  theme: ArtifactTheme;
}

export function BlueprintScrollReveal({ theme }: BlueprintScrollRevealProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<BlueprintScrollEngine | null>(null);
  const [activeLayer, setActiveLayer] = useState<number>(-1);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const engine = new BlueprintScrollEngine(canvas, theme, (idx) => {
      setActiveLayer(idx);
      tactileAudio.playDetent(680 + Math.max(0, idx) * 60);
    });
    engineRef.current = engine;

    const unregister = scrollChoreographer.register('anatomy', section, (m) => {
      engine.setSpread(m.progress, true);
    });

    return () => {
      unregister();
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  return (
    <section id="anatomy" ref={sectionRef} className="anatomy-section">
      <div className="anatomy-sticky">
        <div className="anatomy-head">
          <div>
            <span className="section-kicker">[ ACT V · EXPLODED ARCHITECTURE ]</span>
            <h2 className="section-title">
              Seven <em>Strata.</em>
            </h2>
          </div>

          <div className="anatomy-selector">
            {ANATOMY_LAYERS.map((layer) => (
              <button
                key={layer.code}
                type="button"
                className={`axis-option-btn${activeLayer === layer.index ? ' is-active' : ''}`}
                onClick={() => engineRef.current?.setLockedLayer(layer.index)}
              >
                {layer.code}
              </button>
            ))}
          </div>
        </div>

        <canvas
          ref={canvasRef}
          className="anatomy-canvas"
          aria-label="Scroll-driven 7-layer exploded axonometric architectural stack"
        />
      </div>
    </section>
  );
}
