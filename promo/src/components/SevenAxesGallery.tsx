import { useEffect, useRef, useState } from 'react';
import {
  GENOME_AXES,
  INITIAL_GENOME,
  type ArtifactTheme,
  type AxisKey,
  type GenomeAxisSpec,
} from '../data/genomePlates';
import { renderAxisPlate } from '../engine/axisPlates';

interface SevenAxesGalleryProps {
  theme: ArtifactTheme;
  reducedMotion: boolean;
}

interface AxisPlateCardProps {
  axis: GenomeAxisSpec;
  theme: ArtifactTheme;
  reducedMotion: boolean;
  isWide?: boolean;
}

function AxisPlateCard({ axis, theme, reducedMotion, isWide }: AxisPlateCardProps) {
  const defaultId = INITIAL_GENOME[axis.id];
  const [selectedId, setSelectedId] = useState<string>(defaultId);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId = 0;
    let width = 480;
    let height = 300;
    const start = performance.now();
    let active = true;
    let visible = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(240, rect.width || 480);
      height = Math.max(160, rect.height || 300);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const drawOnce = (now: number) => {
      const t = reducedMotion ? 1.15 : (now - start) / 1000;
      renderAxisPlate({
        ctx,
        width,
        height,
        axis: axis.id,
        selectedId,
        theme,
        time: t,
        pointerX: pointerRef.current.x,
        pointerY: pointerRef.current.y,
      });
    };

    // Draw initial frame immediately so plates are never blank
    drawOnce(performance.now());

    const drawLoop = (now: number) => {
      if (!active || !visible || reducedMotion) {
        rafId = 0;
        return;
      }
      drawOnce(now);
      rafId = requestAnimationFrame(drawLoop);
    };

    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? false;
          if (visible && !reducedMotion && !rafId) {
            rafId = requestAnimationFrame(drawLoop);
          } else if (!visible && rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { threshold: 0.05 },
      );
      observer.observe(canvas);
    } else {
      visible = true;
      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawLoop);
      }
    }

    return () => {
      active = false;
      observer?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [axis.id, selectedId, theme, reducedMotion]);

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: (e.clientY - rect.top) / Math.max(1, rect.height),
    };
  };

  return (
    <article className={`axis-plate-item${isWide ? ' is-wide' : ''}`}>
      <div className="axis-canvas-col">
        <div className="axis-plate-head">
          <h3 className="axis-plate-title">
            <span>{axis.index}</span>
            {axis.title}
          </h3>
          <span className="axis-plate-metric">[ {axis.metric} ]</span>
        </div>
        <div className="axis-canvas-wrap">
          <canvas
            ref={canvasRef}
            className="axis-canvas"
            onPointerMove={handleMove}
            aria-label={`${axis.title} procedural visualizer`}
          />
        </div>
      </div>

      <div className="axis-option-rail" role="tablist" aria-label={`${axis.title} specimens`}>
        {axis.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={selectedId === opt.id}
            className={`axis-option-btn${selectedId === opt.id ? ' is-active' : ''}`}
            onClick={() => setSelectedId(opt.id)}
          >
            {opt.short}
          </button>
        ))}
      </div>
    </article>
  );
}

export function SevenAxesGallery({ theme, reducedMotion }: SevenAxesGalleryProps) {
  const ordered: AxisKey[] = [
    'spatial_hook',
    'surface_polarity',
    'accent_strategy',
    'type_system',
    'edge_chrome',
    'motion_signature',
    'human_margin_detail',
  ];

  return (
    <section id="axes" className="axes-section">
      <header className="section-header">
        <div>
          <span className="section-kicker">[ 03 · LIVE DRAFTING PLATES ]</span>
          <h2 className="section-title">
            Seven <em>Axes.</em>
          </h2>
        </div>
        <span className="section-counter">[ 59 TOTAL SPECIMENS ]</span>
      </header>

      <div className="axes-grid">
        {ordered.map((key, idx) => {
          const spec = GENOME_AXES.find((a) => a.id === key)!;
          return (
            <AxisPlateCard
              key={key}
              axis={spec}
              theme={theme}
              reducedMotion={reducedMotion}
              isWide={idx === 0}
            />
          );
        })}
      </div>
    </section>
  );
}
