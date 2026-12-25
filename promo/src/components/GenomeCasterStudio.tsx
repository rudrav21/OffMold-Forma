import { useEffect, useRef, useState } from 'react';
import {
  findOption,
  type EnergyKind,
  type JobKind,
  type RolledGenome,
} from '../data/genomePlates';
import { renderSpecimenPoster } from '../engine/posterEngine';

interface GenomeCasterStudioProps {
  genome: RolledGenome;
  onChangeJob: (job: JobKind) => void;
  onChangeEnergy: (energy: EnergyKind) => void;
  onRoll: () => void;
}

const JOBS: JobKind[] = ['showcase', 'portfolio', 'product', 'editorial', 'utility'];
const ENERGIES: EnergyKind[] = ['sharp', 'quiet', 'playful', 'atmospheric'];

export function GenomeCasterStudio({
  genome,
  onChangeJob,
  onChangeEnergy,
  onRoll,
}: GenomeCasterStudioProps) {
  const posterRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const canvas = posterRef.current;
    if (!canvas) return;
    renderSpecimenPoster(canvas, genome, 2);
  }, [genome]);

  const cliCmd = `python3 scripts/seed_forma.py --job ${genome.job} --energy ${genome.energy} --keep "spatial_hook=${genome.spatial_hook}" --keep "surface_polarity=${genome.surface_polarity}" --arche-pinch`;

  const handleDownload = () => {
    const offscreen = document.createElement('canvas');
    renderSpecimenPoster(offscreen, genome, 2);
    const link = document.createElement('a');
    link.download = `offmold-forma-seed-${genome.seed}.png`;
    link.href = offscreen.toDataURL('image/png');
    link.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cliCmd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const ledger: Array<[string, string]> = [
    ['01 · HOOK', findOption('spatial_hook', genome.spatial_hook).short],
    ['02 · POLARITY', findOption('surface_polarity', genome.surface_polarity).short],
    ['03 · SIGNAL', findOption('accent_strategy', genome.accent_strategy).short],
    ['04 · TYPE', findOption('type_system', genome.type_system).short],
    ['05 · CHROME', findOption('edge_chrome', genome.edge_chrome).short],
    ['06 · MOTION', findOption('motion_signature', genome.motion_signature).short],
    ['07 · MARGIN', findOption('human_margin_detail', genome.human_margin_detail).short],
  ];

  return (
    <section id="caster" className="caster-section">
      <header className="section-header">
        <div>
          <span className="section-kicker">[ 05 · LIVE GENOME CASTER ]</span>
          <h2 className="section-title">
            Cast <em>Specimen.</em>
          </h2>
        </div>
        <span className="section-counter">[ SEED {genome.seed} ]</span>
      </header>

      <div className="caster-layout">
        <div className="caster-controls-col">
          <div className="caster-group">
            <span className="caster-group-label">[ JOB ]</span>
            <div className="caster-row">
              {JOBS.map((j) => (
                <button
                  key={j}
                  type="button"
                  className={`caster-choice${genome.job === j ? ' is-active' : ''}`}
                  onClick={() => onChangeJob(j)}
                >
                  {j}
                </button>
              ))}
            </div>
          </div>

          <div className="caster-group">
            <span className="caster-group-label">[ ENERGY ]</span>
            <div className="caster-row">
              {ENERGIES.map((e) => (
                <button
                  key={e}
                  type="button"
                  className={`caster-choice${genome.energy === e ? ' is-active' : ''}`}
                  onClick={() => onChangeEnergy(e)}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div className="caster-ledger">
            {ledger.map(([k, v]) => (
              <div key={k} className="caster-ledger-row">
                <span className="caster-ledger-key">{k}</span>
                <span className="caster-ledger-val">{v}</span>
              </div>
            ))}
          </div>

          <div className="caster-actions">
            <button type="button" className="caster-primary-btn" onClick={onRoll}>
              Roll Genome [ R ]
            </button>
            <button type="button" className="caster-secondary-btn" onClick={handleDownload}>
              Export PNG Poster
            </button>
            <button type="button" className="caster-secondary-btn" onClick={handleCopy}>
              {copied ? 'Copied CLI' : 'Copy CLI Seed'}
            </button>
          </div>

          <code className="caster-cli-line">{cliCmd}</code>
        </div>

        <div className="poster-frame">
          <canvas
            ref={posterRef}
            className="poster-canvas"
            aria-label="Live generated offmold-forma specimen poster"
          />
          <div className="poster-caption">
            <span>[ 1080 × 1440 PNG ]</span>
            <span>[ 0PX · FLAT MATTE ]</span>
          </div>
        </div>
      </div>
    </section>
  );
}
