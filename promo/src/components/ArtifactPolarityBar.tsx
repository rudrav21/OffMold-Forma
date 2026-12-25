import { ARTIFACT_THEMES, type ArtifactTheme } from '../data/genomePlates';

interface ArtifactPolarityBarProps {
  activeTheme: ArtifactTheme;
  onSelect: (theme: ArtifactTheme) => void;
  onCycleNext: () => void;
}

export function ArtifactPolarityBar({
  activeTheme,
  onSelect,
  onCycleNext,
}: ArtifactPolarityBarProps) {
  return (
    <div className="polarity-strip" role="region" aria-label="Artifact Polarity Themes">
      <div className="polarity-meta">
        <span className="polarity-label">
          [ {activeTheme.code}/{String(ARTIFACT_THEMES.length).padStart(2, '0')} · {activeTheme.material} ]
        </span>
        <button type="button" className="polarity-cycle-btn" onClick={onCycleNext}>
          [ P ] NEXT
        </button>
      </div>

      <div className="polarity-list">
        {ARTIFACT_THEMES.map((theme) => {
          const isActive = theme.id === activeTheme.id;
          return (
            <button
              key={theme.id}
              type="button"
              className={`polarity-btn${isActive ? ' is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onSelect(theme)}
            >
              <span
                className="polarity-swatch"
                style={{
                  backgroundColor: theme.ground,
                  borderColor: isActive ? theme.accent : 'var(--seam-hairline)',
                }}
                aria-hidden="true"
              >
                <span
                  className="polarity-swatch-dot"
                  style={{ backgroundColor: theme.accent }}
                />
              </span>
              <span>{theme.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
