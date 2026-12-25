import { useEffect, useRef, useState } from 'react';
import { IntrusionStageEngine } from '../engine/intrusionStage';
import { scrollChoreographer } from '../engine/scrollChoreographer';
import type { ArtifactTheme } from '../data/genomePlates';

interface IntrusionSectionProps {
  theme: ArtifactTheme;
  reducedMotion: boolean;
}

export function IntrusionSection({ theme, reducedMotion }: IntrusionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<IntrusionStageEngine | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const engine = new IntrusionStageEngine(canvas, {
      progress: 0,
      theme,
      reducedMotion,
    });
    engineRef.current = engine;

    const unregister = scrollChoreographer.register('intrusion', section, (m) => {
      setProgress(m.progress);
      engine.updateState({ progress: m.progress }, true);
    });

    return () => {
      unregister();
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.updateState({ theme, reducedMotion }, true);
  }, [theme, reducedMotion]);

  const handleManualScrub = (value: number) => {
    setProgress(value);
    const el = sectionRef.current;
    if (el) {
      const span = Math.max(1, el.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: el.offsetTop + value * span,
        behavior: 'auto',
      });
    }
    engineRef.current?.updateState({ progress: value }, true);
  };

  return (
    <section id="intrusion" ref={sectionRef} className="intrusion-section story-band">
      <div className="intrusion-sticky">
        <canvas
          ref={canvasRef}
          className="intrusion-canvas"
          aria-label="3D scale-tilt architectural frame pushing aside the words LOSE and MOLD while dissolving card soup"
        />

        <div className="intrusion-meta">
          <span>[ ACT II · SCALE-TILT INTRUSION ]</span>
          <span>[ {Math.round(progress * 100)}% ]</span>
        </div>

        <div className="intrusion-scrubber">
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={progress}
            aria-label="Scrub mold-break transformation phase"
            onChange={(e) => handleManualScrub(Number(e.target.value))}
          />
        </div>
      </div>
    </section>
  );
}
