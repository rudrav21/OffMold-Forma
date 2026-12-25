import type { ArtifactTheme } from '../data/genomePlates';
import { GITHUB_URL } from '../data/links';

interface FooterStampProps {
  theme: ArtifactTheme;
  onTop: () => void;
}

export function FooterStamp({ theme, onTop }: FooterStampProps) {
  return (
    <footer className="forma-footer">
      <button type="button" className="footer-stamp" onClick={onTop} aria-label="Scroll to top">
        offmold
        <em>
          forma<span style={{ color: theme.accent }}>.</span>
        </em>
      </button>

      <div className="footer-meta">
        <span>[ {theme.latitude} · {theme.material} ]</span>
        <span>[ 17 KEPT · 04 SKIPPED · 14 PALETTES · 0 GRADIENTS ]</span>
        <span>
          [ ESC TOP · R ROLL · P PALETTE ·{' '}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{ borderBottom: '1px solid currentColor' }}
          >
            GITHUB ↗
          </a>{' '}
          ]
        </span>
      </div>
    </footer>
  );
}
