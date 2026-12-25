import type { ArtifactTheme } from '../data/genomePlates';
import { GITHUB_URL } from '../data/links';

interface MarginChromeProps {
  activeSection: string;
  theme: ArtifactTheme;
  sfxOn: boolean;
  onToggleSfx: () => void;
  onRoll: () => void;
  onJump: (id: string) => void;
}

export function MarginChrome({
  theme,
  sfxOn,
  onToggleSfx,
  onRoll,
}: MarginChromeProps) {
  return (
    <div className="margin-status">
      <span>[ {theme.code} · {theme.label.toUpperCase()} ]</span>
      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="margin-status-btn"
      >
        [ GITHUB ↗ ]
      </a>
      <button
        type="button"
        className="margin-status-btn"
        aria-pressed={sfxOn}
        onClick={onToggleSfx}
      >
        [ SFX {sfxOn ? 'ON' : 'OFF'} ]
      </button>
      <button type="button" className="margin-status-btn" onClick={onRoll}>
        [ R ] ROLL
      </button>
    </div>
  );
}
