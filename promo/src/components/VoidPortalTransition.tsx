import { useEffect, useRef, useState } from 'react';
import { VoidPortalEngine } from '../engine/voidPortalEngine';
import { scrollChoreographer } from '../engine/scrollChoreographer';
import { weightedScroll } from '../engine/weightedScroll';
import { tactileAudio } from '../engine/tactileAudio';
import type { ArtifactTheme } from '../data/genomePlates';

interface VoidPortalTransitionProps {
  theme: ArtifactTheme;
}

const PHASES = [
  { p: 0.04, label: '01 Void' },
  { p: 0.48, label: '02 Swallow' },
  { p: 0.78, label: '03 Scatter' },
  { p: 0.98, label: '04 Reform' },
];

export function VoidPortalTransition({ theme }: VoidPortalTransitionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<VoidPortalEngine | null>(null);
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const engine = new VoidPortalEngine(canvas, theme);
    engineRef.current = engine;

    const unregister = scrollChoreographer.register('void-portal', section, (m) => {
      engine.setProgress(m.progress);
      const next = m.progress < 0.38 ? 0 : m.progress < 0.62 ? 1 : m.progress < 0.82 ? 2 : 3;
      setPhaseIdx(next);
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

  const jumpPhase = (frac: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const span = Math.max(1, el.offsetHeight - window.innerHeight);
    weightedScroll.scrollToY(el.offsetTop + frac * span);
    tactileAudio.playDetent(700);
  };

  return (
    <section id="void-portal" ref={sectionRef} className="void-portal-section">
      <div className="void-portal-sticky">
        <canvas
          ref={canvasRef}
          className="void-portal-canvas"
          aria-label="Scroll-driven Void Portal transition: miniature aperture expands to swallow the viewport, becomes FORM, scatters into 18 masonry tiles, and reforms into an architectural grid"
        />

        <div className="void-portal-nav">
          {PHASES.map((ph, idx) => (
            <button
              key={ph.label}
              type="button"
              className={`hairline-action${phaseIdx === idx ? ' is-active' : ''}`}
              onClick={() => jumpPhase(ph.p)}
            >
              {ph.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
