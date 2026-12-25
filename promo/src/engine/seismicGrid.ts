import { hexWithAlpha } from './math3d';
import { drawCrosshair } from './hatching';
import type { ArtifactTheme } from '../data/genomePlates';

export class SeismicGridEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: ArtifactTheme;
  private width = 1200;
  private height = 800;
  private dpr = 1;
  private pointerX = -999;
  private pointerY = -999;
  private scheduled = false;
  private destroyed = false;

  constructor(canvas: HTMLCanvasElement, theme: ArtifactTheme) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.theme = theme;
    this.handleResize();
    window.addEventListener('resize', this.handleResize, { passive: true });
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
  }

  public setTheme(theme: ArtifactTheme): void {
    this.theme = theme;
    this.requestRender();
  }

  public destroy(): void {
    this.destroyed = true;
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
  }

  private requestRender(): void {
    if (this.scheduled || this.destroyed) return;
    this.scheduled = true;
    requestAnimationFrame(() => {
      this.scheduled = false;
      if (!this.destroyed) this.render();
    });
  }

  private handleResize = (): void => {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.requestRender();
  };

  private handlePointerMove = (e: PointerEvent): void => {
    this.pointerX = e.clientX;
    this.pointerY = e.clientY;
    this.requestRender();
  };

  private render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const step = this.width < 640 ? 110 : 180;
    const offsetX = Math.floor((this.width % step) * 0.5);
    const offsetY = Math.floor((this.height % step) * 0.5);
    const crossColor = hexWithAlpha(this.theme.ink, 0.08);
    const accent = this.theme.accent;

    // Batch ALL resting crosshairs in ONE single beginPath/stroke call!
    ctx.strokeStyle = crossColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const hotPts: Array<[number, number, number]> = [];
    for (let x = offsetX; x < this.width; x += step) {
      for (let y = offsetY; y < this.height; y += step) {
        const dist = Math.hypot(x - this.pointerX, y - this.pointerY);
        if (dist < 180) {
          hotPts.push([x, y, 1 - dist / 180]);
        } else {
          ctx.moveTo(x - 3, y);
          ctx.lineTo(x + 3, y);
          ctx.moveTo(x, y - 3);
          ctx.lineTo(x, y + 3);
        }
      }
    }
    ctx.stroke();

    for (const [x, y, proximity] of hotPts) {
      drawCrosshair(
        ctx,
        x,
        y,
        3.5 + proximity * 5,
        hexWithAlpha(accent, 0.25 + proximity * 0.55),
        1,
      );
    }

    if (this.pointerX > 0 && this.pointerY > 0) {
      ctx.strokeStyle = hexWithAlpha(accent, 0.35);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(this.pointerX, 0);
      ctx.lineTo(this.pointerX, 9);
      ctx.moveTo(0, this.pointerY);
      ctx.lineTo(9, this.pointerY);
      ctx.stroke();
    }
  }
}
