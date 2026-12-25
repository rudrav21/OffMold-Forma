import { clamp, easeInOutCubic, easeOutQuart, hexWithAlpha, lerp, mixHex } from './math3d';
import { drawDraftingRuler, drawPolygonHatching } from './hatching';
import type { ArtifactTheme } from '../data/genomePlates';

export class SlitShutterEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: ArtifactTheme;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private progress = 0;
  private destroyed = false;
  private count = 14;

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

    const shearT = easeInOutCubic(clamp(p / 0.44, 0, 1));
    const swellT = easeOutQuart(clamp((p - 0.30) / 0.36, 0, 1));
    const ledgerT = easeInOutCubic(clamp((p - 0.62) / 0.38, 0, 1));

    // Continuous base background blend
    ctx.fillStyle = mixHex(theme.seamGround, theme.ground, clamp(ledgerT * 1.4, 0, 1));
    ctx.fillRect(0, 0, w, h);

    // Smooth cross-fading serif behind shutter
    const titleSize = Math.max(54, Math.min(168, Math.round(w * 0.13)));
    ctx.font = `italic 400 ${titleSize}px "Newsreader", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const bgTitleAlpha = 1 - clamp(swellT * 1.4, 0, 1);
    if (bgTitleAlpha > 0.01) {
      ctx.fillStyle = hexWithAlpha(theme.seamInk, bgTitleAlpha);
      ctx.fillText('OPEN', cx, cy);
    }

    // Continuous blade pass (smoothly fades out as horizontal ledger emerges!)
    const bladeAlpha = 1 - easeInOutCubic(clamp((p - 0.60) / 0.14, 0, 1));
    if (bladeAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = bladeAlpha;
      const colW = w / this.count;
      const centerIdx = Math.floor(this.count * 0.5);

      for (let i = 0; i < this.count; i++) {
        const isCenter = i === centerIdx;
        const dir = i % 2 === 0 ? -1 : 1;
        const stagger = Math.abs(i - centerIdx) * 0.035;
        const localShear = clamp((shearT - stagger) / (1 - stagger), 0, 1);

        if (isCenter) {
          const cw = lerp(colW + 1, w + 4, swellT);
          const x = cx - cw * 0.5;
          // Smooth color transition from crimson accent -> solid ground (NO pop!)
          const colorMix = easeInOutCubic(clamp((swellT - 0.25) / 0.48, 0, 1));
          ctx.fillStyle = mixHex(theme.accent, theme.ground, colorMix);
          ctx.fillRect(x, 0, cw, h);

          if (swellT > 0.08) {
            const lineA = clamp((swellT - 0.08) / 0.25, 0, 1);
            ctx.strokeStyle = hexWithAlpha(theme.accent, lineA);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x, cy);
            ctx.lineTo(x + cw, cy);
            ctx.stroke();

            // Smooth cross-fade SPLIT -> STRATA inside the expanding blade
            ctx.font = `400 ${titleSize}px "Newsreader", Georgia, serif`;
            const sMix = easeInOutCubic(clamp((swellT - 0.42) / 0.3, 0, 1));
            ctx.fillStyle = hexWithAlpha(theme.ink, (1 - sMix) * lineA);
            ctx.fillText('SPLIT', cx, cy);
            ctx.fillStyle = hexWithAlpha(theme.ink, sMix * lineA);
            ctx.fillText('STRATA', cx, cy);
          }
        } else {
          const slideY = dir * localShear * (h * 1.06);
          const x = i * colW;
          ctx.fillStyle = i % 3 === 0 ? theme.brickSide : theme.ground;
          ctx.fillRect(x, slideY, colW + 1, h);

          if (i % 4 === 0) {
            drawPolygonHatching(
              ctx,
              [
                { x, y: slideY },
                { x: x + colW, y: slideY },
                { x: x + colW, y: slideY + h },
                { x, y: slideY + h },
              ],
              { stroke: hexWithAlpha(theme.ink, 0.14), angleDeg: -42, spacing: 8, lineWidth: 1 },
            );
          }

          ctx.strokeStyle = hexWithAlpha(theme.ink, 0.25);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, slideY);
          ctx.lineTo(x, slideY + h);
          ctx.stroke();

          // Travelling shutter-glint micro-bead along seam
          const beadY = (i * 83 + shearT * h * 1.4) % h;
          ctx.fillStyle = i % 3 === 0 ? theme.accent : hexWithAlpha(theme.ink, 0.55);
          ctx.fillRect(x - 1, slideY + beadY, 3, 12);
        }
      }
      ctx.restore();
    }

    // Continuous ledger formation (starts cleanly at full width, ALWAYS crisp & visible!)
    if (ledgerT > 0.01) {
      const bandH = h / this.count;
      const rightPad = w >= 780 ? 112 : 28;
      const fullW = w - 48 - rightPad;

      ctx.save();
      ctx.globalAlpha = 1;
      for (let i = 0; i < this.count; i++) {
        const y = i * bandH;
        const targetRatio = Math.sin((i / (this.count - 1)) * Math.PI) * 0.32 + 0.68;
        const curRatio = lerp(1, targetRatio, easeOutQuart(ledgerT));
        const bw = fullW * curRatio;
        const padV = lerp(1, 6, ledgerT);

        ctx.fillStyle =
          i === 6
            ? mixHex(theme.brickFront, theme.accent, ledgerT)
            : hexWithAlpha(theme.ink, 0.08 + (i % 2 === 0 ? 0.14 : 0.06));
        ctx.fillRect(48, y + padV, bw, Math.max(6, bandH - padV * 2));

        ctx.strokeStyle = hexWithAlpha(theme.ink, 0.32);
        ctx.beginPath();
        ctx.moveTo(48, y);
        ctx.lineTo(w - rightPad, y);
        ctx.stroke();

        if (i % 2 === 0 && w >= 640) {
          ctx.font = '500 9.5px "IBM Plex Mono", monospace';
          ctx.fillStyle = hexWithAlpha(i === 6 ? '#fffef2' : theme.muted, 0.45 + ledgerT * 0.55);
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(`[ SLICE ${String(i + 1).padStart(2, '0')} · ALIGNED ]`, 58, y + bandH * 0.5);
        }
      }
      ctx.restore();
    }

    const rulerInk = mixHex(theme.ink, theme.ink, p);
    drawDraftingRuler(
      ctx,
      28,
      h - 26,
      w - (w >= 780 ? 112 : 56),
      false,
      28,
      hexWithAlpha(rulerInk, 0.38),
      theme.accent,
      p,
    );

    const lbl = p < 0.36 ? '01 · SHEAR SHUTTER' : p < 0.68 ? '02 · CENTER SWALLOW' : '03 · REFORM LEDGER';
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`[ ${lbl} · ${Math.round(p * 100)}% ]`, 28, h - 42);
  }
}
