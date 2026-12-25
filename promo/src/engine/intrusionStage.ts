import {
  buildCameraBasis,
  clamp,
  createSpring,
  easeInOutCubic,
  hexWithAlpha,
  lerp,
  mixHex,
  mulberry32,
  projectPoint,
  stepSpring,
  v3,
  v3RotateEuler,
  type Camera3D,
  type Vec2,
} from './math3d';
import {
  drawCompassRosette,
  drawCrosshair,
  drawCropMark,
  drawDraftingRuler,
  drawPolygonHatching,
  tracePolygon,
} from './hatching';
import type { ArtifactTheme } from '../data/genomePlates';

export interface IntrusionState {
  progress: number;
  theme: ArtifactTheme;
  reducedMotion: boolean;
}

export class IntrusionStageEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state: IntrusionState;
  private width = 1200;
  private height = 620;
  private dpr = 1;
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private destroyed = false;
  private visible = false;
  private needsDraw = true;
  private observer: IntersectionObserver | null = null;
  private progSpring = createSpring(0.52);

  constructor(canvas: HTMLCanvasElement, initialState: IntrusionState) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.state = { ...initialState };
    this.progSpring.value = initialState.progress;
    this.progSpring.target = initialState.progress;
    this.handleResize();
    window.addEventListener('resize', this.handleResize, { passive: true });
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          this.visible = entries[0]?.isIntersecting ?? false;
          if (this.visible) {
            this.lastTime = performance.now();
            this.needsDraw = true;
            this.render();
          }
        },
        { threshold: 0.02 },
      );
      this.observer.observe(this.canvas);
    } else {
      this.visible = true;
    }
    this.lastTime = performance.now();
    this.render();
    this.rafId = requestAnimationFrame(this.tick);
  }

  public updateState(next: Partial<IntrusionState>, syncNow = false): void {
    this.state = { ...this.state, ...next };
    this.progSpring.target = clamp(this.state.progress, 0, 1);
    this.needsDraw = true;
    if (syncNow || this.state.reducedMotion) {
      // Exact lockstep scroll sync!
      this.progSpring.value = this.progSpring.target;
      this.progSpring.velocity = 0;
      this.render();
    }
  }

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.observer?.disconnect();
    window.removeEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(300, rect.width || window.innerWidth);
    this.height = Math.max(360, rect.height || 580);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.needsDraw = true;
  };

  private tick = (now: number): void => {
    if (this.destroyed) return;
    if (this.visible) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      if (!this.state.reducedMotion) {
        this.elapsed += dt;
      }
      const prev = this.progSpring.value;
      stepSpring(this.progSpring, dt, 100, 19);
      if (
        this.needsDraw ||
        Math.abs(this.progSpring.value - prev) > 0.0005 ||
        !this.state.reducedMotion
      ) {
        this.render();
        this.needsDraw = false;
      }
    }
    this.rafId = requestAnimationFrame(this.tick);
  };

  private render(): void {
    const ctx = this.ctx;
    const theme = this.state.theme;
    const p = clamp(this.progSpring.value, 0, 1);
    const eased = easeInOutCubic(p);

    // Flat solid background (matches lower seam ground for dramatic inversion!)
    ctx.fillStyle = theme.seamGround;
    ctx.fillRect(0, 0, this.width, this.height);

    // Peripheral crop marks
    drawCropMark(ctx, 20, 20, 1, 1, 16, hexWithAlpha(theme.seamInk, 0.35));
    drawCropMark(ctx, this.width - 20, 20, -1, 1, 16, hexWithAlpha(theme.seamInk, 0.35));
    drawCropMark(ctx, 20, this.height - 20, 1, -1, 16, hexWithAlpha(theme.seamInk, 0.35));
    drawCropMark(ctx, this.width - 20, this.height - 20, -1, -1, 16, hexWithAlpha(theme.seamInk, 0.35));

    // Giant typographic anchors pushed physically apart by the intruding 3D slab!
    const spread = lerp(0, this.width * 0.16, eased);
    const fontSize = Math.max(46, Math.min(144, Math.round(this.width * 0.105)));
    ctx.save();
    ctx.font = `400 ${fontSize}px "Newsreader", Georgia, serif`;
    ctx.fillStyle = theme.seamInk;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillText('LOSE', this.width * 0.44 - spread, this.height * 0.5);
    ctx.font = `italic 400 ${fontSize}px "Newsreader", Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.fillText('MOLD', this.width * 0.56 + spread, this.height * 0.5);
    ctx.restore();

    // 3D-tilted architectural casting slab expanding across the viewport
    const slabW = lerp(1.55, 3.65, eased);
    const slabH = lerp(1.95, 2.38, eased);
    const slabD = 0.22;
    const tiltX = lerp(-0.36, 0.04, eased);
    const tiltY = lerp(0.58, -0.06, eased);
    const tiltZ = lerp(-0.18, 0.0, eased);
    const camDist = lerp(6.3, 4.4, eased);

    const cam: Camera3D = {
      position: v3(0, 0.1, camDist),
      target: v3(0, 0, 0),
      fov: 40,
      near: 0.2,
      orthoScale: 0.25,
      useOrtho: false,
    };
    const basis = buildCameraBasis(cam);

    const hw = slabW * 0.5;
    const hh = slabH * 0.5;
    const hd = slabD * 0.5;

    const localPts = [
      v3(-hw, hh, hd),
      v3(hw, hh, hd),
      v3(hw, -hh, hd),
      v3(-hw, -hh, hd),
      v3(-hw, hh, -hd),
      v3(hw, hh, -hd),
      v3(hw, -hh, -hd),
      v3(-hw, -hh, -hd),
    ];

    const proj = localPts.map((pt) => {
      const world = v3RotateEuler(pt, tiltX, tiltY, tiltZ);
      return projectPoint(world, basis, cam, this.width, this.height);
    });

    // Drop a sharp solid flat shadow offset (zero CSS blur!)
    const shadowPts: Vec2[] = [0, 1, 2, 3].map((i) => ({
      x: proj[i].x + lerp(28, 12, eased),
      y: proj[i].y + lerp(32, 16, eased),
    }));
    ctx.fillStyle = hexWithAlpha(theme.seamInk, 0.1);
    tracePolygon(ctx, shadowPts);
    ctx.fill();
    drawPolygonHatching(ctx, shadowPts, {
      stroke: hexWithAlpha(theme.seamInk, 0.2),
      angleDeg: 45,
      spacing: 6,
      lineWidth: 1,
      seed: 333,
    });

    // Extruded slab sides
    const sides: number[][] = [
      [1, 5, 6, 2],
      [0, 4, 7, 3],
      [3, 2, 6, 7],
      [0, 1, 5, 4],
    ];
    for (const s of sides) {
      const pts = s.map((i) => ({ x: proj[i].x, y: proj[i].y }));
      ctx.fillStyle = mixHex(theme.ground, '#000000', 0.35);
      tracePolygon(ctx, pts);
      ctx.fill();
      ctx.strokeStyle = hexWithAlpha(theme.ink, 0.35);
      ctx.lineWidth = 1;
      tracePolygon(ctx, pts);
      ctx.stroke();
    }

    // Front face of the intruding slab — clipped container hosting the live architectural transform!
    const frontQuad: Vec2[] = [0, 1, 2, 3].map((i) => ({ x: proj[i].x, y: proj[i].y }));

    ctx.save();
    tracePolygon(ctx, frontQuad);
    ctx.fillStyle = theme.ground;
    ctx.fill();
    ctx.clip();

    // Compute screen-space bounding box of front quad for internal specimen layout
    const minX = Math.min(...frontQuad.map((q) => q.x));
    const maxX = Math.max(...frontQuad.map((q) => q.x));
    const minY = Math.min(...frontQuad.map((q) => q.y));
    const maxY = Math.max(...frontQuad.map((q) => q.y));
    const qw = Math.max(80, maxX - minX);
    const qh = Math.max(80, maxY - minY);
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;

    // Phase 0 -> 0.45: Cluttered grey SaaS boxes breaking apart along crimson cuts
    // Phase 0.35 -> 0.72: Drafting grid snapping in with crosshairs & baseline rules
    // Phase 0.65 -> 1.0: Monumental zero-box editorial casting composition
    const slopFade = clamp(1 - p * 1.9, 0, 1);
    const draftAlpha = clamp(1 - Math.abs(p - 0.5) * 2.2, 0.12, 1);
    const pureAlpha = clamp((p - 0.45) * 2.0, 0, 1);

    // 1. Structural drafting grid across entire slab
    const cols = 6;
    const rows = 4;
    ctx.strokeStyle = hexWithAlpha(theme.ink, 0.11 + draftAlpha * 0.14);
    ctx.lineWidth = 1;
    for (let c = 1; c < cols; c++) {
      const gx = minX + (qw * c) / cols;
      ctx.beginPath();
      ctx.moveTo(gx, minY);
      ctx.lineTo(gx, maxY);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const gy = minY + (qh * r) / rows;
      ctx.beginPath();
      ctx.moveTo(minX, gy);
      ctx.lineTo(maxX, gy);
      ctx.stroke();
    }
    for (let c = 1; c < cols; c++) {
      for (let r = 1; r < rows; r++) {
        drawCrosshair(
          ctx,
          minX + (qw * c) / cols,
          minY + (qh * r) / rows,
          4.5,
          hexWithAlpha(theme.ink, 0.25 + draftAlpha * 0.35),
        );
      }
    }

    // 2. Dissolving slop bento-card soup (with crimson strike lines)
    if (slopFade > 0.02) {
      const rand = mulberry32(404);
      const cardCount = 6;
      const bw = qw * 0.22;
      const bh = qh * 0.23;
      for (let i = 0; i < cardCount; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const scatter = (1 - slopFade) * 90;
        const bx =
          minX + qw * 0.14 + col * qw * 0.26 + (rand() - 0.5) * scatter;
        const by =
          minY + qh * 0.24 + row * qh * 0.3 + (rand() - 0.5) * scatter;
        const rot = (1 - slopFade) * (rand() - 0.5) * 0.65;

        ctx.save();
        ctx.translate(bx + bw * 0.5, by + bh * 0.5);
        ctx.rotate(rot);
        ctx.fillStyle = hexWithAlpha('#808084', 0.28 * slopFade);
        ctx.strokeStyle = hexWithAlpha(theme.ink, 0.45 * slopFade);
        ctx.lineWidth = 1;
        this.roundRectPath(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 12);
        ctx.fill();
        ctx.stroke();

        // Fake wireframe pills inside the dissolving slop box
        ctx.fillStyle = hexWithAlpha(theme.ink, 0.32 * slopFade);
        ctx.fillRect(-bw * 0.36, -bh * 0.24, bw * 0.48, 5);
        ctx.fillRect(-bw * 0.36, -bh * 0.04, bw * 0.68, 3);
        ctx.fillRect(-bw * 0.36, bh * 0.12, bw * 0.4, 3);

        // Crimson rejection slash across card
        ctx.strokeStyle = hexWithAlpha(theme.accent, 0.85 * slopFade);
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.52, -bh * 0.52);
        ctx.lineTo(bw * 0.52, bh * 0.52);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Diagonal crimson fracture cut sweeping across the slab
    const cutX = lerp(minX - qw * 0.1, maxX + qw * 0.1, p);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cutX - 42, minY);
    ctx.lineTo(cutX + 42, maxY);
    ctx.stroke();

    // 4. Emerged Zero-Box Monumental Forma Specimen inside the expanded slab
    if (pureAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = pureAlpha;

      // Giant flat solid clay brick rectangle + hairline border (zero gradient!)
      const brickW = qw * 0.32;
      const brickH = qh * 0.34;
      const brickX = cx - brickW * 0.5;
      const brickY = cy - brickH * 0.54;
      ctx.fillStyle = theme.brickFront;
      ctx.fillRect(brickX, brickY, brickW, brickH);
      drawPolygonHatching(
        ctx,
        [
          { x: brickX, y: brickY },
          { x: brickX + brickW, y: brickY },
          { x: brickX + brickW, y: brickY + brickH },
          { x: brickX, y: brickY + brickH },
        ],
        {
          stroke: hexWithAlpha(theme.ground, 0.3),
          angleDeg: -38,
          spacing: 5.5,
          lineWidth: 1,
          seed: 512,
        },
      );
      // Recessed inner frog rectangle
      const frogPad = Math.min(brickW, brickH) * 0.18;
      ctx.fillStyle = theme.brickCavity;
      ctx.fillRect(brickX + frogPad, brickY + frogPad, brickW - frogPad * 2, brickH - frogPad * 2);

      // Sharp vertical seam rule running right through the brick
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(cx, minY + 18);
      ctx.lineTo(cx, maxY - 18);
      ctx.stroke();

      // Monumental typography right on the open slab canvas
      const innerSize = Math.max(20, Math.min(62, Math.round(qw * 0.068)));
      ctx.font = `400 ${innerSize}px "Newsreader", Georgia, serif`;
      ctx.fillStyle = theme.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ZERO BOX.', cx, brickY + brickH + Math.min(44, qh * 0.11));

      // Corner compass rosette
      drawCompassRosette(
        ctx,
        maxX - 46,
        minY + 46,
        24,
        this.elapsed * 0.2,
        theme.ink,
        theme.accent,
      );

      // Minimal bracketed specimen stamp
      ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillStyle = theme.muted;
      ctx.textAlign = 'left';
      ctx.fillText(qw > 320 ? '[ SPECIMEN / 001 ]' : '[ 001 ]', minX + 14, minY + 22);
      if (qw > 340) {
        ctx.textAlign = 'right';
        ctx.fillText(`[ OPEN CANVAS · ${Math.round(p * 100)}% ]`, maxX - 14, maxY - 18);
      }
      ctx.restore();
    }

    ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'left';
    const phaseLabel =
      qw > 340
        ? p < 0.35
          ? 'PHASE 01 · BREAK CARD SOUP'
          : p < 0.7
            ? 'PHASE 02 · SNAP DRAFTING GRID'
            : 'PHASE 03 · OPEN CANVAS CAST'
        : p < 0.35
          ? `01 · BREAK (${Math.round(p * 100)}%)`
          : p < 0.7
            ? `02 · GRID (${Math.round(p * 100)}%)`
            : `03 · OPEN (${Math.round(p * 100)}%)`;
    ctx.fillText(phaseLabel, minX + 14, maxY - 18);
    ctx.restore();

    // Crisp outer slab outline
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1.25;
    tracePolygon(ctx, frontQuad);
    ctx.stroke();

    // Bottom horizontal tick-bar scrub ruler synced to scroll progress
    const rulerW = Math.min(360, this.width * 0.56);
    drawDraftingRuler(
      ctx,
      (this.width - rulerW) * 0.5,
      this.height - 26,
      rulerW,
      false,
      36,
      hexWithAlpha(theme.seamInk, 0.38),
      theme.accent,
      p,
    );
  }

  private roundRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
}
