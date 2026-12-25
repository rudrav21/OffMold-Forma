import {
  clamp,
  fbm2D,
  hexWithAlpha,
  lerp,
  mulberry32,
} from './math3d';
import {
  drawDraftingRuler,
  drawRegistrationTarget,
} from './hatching';
import type { ArtifactTheme } from '../data/genomePlates';

interface ContourSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  major: boolean;
}

export class PatagoniaContoursEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cacheCanvas: HTMLCanvasElement;
  private cacheCtx: CanvasRenderingContext2D | null;
  private cacheDirty = true;

  private theme: ArtifactTheme;
  private width = 1200;
  private height = 420;
  private dpr = 1;
  private pointerY = 0.52;
  private pointerX = 0.5;
  private smoothY = 0.52;
  private smoothX = 0.5;
  private seed = 5172;
  private cols = 58;
  private rows = 26;
  private field: Float32Array = new Float32Array(0);
  private segments: ContourSegment[] = [];
  private faultLine: Array<{ x: number; y: number }> = [];
  private rafId = 0;
  private destroyed = false;
  private visible = false;
  private observer: IntersectionObserver | null = null;
  private reducedMotion = false;
  private elapsed = 0;
  private lastTime = 0;

  constructor(canvas: HTMLCanvasElement, theme: ArtifactTheme, reducedMotion = false) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.cacheCanvas = document.createElement('canvas');
    this.cacheCtx = this.cacheCanvas.getContext('2d');
    this.theme = theme;
    this.reducedMotion = reducedMotion;
    this.handleResize();
    this.rebuildField(this.seed);
    this.bindEvents();
    this.lastTime = performance.now();
    this.render();
    this.rafId = requestAnimationFrame(this.tick);
  }

  public setTheme(theme: ArtifactTheme): void {
    this.theme = theme;
    this.cacheDirty = true;
    this.render();
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
  }

  public reseed(seed: number): void {
    this.seed = seed;
    this.rebuildField(seed);
    this.cacheDirty = true;
    this.render();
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
            this.lastTime = performance.now();
            this.render();
          }
        },
        { threshold: 0.02 },
      );
      this.observer.observe(this.canvas);
    } else {
      this.visible = true;
    }
  }

  private handleResize = (): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(300, rect.width || window.innerWidth);
    this.height = Math.max(260, rect.height || 380);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.cacheCanvas.width = this.canvas.width;
    this.cacheCanvas.height = this.canvas.height;
    this.cacheCtx?.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.cacheDirty = true;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerX = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0.05, 0.95);
    this.pointerY = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0.14, 0.84);
  };

  private handleClick = (): void => {
    this.reseed(this.seed + 137);
  };

  private rebuildField(seed: number): void {
    const cols = this.cols;
    const rows = this.rows;
    this.field = new Float32Array((cols + 1) * (rows + 1));

    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const u = i / cols;
        const v = j / rows;
        const noise = fbm2D(u * 4.2, v * 2.1, 4, seed);
        const ridge =
          Math.exp(-Math.pow((u - 0.56) * 2.4, 2) - Math.pow((v - 0.44) * 2.9, 2)) * 0.52;
        const basin =
          -Math.exp(-Math.pow((u - 0.24) * 3.1, 2) - Math.pow((v - 0.58) * 3.2, 2)) * 0.28;
        this.field[j * (cols + 1) + i] = clamp(noise * 0.82 + ridge + basin, 0, 1);
      }
    }

    this.segments = [];
    const levels = 11;
    const getVal = (ci: number, rj: number): number => this.field[rj * (cols + 1) + ci];

    for (let l = 1; l < levels; l++) {
      const iso = l / levels;
      const major = l % 3 === 0;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const v0 = getVal(i, j);
          const v1 = getVal(i + 1, j);
          const v2 = getVal(i + 1, j + 1);
          const v3 = getVal(i, j + 1);

          let mask = 0;
          if (v0 >= iso) mask |= 8;
          if (v1 >= iso) mask |= 4;
          if (v2 >= iso) mask |= 2;
          if (v3 >= iso) mask |= 1;
          if (mask === 0 || mask === 15) continue;

          const interp = (a: number, b: number) => {
            const denom = b - a;
            if (Math.abs(denom) < 1e-6) return 0.5;
            return clamp((iso - a) / denom, 0, 1);
          };

          const top = { x: i + interp(v0, v1), y: j };
          const right = { x: i + 1, y: j + interp(v1, v2) };
          const bottom = { x: i + interp(v3, v2), y: j + 1 };
          const left = { x: i, y: j + interp(v0, v3) };

          const pushSeg = (a: { x: number; y: number }, b: { x: number; y: number }) => {
            this.segments.push({
              x1: a.x / cols,
              y1: a.y / rows,
              x2: b.x / cols,
              y2: b.y / rows,
              major,
            });
          };

          switch (mask) {
            case 1:
            case 14:
              pushSeg(left, bottom);
              break;
            case 2:
            case 13:
              pushSeg(bottom, right);
              break;
            case 3:
            case 12:
              pushSeg(left, right);
              break;
            case 4:
            case 11:
              pushSeg(top, right);
              break;
            case 5:
              pushSeg(left, top);
              pushSeg(bottom, right);
              break;
            case 6:
            case 9:
              pushSeg(top, bottom);
              break;
            case 7:
            case 8:
              pushSeg(left, top);
              break;
            case 10:
              pushSeg(left, bottom);
              pushSeg(top, right);
              break;
          }
        }
      }
    }

    const rand = mulberry32(seed + 19);
    this.faultLine = [];
    for (let s = 0; s <= 16; s++) {
      const t = s / 16;
      this.faultLine.push({
        x: clamp(0.18 + t * 0.66 + (rand() - 0.5) * 0.045, 0.04, 0.96),
        y: t,
      });
    }
    this.cacheDirty = true;
  }

  private rebuildStaticCache(): void {
    const ctx = this.cacheCtx;
    if (!ctx) return;
    const theme = this.theme;
    const padX = 24;
    const mapTop = 26;
    const mapH = this.height - 118;
    const mapW = this.width - padX * 2;
    const ink = theme.seamInk;
    const accent = theme.accent;

    ctx.fillStyle = theme.seamGround;
    ctx.fillRect(0, 0, this.width, this.height);

    // Batched sparse crosshairs
    ctx.strokeStyle = hexWithAlpha(ink, 0.14);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let cx = padX; cx <= this.width - padX; cx += Math.max(90, mapW / 8)) {
      for (let cy = mapTop; cy <= mapTop + mapH; cy += Math.max(70, mapH / 4)) {
        ctx.moveTo(cx - 3.5, cy);
        ctx.lineTo(cx + 3.5, cy);
        ctx.moveTo(cx, cy - 3.5);
        ctx.lineTo(cx, cy + 3.5);
      }
    }
    ctx.stroke();

    // TWO batched contour strokes instead of 1,500+ individual stroke calls!
    ctx.strokeStyle = hexWithAlpha(ink, 0.22);
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    for (let i = 0; i < this.segments.length; i++) {
      const seg = this.segments[i];
      if (seg.major) continue;
      ctx.moveTo(padX + seg.x1 * mapW, mapTop + seg.y1 * mapH);
      ctx.lineTo(padX + seg.x2 * mapW, mapTop + seg.y2 * mapH);
    }
    ctx.stroke();

    ctx.strokeStyle = hexWithAlpha(ink, 0.56);
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    for (let i = 0; i < this.segments.length; i++) {
      const seg = this.segments[i];
      if (!seg.major) continue;
      ctx.moveTo(padX + seg.x1 * mapW, mapTop + seg.y1 * mapH);
      ctx.lineTo(padX + seg.x2 * mapW, mapTop + seg.y2 * mapH);
    }
    ctx.stroke();

    // Quarry block stamp
    const qx = padX + mapW * 0.52;
    const qy = mapTop + mapH * 0.44;
    const qw = Math.min(130, mapW * 0.14);
    const qh = Math.min(68, mapH * 0.24);
    ctx.fillStyle = hexWithAlpha(theme.brickFront, 0.22);
    ctx.fillRect(qx - qw * 0.5, qy - qh * 0.5, qw, qh);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(qx - qw * 0.5, qy - qh * 0.5, qw, qh);
    ctx.font = '500 9px "IBM Plex Mono", monospace';
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('QUARRY · 001', qx, qy);

    // Fault line
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    this.faultLine.forEach((pt, idx) => {
      const px = padX + pt.x * mapW;
      const py = mapTop + pt.y * mapH;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();

    this.cacheDirty = false;
  }

  private sampleField(u: number, v: number): number {
    const x = clamp(u, 0, 1) * this.cols;
    const y = clamp(v, 0, 1) * this.rows;
    const i = Math.min(this.cols - 1, Math.floor(x));
    const j = Math.min(this.rows - 1, Math.floor(y));
    const fx = x - i;
    const fy = y - j;
    const v00 = this.field[j * (this.cols + 1) + i];
    const v10 = this.field[j * (this.cols + 1) + i + 1];
    const v01 = this.field[(j + 1) * (this.cols + 1) + i];
    const v11 = this.field[(j + 1) * (this.cols + 1) + i + 1];
    return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fy);
  }

  private tick = (now: number): void => {
    if (this.destroyed) return;
    if (this.visible) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      if (!this.reducedMotion) {
        this.elapsed += dt;
      }
      this.smoothX = lerp(this.smoothX, this.pointerX, 0.14);
      this.smoothY = lerp(this.smoothY, this.pointerY, 0.14);
      this.render();
    }
    this.rafId = requestAnimationFrame(this.tick);
  };

  private render(): void {
    if (this.cacheDirty) this.rebuildStaticCache();

    const ctx = this.ctx;
    // SINGLE GPU blit of the entire static contour map!
    ctx.drawImage(this.cacheCanvas, 0, 0, this.width, this.height);

    const theme = this.theme;
    const padX = 24;
    const mapTop = 26;
    const mapH = this.height - 118;
    const mapW = this.width - padX * 2;
    const ink = theme.seamInk;
    const accent = theme.accent;

    const sliceV = this.smoothY;
    const sliceY = mapTop + sliceV * mapH;
    const elevAtCursor = this.sampleField(this.smoothX, sliceV);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, sliceY);
    ctx.lineTo(padX + mapW, sliceY);
    ctx.stroke();

    drawRegistrationTarget(
      ctx,
      padX + this.smoothX * mapW,
      sliceY,
      7.5,
      hexWithAlpha(accent, 0.5),
      accent,
    );

    const profTop = mapTop + mapH + 18;
    const profH = 48;
    const profBot = profTop + profH;

    ctx.fillStyle = hexWithAlpha(ink, 0.11);
    ctx.beginPath();
    ctx.moveTo(padX, profBot);
    const samples = 72;
    for (let s = 0; s <= samples; s++) {
      const u = s / samples;
      ctx.lineTo(padX + u * mapW, profBot - this.sampleField(u, sliceV) * profH);
    }
    ctx.lineTo(padX + mapW, profBot);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (let s = 0; s <= samples; s++) {
      const u = s / samples;
      const px = padX + u * mapW;
      const py = profBot - this.sampleField(u, sliceV) * profH;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const mx = padX + this.smoothX * mapW;
    const my = profBot - elevAtCursor * profH;
    ctx.strokeStyle = hexWithAlpha(accent, 0.6);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mx, sliceY);
    ctx.lineTo(mx, profBot);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '500 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.seamMuted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const rightMargin = this.width >= 780 ? 84 : 24;
    if (this.width >= 680) {
      ctx.fillText(
        `[ PATAGONIA STEPPE · SEED ${this.seed} · ELEV ${(elevAtCursor * 1420).toFixed(0)}M ]`,
        padX,
        8,
      );
      ctx.textAlign = 'right';
      ctx.fillText(`[ CLICK TO RESEED · ${theme.latitude} ]`, this.width - rightMargin, 8);
    } else {
      ctx.fillText(
        `[ SEED ${this.seed} · ELEV ${(elevAtCursor * 1420).toFixed(0)}M · TAP TO RESEED ]`,
        padX,
        8,
      );
    }

    const activeFrac = this.reducedMotion ? this.smoothX : (Math.sin(this.elapsed * 0.45) + 1) * 0.5;
    drawDraftingRuler(
      ctx,
      padX,
      this.height - 14,
      mapW,
      false,
      44,
      hexWithAlpha(ink, 0.34),
      accent,
      activeFrac,
    );
  }
}
