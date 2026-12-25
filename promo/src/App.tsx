import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ARTIFACT_THEMES,
  INITIAL_GENOME,
  rollCompatibleGenome,
  type ArtifactTheme,
  type EnergyKind,
  type JobKind,
  type RolledGenome,
} from './data/genomePlates';
import { SeismicGridEngine } from './engine/seismicGrid';
import { scrollChoreographer } from './engine/scrollChoreographer';
import { weightedScroll } from './engine/weightedScroll';
import { tactileAudio } from './engine/tactileAudio';
import { useScrollProgress } from './hooks/useScrollProgress';
import { MarginChrome } from './components/MarginChrome';
import { VernierScrollbar, type StoryChapter } from './components/VernierScrollbar';
import { HeroSeamBand } from './components/HeroSeamBand';
import { ArtifactPolarityBar } from './components/ArtifactPolarityBar';
import { IntrusionSection } from './components/IntrusionSection';
import { VoidPortalTransition } from './components/VoidPortalTransition';
import { SpatialMorphBand } from './components/SpatialMorphBand';
import { EditorialManifestoBand } from './components/EditorialManifestoBand';
import { BlueprintScrollReveal } from './components/BlueprintScrollReveal';
import { SevenAxesGallery } from './components/SevenAxesGallery';
import { RejectionFilmstrip } from './components/RejectionFilmstrip';
import { PatagoniaQuarryBand } from './components/PatagoniaQuarryBand';
import { GenomeCasterStudio } from './components/GenomeCasterStudio';
import { SkillDownloadSection } from './components/SkillDownloadSection';
import { FooterStamp } from './components/FooterStamp';

const STORY_CHAPTERS: StoryChapter[] = [
  { id: 'specimen', roman: 'I', label: 'The Mold' },
  { id: 'intrusion', roman: 'II', label: 'The Break' },
  { id: 'void-portal', roman: 'III', label: 'Void' },
  { id: 'shutter', roman: 'IV', label: 'Shutter' },
  { id: 'orbit', roman: 'V', label: 'Orbit' },
  { id: 'tunnel', roman: 'VI', label: 'Tunnel' },
  { id: 'anatomy', roman: 'VII', label: 'Strata' },
  { id: 'axes', roman: 'VIII', label: 'Axes' },
  { id: 'caster', roman: 'IX', label: 'Poster' },
  { id: 'download', roman: 'X', label: 'Install' },
];

