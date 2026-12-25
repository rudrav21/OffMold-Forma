import {
  ARCHIVE_SPECIMENS,
  type ArchiveSpecimen,
  type ArtifactTheme,
} from '../data/genomePlates';
import { clamp, hexWithAlpha, lerp } from './math3d';
import { drawCrosshair, drawDraftingRuler, drawPolygonHatching } from './hatching';

export class RejectionFilmstripEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: ArtifactTheme;
  private width = 1200;
  private height = 380;
  private dpr = 1;
  private activeIdx = 1;
  private widths: number[];
  private heights: number[];
  private rafId = 0;
  private destroyed = false;
  private visible = false;
  private needsDraw = true;
  private observer: IntersectionObserver | null = null;
  private onActiveChange?: (specimen: ArchiveSpecimen) => void;

  constructor(
    canvas: HTMLCanvasElement,
    theme: ArtifactTheme,
    onActiveChange?: (specimen: ArchiveSpecimen) => void,
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.theme = theme;
    this.onActiveChange = onActiveChange;
    this.widths = ARCHIVE_SPECIMENS.map((_, i) => (i === this.activeIdx ? 3.2 : 1));
    this.heights = ARCHIVE_SPECIMENS.map((_, i) => (i === this.activeIdx ? 1 : 0.45));
    this.handleResize();
    this.bindEvents();
    this.rafId = requestAnimationFrame(this.tick);
  }

  public setTheme(theme: ArtifactTheme): void {
    this.theme = theme;
    this.needsDraw = true;
    this.kick();
  }

  public setActiveIndex(idx: number): void {
    const clamped = clamp(idx, 0, ARCHIVE_SPECIMENS.length - 1);
    if (clamped !== this.activeIdx) {
      this.activeIdx = clamped;
      this.needsDraw = true;
      this.onActiveChange?.(ARCHIVE_SPECIMENS[clamped]);
      this.kick();
    }
  }

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.observer?.disconnect();
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('click', this.handleClick);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize, { passive: true });
    this.canvas.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    this.canvas.addEventListener('click', this.handleClick);
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          this.visible = entries[0]?.isIntersecting ?? false;
          if (this.visible) {
            this.needsDraw = true;
            this.kick();
          }
        },
        { threshold: 0.02 },
      );
      this.observer.observe(this.canvas);
    } else {
      this.visible = true;
    }
  }

  private kick(): void {
    if (!this.rafId && !this.destroyed) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private handleResize = (): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(300, rect.width || window.innerWidth);
    this.height = Math.max(240, rect.height || 360);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.needsDraw = true;
    this.kick();
  };

  private pickIndexFromClientX(clientX: number): number {
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const totalWeight = this.widths.reduce((a, b) => a + b, 0);
    const padX = 24;
    const usableW = this.width - padX * 2;
    let cursor = padX;
    for (let i = 0; i < ARCHIVE_SPECIMENS.length; i++) {
      const w = (this.widths[i] / totalWeight) * usableW;
      if (px >= cursor && px <= cursor + w) return i;
      cursor += w;
    }
    return px < padX ? 0 : ARCHIVE_SPECIMENS.length - 1;
  }

  private handlePointerMove = (e: PointerEvent): void => {
    this.setActiveIndex(this.pickIndexFromClientX(e.clientX));
  };

  private handleClick = (e: MouseEvent): void => {
    this.setActiveIndex(this.pickIndexFromClientX(e.clientX));
  };

  private tick = (): void => {
    this.rafId = 0;
    if (this.destroyed || !this.visible) return;
    let moving = false;
    for (let i = 0; i < ARCHIVE_SPECIMENS.length; i++) {
      const isAct = i === this.activeIdx;
      const dist = Math.abs(i - this.activeIdx);
      const targetW = isAct ? (this.width < 640 ? 4.4 : 5.4) : dist === 1 ? 1.55 : 0.9;
      const targetH = isAct ? 1.0 : dist === 1 ? 0.68 : 0.42 + (i % 3) * 0.06;
      const nw = lerp(this.widths[i], targetW, 0.22);
      const nh = lerp(this.heights[i], targetH, 0.22);
      if (Math.abs(nw - this.widths[i]) > 0.004 || Math.abs(nh - this.heights[i]) > 0.004) {
        moving = true;
      }
      this.widths[i] = Math.abs(targetW - nw) <= 0.004 ? targetW : nw;
      this.heights[i] = Math.abs(targetH - nh) <= 0.004 ? targetH : nh;
    }
    if (moving || this.needsDraw) {
      this.render();
      this.needsDraw = false;
    }
    if (moving) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  private render(): void {
    const ctx = this.ctx;
    const theme = this.theme;
    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, 0, this.width, this.height);

    const padX = 24;
    const usableW = this.width - padX * 2;
    const baselineY = this.height - 54;
    const maxH = this.height - 102;
    const totalW = this.widths.reduce((a, b) => a + b, 0);

    // Top tick ruler synced to active specimen
    drawDraftingRuler(
      ctx,
      padX,
      24,
      usableW,
      false,
      ARCHIVE_SPECIMENS.length - 1,
      hexWithAlpha(theme.ink, 0.3),
      theme.accent,
      this.activeIdx / (ARCHIVE_SPECIMENS.length - 1),
    );

    let x = padX;
    for (let i = 0; i < ARCHIVE_SPECIMENS.length; i++) {
      const spec = ARCHIVE_SPECIMENS[i];
      const w = (this.widths[i] / totalW) * usableW;
      const colW = Math.max(3, w - 4);
      const colH = maxH * this.heights[i];
      const y = baselineY - colH;
      const isAct = i === this.activeIdx;
      const isSkipped = spec.status === 'skipped';

      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, colW, colH);
      ctx.clip();

      if (isAct) {
        ctx.fillStyle = spec.matte;
      } else {
        ctx.fillStyle = isSkipped
          ? hexWithAlpha(theme.accent, 0.11)
          : hexWithAlpha(theme.ink, 0.08 + (i % 3) * 0.03);
      }
      ctx.fillRect(x, y, colW, colH);

      // Draw crisp miniature blueprint schematic inside active & neighbor slices
      if (colW > 18) {
        this.drawSpecimenGlyph(ctx, x, y, colW, colH, spec, isAct, theme);
      }

      // Vertical hatching on skipped columns
      if (isSkipped) {
        drawPolygonHatching(
          ctx,
          [
            { x, y },
            { x: x + colW, y },
            { x: x + colW, y: y + colH },
            { x, y: y + colH },
          ],
          {
            stroke: hexWithAlpha(theme.accent, isAct ? 0.55 : 0.3),
            angleDeg: 45,
            spacing: 7,
            lineWidth: 1,
            seed: 900 + i,
          },
        );
      }
      ctx.restore();

      // Sharp 0px outline
      ctx.strokeStyle = isAct
        ? theme.accent
        : isSkipped
          ? hexWithAlpha(theme.accent, 0.45)
          : hexWithAlpha(theme.ink, 0.22);
      ctx.lineWidth = isAct ? 1.25 : 1;
      ctx.strokeRect(x, y, colW, colH);

      // Small index stamp under baseline
      if (isAct || (this.width >= 760 && i % 2 === 0)) {
        ctx.font = '500 9px "IBM Plex Mono", monospace';
        ctx.fillStyle = isAct ? theme.accent : isSkipped ? hexWithAlpha(theme.accent, 0.72) : theme.muted;
        ctx.textAlign = 'center';
        ctx.fillText(spec.code, x + colW * 0.5, baselineY + 14);
      }

      x += w;
    }

    // Bottom horizontal baseline rule
    ctx.strokeStyle = hexWithAlpha(theme.ink, 0.26);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, baselineY);
    ctx.lineTo(this.width - padX, baselineY);
    ctx.stroke();

    // Active summary telemetry on lower seam
    const active = ARCHIVE_SPECIMENS[this.activeIdx];
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = active.status === 'skipped' ? theme.accent : theme.ink;
    ctx.textAlign = 'left';
    if (this.width >= 680) {
      ctx.fillText(
        `[ ${active.code} · ${active.label.toUpperCase()} · ${active.status.toUpperCase()} ]`,
        padX,
        this.height - 16,
      );
      ctx.fillStyle = theme.muted;
      ctx.textAlign = 'right';
      ctx.fillText(
        `[ ${active.hook.toUpperCase()} · ${(active.ratio * 100).toFixed(0)}% SIGNAL ]`,
        this.width - padX,
        this.height - 16,
      );
    } else {
      ctx.fillText(
        `[ ${active.code} · ${active.label.toUpperCase()} · ${(active.ratio * 100).toFixed(0)}% ]`,
        padX,
        this.height - 16,
      );
    }
  }

  private drawSpecimenGlyph(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    spec: ArchiveSpecimen,
    isAct: boolean,
    theme: ArtifactTheme,
  ): void {
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    const fg = isAct ? spec.ink : hexWithAlpha(theme.ink, 0.45);
    const ac = isAct ? spec.accent : theme.accent;

    ctx.save();
    ctx.strokeStyle = fg;
    ctx.fillStyle = fg;
    ctx.lineWidth = 1.1;

    switch (spec.pattern) {
      case 'ribbon': {
        ctx.strokeStyle = ac;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x + 6, cy + h * 0.2);
        ctx.bezierCurveTo(x + w * 0.3, y + h * 0.2, x + w * 0.7, y + h * 0.8, x + w - 6, cy - h * 0.2);
        ctx.stroke();
        break;
      }
      case 'seam': {
        ctx.fillStyle = ac;
        ctx.fillRect(x, cy, w, 1.5);
        ctx.fillStyle = fg;
        ctx.fillRect(cx - w * 0.24, cy - h * 0.2, w * 0.48, h * 0.4);
        break;
      }
      case 'shadow': {
        ctx.fillStyle = hexWithAlpha(ac, 0.5);
        ctx.fillRect(cx - 12, cy - 18, 36, 46);
        ctx.fillStyle = fg;
        ctx.fillRect(cx - 22, cy - 28, 36, 46);
        break;
      }
      case 'slit': {
        for (let k = -2; k <= 2; k++) {
          const bw = k === 0 ? w * 0.24 : w * 0.06;
          const bh = k === 0 ? h * 0.56 : h * 0.28;
          ctx.fillStyle = k === 0 ? ac : fg;
          ctx.fillRect(cx + k * w * 0.14 - bw * 0.5, cy - bh * 0.5, bw, bh);
        }
        break;
      }
      case 'crosshair': {
        drawCrosshair(ctx, cx, cy, Math.min(w, h) * 0.24, ac, 1.25);
        drawCrosshair(ctx, x + w * 0.22, y + h * 0.22, 5, fg);
        drawCrosshair(ctx, x + w * 0.78, y + h * 0.78, 5, fg);
        break;
      }
      case 'dots': {
        const g = Math.max(8, Math.min(16, w * 0.12));
        for (let gx = x + g; gx < x + w - 4; gx += g) {
          for (let gy = y + g; gy < y + h - 4; gy += g) {
            ctx.fillStyle = Math.hypot(gx - cx, gy - cy) < w * 0.16 ? ac : fg;
            ctx.fillRect(gx, gy, 2, 2);
          }
        }
        break;
      }
      case 'graph': {
        ctx.strokeStyle = hexWithAlpha(fg, 0.22);
        for (let gx = x + 12; gx < x + w; gx += 12) {
          ctx.beginPath();
          ctx.moveTo(gx, y);
          ctx.lineTo(gx, y + h);
          ctx.stroke();
        }
        ctx.fillStyle = fg;
        ctx.fillRect(cx - w * 0.2, cy - h * 0.12, w * 0.4, h * 0.24);
        break;
      }
      case 'slop-gimmick':
      case 'slop-chaos':
      case 'slop-formula':
      case 'slop-stall': {
        ctx.strokeStyle = ac;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + 12);
        ctx.lineTo(x + w - 12, y + h - 12);
        ctx.moveTo(x + w - 12, y + 12);
        ctx.lineTo(x + 12, y + h - 12);
        ctx.stroke();
        break;
      }
      default: {
        ctx.fillStyle = ac;
        ctx.fillRect(cx - w * 0.18, cy - h * 0.14, w * 0.36, h * 0.28);
        ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
        break;
      }
    }

    if (isAct && w > 120) {
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = spec.ink;
      ctx.textAlign = 'left';
      ctx.fillText(spec.status === 'kept' ? 'KEPT' : 'REJECTED', x + 12, y + 20);
      ctx.font = '400 22px "Newsreader", Georgia, serif';
      ctx.fillText(spec.label, x + 12, y + h - 16);
    }

    ctx.restore();
  }
}
