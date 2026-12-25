import {
  clamp,
  easeInOutCubic,
  hexWithAlpha,
  lerp,
  mixHex,
  type Vec2,
} from './math3d';
import {
  drawCrosshair,
  drawPolygonHatching,
  tracePolygon,
} from './hatching';
import type { ArtifactTheme } from '../data/genomePlates';

export interface AnatomyLayer {
  index: number;
  code: string;
  title: string;
  rule: string;
}

export const ANATOMY_LAYERS: AnatomyLayer[] = [
  { index: 0, code: 'L-01', title: 'OPEN CANVAS', rule: 'Flat matte solid ground · zero card soup' },
  { index: 1, code: 'L-02', title: 'DRAFTING GRID', rule: '1px structural rules + crosshair intersections' },
  { index: 2, code: 'L-03', title: 'POLARITY SHUTTER', rule: 'Artifact-keyed light / dark surface flip' },
  { index: 3, code: 'L-04', title: 'TYPE ARCHITECTURE', rule: 'Extreme serif scale jump + bracketed [ MONO ]' },
  { index: 4, code: 'L-05', title: 'SIGNAL HAIRLINE', rule: '1% razor crimson tension wires & accents' },
  { index: 5, code: 'L-06', title: 'SPATIAL HOOK', rule: 'One dominant sculpted 3D monolith object' },
  { index: 6, code: 'L-07', title: 'HUMAN MARGIN', rule: 'Vernier caliper rail, clock & tactile detents' },
];