export function App() {
  const [theme, setTheme] = useState<ArtifactTheme>(ARTIFACT_THEMES[0]);
  const [genome, setGenome] = useState<RolledGenome>(INITIAL_GENOME);
  const [activeSection, setActiveSection] = useState<string>('specimen');
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [sfxOn, setSfxOn] = useState<boolean>(false);
  const [scrollResistance, setScrollResistance] = useState<number>(1);
  const telemetry = useScrollProgress();
  const seismicCanvasRef = useRef<HTMLCanvasElement>(null);
  const seismicEngineRef = useRef<SeismicGridEngine | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--ground', theme.ground);
    root.style.setProperty('--seam-ground', theme.seamGround);
    root.style.setProperty('--ink', theme.ink);
    root.style.setProperty('--seam-ink', theme.seamInk);
    root.style.setProperty('--muted', theme.muted);
    root.style.setProperty('--seam-muted', theme.seamMuted);
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--hairline', theme.hairline);
    root.style.setProperty('--seam-hairline', theme.seamHairline);
    seismicEngineRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    const canvas = seismicCanvasRef.current;
    if (!canvas) return;
    const engine = new SeismicGridEngine(canvas, theme);
    seismicEngineRef.current = engine;
    return () => {
      engine.destroy();
      seismicEngineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const ids = STORY_CHAPTERS.map((c) => c.id);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: 0.01 },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    scrollChoreographer.forceSync();

    return () => observer.disconnect();
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxOn((prev) => {
      const next = !prev;
      tactileAudio.setEnabled(next);
      return next;
    });
  }, []);

  const handleRoll = useCallback(() => {
    tactileAudio.playStamp();
    setGenome((prev) => {
      const nextSeed = Math.floor(((prev.seed * 1664525 + 1013904223) >>> 0) % 9999) + 100;
      const rolled = rollCompatibleGenome(nextSeed, prev.job, prev.energy);
      const matching = ARTIFACT_THEMES.find((t) => t.id === rolled.surface_polarity);
      if (matching) setTheme(matching);
      return rolled;
    });
  }, []);

  // Normalized snappy weighted scroll resistance (bounded lead, zero runaway momentum!)
  useEffect(() => {
    if (reducedMotion) return;
    return weightedScroll.start(
      [
        { id: 'intrusion', resistance: 0.72 },
        { id: 'void-portal', resistance: 0.66 },
        { id: 'shutter', resistance: 0.7 },
        { id: 'orbit', resistance: 0.68 },
        { id: 'tunnel', resistance: 0.74 },
        { id: 'anatomy', resistance: 0.78 },
      ],
      (factor) => setScrollResistance(factor),
    );
  }, [reducedMotion]);

  const handleCycleTheme = useCallback(() => {
    setTheme((prev) => {
      const idx = ARTIFACT_THEMES.findIndex((t) => t.id === prev.id);
      const next = ARTIFACT_THEMES[(idx + 1) % ARTIFACT_THEMES.length];
      tactileAudio.playDetent(720);
      return next;
    });
  }, []);

  const handleSelectTheme = useCallback((next: ArtifactTheme) => {
    tactileAudio.playDetent(720);
    setTheme(next);
  }, []);

  const handleChangeJob = useCallback((job: JobKind) => {
    tactileAudio.playDetent(640);
    setGenome((prev) => rollCompatibleGenome(prev.seed + 37, job, prev.energy));
  }, []);

  const handleChangeEnergy = useCallback((energy: EnergyKind) => {
    tactileAudio.playDetent(780);
    setGenome((prev) => rollCompatibleGenome(prev.seed + 73, prev.job, energy));
  }, []);

  const jumpTo = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (reducedMotion) {
        window.scrollTo({ top, behavior: 'auto' });
      } else {
        weightedScroll.scrollToY(top);
      }
    },
    [reducedMotion],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'r' || e.key === 'R') {
        handleRoll();
      } else if (e.key === 'p' || e.key === 'P') {
        handleCycleTheme();
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleSfx();
      } else if (e.key === 'Escape') {
        if (reducedMotion) window.scrollTo({ top: 0, behavior: 'auto' });
        else weightedScroll.scrollToY(0);
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (ARTIFACT_THEMES[idx]) handleSelectTheme(ARTIFACT_THEMES[idx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleRoll, handleCycleTheme, handleSelectTheme, handleToggleSfx, reducedMotion]);

  return (
    <div className="forma-root">
      <canvas ref={seismicCanvasRef} className="seismic-bg" aria-hidden="true" />

      <MarginChrome
        activeSection={activeSection}
        theme={theme}
        sfxOn={sfxOn}
        onToggleSfx={handleToggleSfx}
        onRoll={handleRoll}
        onJump={jumpTo}
      />

      <VernierScrollbar
        chapters={STORY_CHAPTERS}
        activeChapterId={activeSection}
        telemetry={telemetry}
        resistance={scrollResistance}
        onJump={jumpTo}
      />

      <main>
        <HeroSeamBand
          theme={theme}
          reducedMotion={reducedMotion}
          onJumpCaster={() => jumpTo('caster')}
        />

        <ArtifactPolarityBar
          activeTheme={theme}
          onSelect={handleSelectTheme}
          onCycleNext={handleCycleTheme}
        />

        <IntrusionSection theme={theme} reducedMotion={reducedMotion} />

        <VoidPortalTransition theme={theme} />

        <EditorialManifestoBand />

        <SpatialMorphBand
          id="shutter"
          variant="shutter"
          theme={theme}
          ariaLabel="14 vertical shutter columns shear open, center slice expands to swallow the screen, and folds into horizontal ledger strips"
          phases={[
            { p: 0.04, label: '01 Shear' },
            { p: 0.48, label: '02 Swallow' },
            { p: 0.96, label: '03 Ledger' },
          ]}
        />

        <SpatialMorphBand
          id="orbit"
          variant="orbit"
          theme={theme}
          ariaLabel="Monumental disc expands, tension wires slice it into 12 orbiting wedges, and tiles snap into a sparse orbit grid"
          phases={[
            { p: 0.04, label: '01 Disc' },
            { p: 0.46, label: '02 Slice' },
            { p: 0.96, label: '03 Orbit' },
          ]}
        />

        <SpatialMorphBand
          id="tunnel"
          variant="tunnel"
          theme={theme}
          ariaLabel="Colossal numeral 0 zooms past the viewport, flips polarity, and scatters into horizontal index rows"
          phases={[
            { p: 0.04, label: '01 Enter' },
            { p: 0.46, label: '02 Zoom' },
            { p: 0.96, label: '03 Index' },
          ]}
        />

        <BlueprintScrollReveal theme={theme} />

        <SevenAxesGallery theme={theme} reducedMotion={reducedMotion} />

        <RejectionFilmstrip theme={theme} />

        <PatagoniaQuarryBand theme={theme} reducedMotion={reducedMotion} />

        <GenomeCasterStudio
          genome={genome}
          onChangeJob={handleChangeJob}
          onChangeEnergy={handleChangeEnergy}
          onRoll={handleRoll}
        />

        <SkillDownloadSection />
      </main>

      <FooterStamp
        theme={theme}
        onTop={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
      />
    </div>
  );
}

export default App;
