import { useEffect, useRef, useState } from 'react';
import type { ScrollTelemetry } from '../hooks/useScrollProgress';
import { weightedScroll } from '../engine/weightedScroll';
import { tactileAudio } from '../engine/tactileAudio';

export interface StoryChapter {
  id: string;
  roman: string;
  label: string;
}

interface VernierScrollbarProps {
  chapters: StoryChapter[];
  activeChapterId: string;
  telemetry: ScrollTelemetry;
  resistance?: number;
  onJump: (id: string) => void;
}

interface NotchPos {
  id: string;
  roman: string;
  label: string;
  frac: number;
}

export function VernierScrollbar({
  chapters,
  activeChapterId,
  telemetry,
  resistance = 1,
  onJump,
}: VernierScrollbarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [notches, setNotches] = useState<NotchPos[]>([]);
  const [clock, setClock] = useState('00:00:00');
  const prevChapterRef = useRef(activeChapterId);

  // Measure real document offsets for accurate chapter detents along caliper wire
  useEffect(() => {
    const measure = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const next = chapters.map((ch) => {
        const el = document.getElementById(ch.id);
        const top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
        return {
          ...ch,
          frac: Math.max(0, Math.min(1, top / maxScroll)),
        };
      });
      setNotches(next);
    };

    measure();
    const t = window.setTimeout(measure, 400);
    let ro: ResizeObserver | null = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(measure);
      ro.observe(document.documentElement);
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      window.clearTimeout(t);
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [chapters]);

  // Subtle mechanical tick when crossing chapter detents
  useEffect(() => {
    if (prevChapterRef.current !== activeChapterId) {
      prevChapterRef.current = activeChapterId;
      tactileAudio.playDetent(880);
    }
  }, [activeChapterId]);

  // Live seconds clock integrated cleanly atop the caliper rail
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`,
      );
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const scrubToClientY = (clientY: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const y = frac * maxScroll;
    // Direct 1:1 instant drag sync — zero momentum fight or coasting after mouseup!
    weightedScroll.syncTo(y);
    window.scrollTo(0, y);
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => scrubToClientY(e.clientY);
    const onUp = () => setDragging(false);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragging]);

  const activeChapter =
    chapters.find((c) => c.id === activeChapterId) ?? chapters[0];
  const tiltDeg = Math.max(-28, Math.min(28, telemetry.velocity * 18));
  const speedNorm = Math.min(1, Math.abs(telemetry.velocity) / 2.2);
  const pct = Math.round(telemetry.progress * 100);

  return (
    <>
      {/* Top 1px crimson velocity tension ribbon */}
      <div className="tension-top-rail" aria-hidden="true">
        <div
          className="tension-top-fill"
          style={{
            transform: `scaleX(${telemetry.progress})`,
            height: `${1 + speedNorm * 2.5}px`,
          }}
        />
      </div>

      {/* Out-of-the-box Vernier Drafting Caliper Scrollbar */}
      <aside
        className={`vernier-rail${dragging ? ' is-dragging' : ''}${hovering ? ' is-hovering' : ''}`}
        aria-label="Vernier Story Caliper Scrollbar"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        <div className="vernier-clock">{clock}</div>

        <div
          ref={trackRef}
          className="vernier-track"
          role="slider"
          aria-label="Story scroll position"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          tabIndex={0}
          onPointerDown={(e) => {
            setDragging(true);
            scrubToClientY(e.clientY);
            tactileAudio.playDetent(640);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              window.scrollBy({ top: 180, behavior: 'smooth' });
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              window.scrollBy({ top: -180, behavior: 'smooth' });
            }
          }}
        >
          {/* Base vertical hairline & live tension fill */}
          <div className="vernier-wire" />
          <div
            className="vernier-wire-fill"
            style={{ transform: `scaleY(${telemetry.progress})` }}
          />

          {/* Fine millimeter graduation ticks */}
          <div className="vernier-ticks" aria-hidden="true">
            {Array.from({ length: 29 }).map((_, idx) => {
              const frac = idx / 28;
              const dist = Math.abs(frac - telemetry.progress);
              const swell = dist < 0.08 ? 1 - dist / 0.08 : 0;
              const major = idx % 7 === 0;
              return (
                <span
                  key={idx}
                  className={`vernier-tick${major ? ' is-major' : ''}`}
                  style={{
                    top: `${frac * 100}%`,
                    width: `${(major ? 10 : 5) + swell * 10}px`,
                  }}
                />
              );
            })}
          </div>

          {/* Magnetic Chapter Detent Notches */}
          {notches.map((n) => {
            const isAct = n.id === activeChapterId;
            return (
              <button
                key={n.id}
                type="button"
                className={`vernier-notch${isAct ? ' is-active' : ''}`}
                style={{ top: `${n.frac * 100}%` }}
                title={`${n.roman} · ${n.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  tactileAudio.playStamp();
                  onJump(n.id);
                }}
              >
                <span className="vernier-notch-label">{n.roman}</span>
                <span className="vernier-notch-pin" />
              </button>
            );
          })}

          {/* Sliding Machined Caliper Jaw & Velocity Needle */}
          <div
            className="vernier-jaw"
            style={{ top: `${telemetry.progress * 100}%` }}
          >
            <div
              className="vernier-laser"
              style={{
                opacity: dragging || hovering || speedNorm > 0.08 ? 0.55 : 0,
              }}
            />
            <div className="vernier-readout">
              <span className="vernier-readout-ch">{activeChapter?.roman}</span>
              <span className="vernier-readout-mm">
                {String(telemetry.depthMm).padStart(4, '0')}mm
              </span>
              {resistance < 0.85 && (
                <span className="vernier-readout-res">DAMP {resistance.toFixed(2)}×</span>
              )}
            </div>
            <span
              className="vernier-needle"
              style={{ transform: `rotate(${tiltDeg}deg)` }}
            />
            <span className="vernier-block" />
          </div>
        </div>

        <div className="vernier-pct">{String(pct).padStart(3, '0')}%</div>
      </aside>
    </>
  );
}
