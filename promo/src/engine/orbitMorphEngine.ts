import { clamp, easeInOutCubic, easeOutQuart, hexWithAlpha, lerp, mixHex } from './math3d';
import { drawDraftingRuler, drawRegistrationTarget } from './hatching';
import type { ArtifactTheme } from '../data/genomePlates';

export class OrbitMorphEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: ArtifactTheme;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private progress = 0;
  private destroyed = false;
  private wedges = 12;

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

    const growT = easeOutQuart(clamp(p / 0.38, 0, 1));
    const orbitT = easeInOutCubic(clamp((p - 0.3) / 0.42, 0, 1));
    const morphT = easeInOutCubic(clamp((p - 0.56) / 0.44, 0, 1));

    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, 0, w, h);

    const maxR = Math.hypot(w, h) * 0.52;
    const discR = lerp(46, Math.min(w, h) * 0.42, growT);
    const stepAngle = (Math.PI * 2) / this.wedges;

    // Outer orbital ring
    const orbitRingR = Math.min(w, h) * 0.34;
    ctx.strokeStyle = hexWithAlpha(theme.ink, 0.14);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, orbitRingR, 0, Math.PI * 2);
    ctx.stroke();

    // Radial tension wires slicing the disc (smooth fade in & out!)
    const wireAlpha = easeInOutCubic(clamp((growT - 0.2) / 0.4, 0, 1)) * (1 - morphT * 0.72);
    if (wireAlpha > 0.01) {
      ctx.strokeStyle = hexWithAlpha(theme.accent, wireAlpha * 0.7);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < this.wedges; i++) {
        const a = i * stepAngle + orbitT * 0.68;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      }
      ctx.stroke();
    }

    // 12 DISTINCT, mathematically spaced non-overlapping orbit tiles (generous open void!)
    const gridSlots: Array<[number, number, number, number]> = [
      [-0.41, -0.34, 88, 56],
      [-0.14, -0.38, 80, 48],
      [0.14, -0.38, 82, 50],
      [0.39, -0.32, 86, 54],
      [-0.42, -0.06, 74, 72],
      [0.40, -0.04, 84, 58],
      [-0.41, 0.24, 82, 56],
      [0.38, 0.26, 80, 56],
      [-0.18, 0.36, 86, 48],
      [0.12, 0.36, 82, 48],
      [-0.25, -0.18, 62, 42],
      [0.24, 0.14, 62, 42],
    ];

    // Cross-dissolve wedges smoothly into rectangular tiles AT each wedge's exact moving position!
    const wedgeAlpha = 1 - easeInOutCubic(clamp((morphT - 0.15) / 0.42, 0, 1));
    const rectAlpha = easeInOutCubic(clamp((morphT - 0.08) / 0.45, 0, 1));

    for (let i = 0; i < this.wedges; i++) {
      const a0 = i * stepAngle + orbitT * 0.68;
      const a1 = a0 + stepAngle - orbitT * 0.06;
      const midA = (a0 + a1) * 0.5;

      const radialPush = orbitT * Math.min(w, h) * 0.16;
      const wx = cx + Math.cos(midA) * radialPush;
      const wy = cy + Math.sin(midA) * radialPush;

      const slot = gridSlots[i];
      const targetX = cx + slot[0] * w;
      const targetY = cy + slot[1] * h;
      const tx = lerp(wx, targetX, morphT);
      const ty = lerp(wy, targetY, morphT);

      if (wedgeAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = wedgeAlpha;
        ctx.fillStyle = i === 0 ? theme.accent : i % 2 === 0 ? theme.seamGround : theme.brickFront;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.arc(tx, ty, discR * lerp(1, 0.55, morphT), a0, a1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = theme.ground;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      if (rectAlpha > 0.01) {
        const tw = lerp(discR * 0.55, slot[2] * (w < 640 ? 0.5 : 1), morphT);
        const th = lerp(discR * 0.34, slot[3] * (w < 640 ? 0.5 : 1), morphT);
        ctx.save();
        ctx.globalAlpha = rectAlpha;
        ctx.fillStyle =
          i === 0
            ? theme.accent
            : i % 3 === 0
              ? theme.brickFront
              : hexWithAlpha(theme.seamGround, i < 6 ? 0.9 : 0.2);
        ctx.fillRect(tx - tw * 0.5, ty - th * 0.5, tw, th);
        ctx.strokeStyle = hexWithAlpha(theme.ink, 0.42);
        ctx.lineWidth = 1;
        ctx.strokeRect(tx - tw * 0.5, ty - th * 0.5, tw, th);
        ctx.restore();
      }
    }

    // Smooth cross-fade ONE -> SLICE -> ORBIT + smooth color transition!
    const fontSize = Math.max(42, Math.min(118, Math.round(w * 0.088)));
    const inkMix = easeInOutCubic(clamp((p - 0.18) / 0.22, 0, 1));
    const fgColor = mixHex(theme.ground, theme.ink, inkMix);
    const sliceIn = easeInOutCubic(clamp((orbitT - 0.12) / 0.35, 0, 1));
    const orbitIn = easeInOutCubic(clamp((morphT - 0.18) / 0.38, 0, 1));

    ctx.font = `italic 400 ${fontSize}px "Newsreader", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const drawWord = (text: string, alpha: number, yShift: number) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fgColor;
      ctx.fillText(text, cx, cy + yShift);
      ctx.restore();
    };
    drawWord('ONE', 1 - sliceIn, -sliceIn * 18);
    drawWord('SLICE', sliceIn * (1 - orbitIn), (1 - sliceIn) * 18 - orbitIn * 18);
    drawWord('ORBIT', orbitIn, (1 - orbitIn) * 18);

    // 16 smooth orbital satellite micro-particles
    for (let s = 0; s < 16; s++) {
      const sa = (s / 16) * Math.PI * 2 + p * Math.PI * 1.8;
      const sx = cx + Math.cos(sa) * orbitRingR;
      const sy = cy + Math.sin(sa) * orbitRingR;
      const isHot = s % 4 === 0;
      ctx.fillStyle = isHot ? theme.accent : hexWithAlpha(theme.ink, 0.55);
      ctx.fillRect(sx - (isHot ? 2.5 : 1.25), sy - (isHot ? 2.5 : 1.25), isHot ? 5 : 2.5, isHot ? 5 : 2.5);
    }

    drawRegistrationTarget(ctx, cx, cy, 10, hexWithAlpha(theme.accent, 0.6), theme.accent);

    drawDraftingRuler(
      ctx,
      28,
      h - 26,
      w - (w >= 780 ? 112 : 56),
      false,
      28,
      hexWithAlpha(theme.ink, 0.36),
      theme.accent,
      p,
    );

    const lbl = p < 0.34 ? '01 · RADIAL EXPAND' : p < 0.7 ? '02 · TENSION SLICE' : '03 · ORBIT GRID';
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`[ ${lbl} · ${Math.round(p * 100)}% ]`, 28, h - 42);
  }
}