export class BlueprintScrollEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: ArtifactTheme;
  private width = 1200;
  private height = 560;
  private dpr = 1;
  private spreadTarget = 0.55;
  private spread = 0.55;
  private hoveredLayer = -1;
  private lockedLayer = -1;
  private rafId = 0;
  private destroyed = false;
  private visible = false;
  private needsDraw = true;
  private observer: IntersectionObserver | null = null;
  private onLayerChange?: (idx: number) => void;

  constructor(
    canvas: HTMLCanvasElement,
    theme: ArtifactTheme,
    onLayerChange?: (idx: number) => void,
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.theme = theme;
    this.onLayerChange = onLayerChange;
    this.handleResize();
    this.bindEvents();
    this.render();
    this.rafId = requestAnimationFrame(this.tick);
  }

  public setTheme(theme: ArtifactTheme): void {
    this.theme = theme;
    this.needsDraw = true;
    this.kick();
  }

  public setSpread(progress: number, immediate = true): void {
    this.spreadTarget = clamp(progress, 0, 1);
    if (immediate) {
      // Exact lockstep scroll sync — zero floaty disconnect!
      this.spread = this.spreadTarget;
      this.render();
    } else {
      this.needsDraw = true;
      this.kick();
    }
  }

  public setLockedLayer(idx: number): void {
    this.lockedLayer = this.lockedLayer === idx ? -1 : idx;
    this.onLayerChange?.(this.lockedLayer);
    this.needsDraw = true;
    this.kick();
  }

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.observer?.disconnect();
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerleave', this.handlePointerLeave);
    this.canvas.removeEventListener('click', this.handleClick);
  }

  private kick(): void {
    if (!this.rafId && !this.destroyed) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize, { passive: true });
    this.canvas.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    this.canvas.addEventListener('pointerleave', this.handlePointerLeave);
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

  private handleResize = (): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(300, rect.width || window.innerWidth);
    this.height = Math.max(360, rect.height || 540);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.needsDraw = true;
    this.kick();
  };

  private layerCenterY(idx: number): number {
    const s = easeInOutCubic(this.spread);
    const maxGap = Math.min(54, (this.height - 150) / 6.5);
    const gap = lerp(9, maxGap, s);
    return this.height * 0.5 + (3 - idx) * gap;
  }

  private pickLayer(clientY: number): number {
    const rect = this.canvas.getBoundingClientRect();
    const py = clientY - rect.top;
    let best = -1;
    let bestDist = 34;
    for (let i = 0; i < ANATOMY_LAYERS.length; i++) {
      const d = Math.abs(py - this.layerCenterY(i));
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  private handlePointerMove = (e: PointerEvent): void => {
    const idx = this.pickLayer(e.clientY);
    if (idx !== this.hoveredLayer) {
      this.hoveredLayer = idx;
      this.needsDraw = true;
      this.kick();
    }
  };

  private handlePointerLeave = (): void => {
    if (this.hoveredLayer !== -1) {
      this.hoveredLayer = -1;
      this.needsDraw = true;
      this.kick();
    }
  };

  private handleClick = (e: MouseEvent): void => {
    const idx = this.pickLayer(e.clientY);
    if (idx !== -1) {
      this.setLockedLayer(idx);
    } else if (this.lockedLayer !== -1) {
      this.lockedLayer = -1;
      this.onLayerChange?.(-1);
      this.needsDraw = true;
      this.kick();
    }
  };

  private tick = (): void => {
    this.rafId = 0;
    if (this.destroyed || !this.visible) return;
    const prev = this.spread;
    this.spread = lerp(this.spread, this.spreadTarget, 0.16);
    const moving = Math.abs(this.spread - prev) > 0.001;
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

    const cx = this.width < 820 ? this.width * 0.5 : this.width * 0.42;
    const pw = Math.min(390, this.width * 0.54);
    const pd = Math.min(138, this.height * 0.25);
    const focusIdx = this.lockedLayer !== -1 ? this.lockedLayer : this.hoveredLayer;

    // Vertical isometric spine wire
    const topY = this.layerCenterY(6) - pd * 0.45;
    const botY = this.layerCenterY(0) + pd * 0.45;
    ctx.strokeStyle = hexWithAlpha(theme.accent, 0.35);
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx, botY);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < ANATOMY_LAYERS.length; i++) {
      const layer = ANATOMY_LAYERS[i];
      const y = this.layerCenterY(i);
      const isFocus = i === focusIdx;
      const dimmed = focusIdx !== -1 && !isFocus;
      const pop = isFocus ? -10 : 0;

      // Crisp natural architectural glide — always 100% readable (zero blank fade!)
      const rpw = pw * (isFocus ? 1.02 : 1);
      const rpd = pd * (isFocus ? 1.02 : 1);

      const pts: Vec2[] = [
        { x: cx - rpw * 0.5, y: y + pop },
        { x: cx, y: y - rpd * 0.5 + pop },
        { x: cx + rpw * 0.5, y: y + pop },
        { x: cx, y: y + rpd * 0.5 + pop },
      ];

      ctx.save();
      ctx.globalAlpha = dimmed ? 0.28 : 1;

      // Base translucent solid layer tint (no gradients!)
      const fillCol =
        i === 0
          ? theme.ground
          : i === 2
            ? mixHex(theme.ground, theme.seamGround, 0.5)
            : i === 4
              ? hexWithAlpha(theme.accent, 0.16)
              : i === 5
                ? hexWithAlpha(theme.brickFront, 0.32)
                : hexWithAlpha(theme.ink, 0.08 + i * 0.02);

      ctx.fillStyle = fillCol;
      tracePolygon(ctx, pts);
      ctx.fill();

      // Layer-specific procedural vector detail
      if (i === 1) {
        drawPolygonHatching(ctx, pts, {
          stroke: hexWithAlpha(theme.ink, 0.24),
          angleDeg: 20,
          spacing: 12,
          lineWidth: 0.75,
        });
      } else if (i === 2) {
        ctx.fillStyle = theme.seamGround;
        tracePolygon(ctx, [pts[1], pts[2], pts[3]]);
        ctx.fill();
      } else if (i === 3) {
        ctx.font = 'italic 400 28px "Newsreader", Georgia, serif';
        ctx.fillStyle = theme.ink;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Aa', cx, y + pop);
      } else if (i === 4) {
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[2].x, pts[2].y);
        ctx.stroke();
      } else if (i === 5) {
        ctx.fillStyle = theme.brickFront;
        ctx.fillRect(cx - 32, y - 16 + pop, 64, 32);
        ctx.strokeStyle = theme.ink;
        ctx.strokeRect(cx - 32, y - 16 + pop, 64, 32);
      } else if (i === 6) {
        drawCrosshair(ctx, cx, y + pop, 9, theme.accent, 1.2);
      }

      // Crisp 0px diamond outline
      ctx.strokeStyle = isFocus ? theme.accent : hexWithAlpha(theme.ink, 0.56);
      ctx.lineWidth = isFocus ? 1.5 : 1;
      tracePolygon(ctx, pts);
      ctx.stroke();

      // Desktop right-side leader callouts
      if (this.width >= 820) {
        const lx = cx + pw * 0.5 + 32;
        ctx.strokeStyle = isFocus ? theme.accent : hexWithAlpha(theme.ink, 0.28);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[2].x, pts[2].y);
        ctx.lineTo(lx, pts[2].y);
        ctx.stroke();

        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = isFocus ? theme.accent : theme.ink;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${layer.code} · ${layer.title}`, lx + 8, pts[2].y);

        if (isFocus) {
          ctx.font = '400 11px "IBM Plex Mono", monospace';
          ctx.fillStyle = theme.muted;
          ctx.fillText(layer.rule, lx + 8, pts[2].y + 16);
        }
      }
      ctx.restore();
    }

    // Bottom readout hint
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.fillText(
      focusIdx !== -1
        ? `[ ISOLATED: ${ANATOMY_LAYERS[focusIdx].code} · ${ANATOMY_LAYERS[focusIdx].rule.toUpperCase()} ]`
        : '[ HOVER OR CLICK ANY LAYER TO ISOLATE ]',
      24,
      this.height - 20,
    );
  }
}
