import { clamp, easeInOutCubic, easeOutQuart, hexWithAlpha, mixHex } from './math3d';
import { drawDraftingRuler } from './hatching';
import type { ArtifactTheme } from '../data/genomePlates';

export class TypeTunnelEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: ArtifactTheme;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private progress = 0;
  private destroyed = false;

  constructor(canvas: HTMLCanvasElement, theme: ArtifactTheme) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.theme = theme;
    this.handleResize();
    window.addEventListener('resize', this.handleResize, { passive: true });
    this.render();
  }

  public setTheme(theme: ArtifactTheme): void {
    this.theme = theme;
    this.render();
  }

  public setProgress(progress: number): void {
    const next = clamp(progress, 0, 1);
    if (Math.abs(next - this.progress) < 0.0002) return;
    this.progress = next;
    if (!this.destroyed) this.render();
  }

  public destroy(): void {
    this.destroyed = true;
    window.removeEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(300, rect.width || window.innerWidth);
    this.height = Math.max(420, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.render();
  };

  private render(): void {
    const ctx = this.ctx;
    const theme = this.theme;
    const w = this.width;
    const h = this.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const p = this.progress;

    const tunnelT = easeInOutCubic(clamp(p / 0.52, 0, 1));
    const wipeT = easeInOutCubic(clamp((p - 0.36) / 0.2, 0, 1));
    const rowsT = easeOutQuart(clamp((p - 0.44) / 0.56, 0, 1));

    // Smooth continuous polarity background blend (ZERO cut!)
    ctx.fillStyle = mixHex(theme.seamGround, theme.ground, wipeT);
    ctx.fillRect(0, 0, w, h);

    // Phase 1: Giant "0" smoothly zooms past camera and dissolves into circular wipe
    const glyphAlpha = 1 - easeInOutCubic(clamp((p - 0.40) / 0.16, 0, 1));
    if (glyphAlpha > 0.01) {
      const glyphScale = 1 + Math.pow(tunnelT, 2.0) * 12;
      const baseFont = Math.min(w, h) * 0.48;

      ctx.save();
      ctx.globalAlpha = glyphAlpha;
      ctx.translate(cx, cy);
      ctx.scale(glyphScale, glyphScale);
      ctx.font = `500 ${baseFont}px "Newsreader", Georgia, serif`;
      ctx.fillStyle = theme.ground;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('0', 0, baseFont * 0.04);

      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = Math.max(0.25, 1.4 / glyphScale);
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.lineTo(24, 0);
      ctx.moveTo(0, -24);
      ctx.lineTo(0, 24);
      ctx.stroke();
      ctx.restore();

      // Radial coordinate micro-ticks rushing outward smoothly
      const tickCount = 28;
      ctx.strokeStyle = hexWithAlpha(theme.accent, glyphAlpha * (0.3 + tunnelT * 0.4));
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2;
        const speedR = (tunnelT * 1.5 + (i % 5) * 0.21) % 1;
        const r0 = 28 + speedR * Math.hypot(w, h) * 0.52;
        const r1 = r0 + 10 + speedR * 22;
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      }
      ctx.stroke();
    }

    // Smooth solid iris wipe expanding from the counter center
    if (wipeT > 0.01 && wipeT < 0.99) {
      const wipeR = wipeT * Math.hypot(w, h) * 0.65;
      ctx.fillStyle = theme.ground;
      ctx.beginPath();
      ctx.arc(cx, cy, wipeR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Phase 2: Editorial index rows glide & fade cleanly into alignment (overlapping!)
    if (rowsT > 0.01) {
      const rows = [
        '01 · SPATIAL HOOK',
        '02 · SURFACE POLARITY',
        '03 · SIGNAL HAIRLINE',
        '04 · TYPE ARCHITECTURE',
        '05 · EDGE CHROME',
        '06 · MOTION PHYSICS',
        '07 · HUMAN MARGIN',
      ];
      const padLeft = w < 640 ? 28 : Math.max(64, w * 0.08);
      const padRight = w < 640 ? 28 : Math.max(112, w * 0.1);
      const usableW = w - padLeft - padRight;
      const startY = h * 0.22;
      const rowStep = (h * 0.56) / rows.length;

      rows.forEach((label, i) => {
        const dir = i % 2 === 0 ? -1 : 1;
        const localSettle = easeOutQuart(clamp((rowsT - i * 0.05) / 0.65, 0, 1));
        const scatterOffset = dir * (1 - localSettle) * w * 0.34;
        const ry = startY + i * rowStep;

        ctx.save();
        ctx.globalAlpha = localSettle;
        ctx.strokeStyle = i === 2 ? theme.accent : hexWithAlpha(theme.ink, 0.28);
        ctx.lineWidth = i === 2 ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(padLeft + scatterOffset, ry + rowStep * 0.65);
        ctx.lineTo(padLeft + usableW + scatterOffset, ry + rowStep * 0.65);
        ctx.stroke();

        ctx.font = `italic 400 ${Math.max(18, Math.min(34, Math.round(w * 0.025)))}px "Newsreader", Georgia, serif`;
        ctx.fillStyle = i === 2 ? theme.accent : theme.ink;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, padLeft + scatterOffset, ry + rowStep * 0.22);

        ctx.font = '500 12px "IBM Plex Mono", monospace';
        ctx.fillStyle = theme.muted;
        ctx.textAlign = 'right';
        ctx.fillText('→', padLeft + usableW - scatterOffset * 0.35, ry + rowStep * 0.22);
        ctx.restore();
      });
    }

    const rColor = mixHex(theme.seamInk, theme.ink, wipeT);
    drawDraftingRuler(
      ctx,
      28,
      h - 26,
      w - (w >= 780 ? 112 : 56),
      false,
      28,
      hexWithAlpha(rColor, 0.36),
      theme.accent,
      p,
    );

    const lbl = p < 0.46 ? '01 · NUMERAL TUNNEL' : p < 0.84 ? '02 · SCATTER' : '03 · INDEX ROWS';
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`[ ${lbl} · ${Math.round(p * 100)}% ]`, 28, h - 42);
  }
}
