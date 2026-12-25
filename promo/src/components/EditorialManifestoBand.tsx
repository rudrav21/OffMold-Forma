import { useEffect, useRef } from 'react';
import { scrollChoreographer } from '../engine/scrollChoreographer';

interface ManifestoChapter {
  index: string;
  eyebrow: string;
  headline: string;
  accent: string;
  note: string;
}

const CHAPTERS: ManifestoChapter[] = [
  {
    index: '01',
    eyebrow: '[ PRINCIPLE · SPACE ]',
    headline: 'Lose the box',
    accent: '.',
    note: 'Open canvas, 1px hairline rules, crosshair intersections.',
  },
  {
    index: '02',
    eyebrow: '[ PRINCIPLE · LIGHT ]',
    headline: 'Flat solid polarity',
    accent: '.',
    note: 'Deep olive, warm bone paper, zero gradient fog.',
  },
  {
    index: '03',
    eyebrow: '[ PRINCIPLE · FOCUS ]',
    headline: 'One unmistakable hook',
    accent: '.',
    note: 'One sculpted anchor beats twelve timid gimmicks.',
  },
];

export function EditorialManifestoBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    return scrollChoreographer.register('manifesto', section, (m) => {
      if (lineRef.current) {
        lineRef.current.style.transform = `scaleY(${Math.max(0.08, m.progress)})`;
      }
      section.style.setProperty('--man-p', m.progress.toFixed(4));
    });
  }, []);

  return (
    <section id="manifesto" ref={sectionRef} className="manifesto-section">
      <div className="manifesto-rail" aria-hidden="true">
        <div className="manifesto-rail-track" />
        <div ref={lineRef} className="manifesto-rail-fill" />
      </div>

      <div className="manifesto-list">
        {CHAPTERS.map((item, idx) => (
          <article key={item.index} className="manifesto-row">
            <span className="manifesto-num">{item.index}</span>
            <div className="manifesto-copy">
              <span className="manifesto-eyebrow">{item.eyebrow}</span>
              <h2
                className="manifesto-headline"
                style={{
                  transform: `translate3d(calc((var(--offset, 0)) * ${(idx - 1) * -22}px), 0, 0)`,
                }}
              >
                {item.headline}
                <span className="hero-crimson-period">{item.accent}</span>
              </h2>
            </div>
            <p className="manifesto-note">{item.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
