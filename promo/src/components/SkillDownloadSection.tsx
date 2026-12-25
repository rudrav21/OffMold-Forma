import { useState } from 'react';
import { GITHUB_URL } from '../data/links';
import { tactileAudio } from '../engine/tactileAudio';

const ZIP_URL = `${GITHUB_URL}/archive/refs/heads/main.zip`;
const CLONE_CMD = `git clone ${GITHUB_URL}.git ~/.gemini/config/skills/offmold-forma`;
const WIN_CMD = `git clone ${GITHUB_URL}.git "$env:USERPROFILE\\.gemini\\config\\skills\\offmold-forma"`;
const AGENT_PROMPT = `Install the offmold-forma skill from ${GITHUB_URL} into my skills directory (offmold-forma), verify SKILL.md and scripts/seed_forma.py exist, and confirm it is ready to use via /offmold-forma.`;

const MANIFEST_FILES: Array<{ path: string; role: string; size: string }> = [
  { path: 'SKILL.md', role: 'Core workflow, 5-step lock & anti-slop laws', size: '7.8 KB' },
  { path: 'genome.json', role: '7-axis clash-checked DNA (43 inspected sites)', size: '17.6 KB' },
  { path: 'references/what-feels-good.md', role: 'Field guide: space, scale, polarity & motion', size: '7.9 KB' },
  { path: 'scripts/seed_forma.py', role: 'Smart Genome Randomizer (--job / --energy)', size: '8.4 KB' },
  { path: 'scripts/check.py', role: 'SVG lint & render contrast/clipping verifier', size: '22.7 KB' },
  { path: 'visuals.md', role: 'Physical method marks & hand-in-geometry rules', size: '6.7 KB' },
];

type CopyKey = 'clone' | 'win' | 'prompt';

export function SkillDownloadSection() {
  const [copied, setCopied] = useState<CopyKey | null>(null);
  const [platform, setPlatform] = useState<'unix' | 'win'>('win');

  const copyText = async (key: CopyKey, text: string) => {
    tactileAudio.playStamp();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      setCopied(null);
    }
  };

  return (
    <section id="download" className="download-section">
      <header className="download-head">
        <div>
          <span className="section-kicker">[ X · INSTALL & DOWNLOAD ]</span>
          <h2 className="download-title">
            Install <em>Forma.</em>
          </h2>
        </div>

        <div className="download-cta-cluster">
          <a
            href={ZIP_URL}
            className="download-primary-btn"
            onClick={() => tactileAudio.playStamp()}
          >
            Download Skill ZIP ↓
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="download-secondary-btn"
          >
            View Repository ↗
          </a>
        </div>
      </header>

      <div className="download-grid">
        <div className="download-install-col">
          <div className="download-block">
            <div className="download-block-head">
              <span className="caster-group-label">[ 01 · ONE-COMMAND CLONE ]</span>
              <div className="download-os-toggle">
                <button
                  type="button"
                  className={`hairline-action${platform === 'win' ? ' is-active' : ''}`}
                  onClick={() => {
                    setPlatform('win');
                    tactileAudio.playDetent(720);
                  }}
                >
                  PowerShell
                </button>
                <button
                  type="button"
                  className={`hairline-action${platform === 'unix' ? ' is-active' : ''}`}
                  onClick={() => {
                    setPlatform('unix');
                    tactileAudio.playDetent(720);
                  }}
                >
                  macOS / Linux
                </button>
              </div>
            </div>

            <div className="download-code-row">
              <code className="download-code">
                {platform === 'win' ? WIN_CMD : CLONE_CMD}
              </code>
              <button
                type="button"
                className="hairline-action download-copy-btn"
                onClick={() =>
                  copyText(
                    platform === 'win' ? 'win' : 'clone',
                    platform === 'win' ? WIN_CMD : CLONE_CMD,
                  )
                }
              >
                {copied === (platform === 'win' ? 'win' : 'clone') ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="download-block">
            <div className="download-block-head">
              <span className="caster-group-label">[ 02 · PASTE INTO YOUR AI AGENT ]</span>
              <button
                type="button"
                className="hairline-action"
                onClick={() => copyText('prompt', AGENT_PROMPT)}
              >
                {copied === 'prompt' ? 'Prompt Copied' : 'Copy Prompt'}
              </button>
            </div>
            <p className="download-prompt-text">{AGENT_PROMPT}</p>
          </div>

          <div className="download-block">
            <span className="caster-group-label">[ 03 · TRIGGER ]</span>
            <p className="download-trigger-line">
              Run <code>/offmold-forma</code> or roll directly with{' '}
              <code>python3 scripts/seed_forma.py --job showcase --energy sharp --arche-pinch</code>
            </p>
          </div>
        </div>

        <div className="download-manifest-col">
          <div className="download-manifest-head">
            <span className="caster-group-label">[ PACKAGE MANIFEST · v2.0 ]</span>
            <span className="caster-group-label">[ 06 CORE FILES ]</span>
          </div>
          <div className="download-manifest-list">
            {MANIFEST_FILES.map((file) => (
              <div key={file.path} className="download-manifest-row">
                <div>
                  <code className="download-file-path">{file.path}</code>
                  <span className="download-file-role">{file.role}</span>
                </div>
                <span className="download-file-size">{file.size}</span>
              </div>
            ))}
          </div>
          <div className="download-works-with">
            <span className="caster-group-label">[ COMPATIBLE WITH ]</span>
            <span className="download-compat-line">
              Antigravity · Claude Code · Codex · Cursor · Open-canvas Vite / Next.js
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
