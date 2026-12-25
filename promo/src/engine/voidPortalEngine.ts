import {
  clamp,
  easeInOutCubic,
  easeOutQuart,
  hexWithAlpha,
  lerp,
  mixHex,
  mulberry32,
  type Vec2,
} from './math3d';
import {
  drawCompassRosette,
  drawDraftingRuler,
  drawPolygonHatching,
  drawRegistrationTarget,
  tracePolygon,
} from './hatching';
import type { ArtifactTheme } from '../data/genomePlates';

interface ScatterTile {
  row: number;
  col: number;
  scatterX: number;
  scatterY: number;
  scatterRot: number;
  hatch: boolean;
  crimson: boolean;
}

export class VoidPortalEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: ArtifactTheme;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private progress = 0;
  private tiles: ScatterTile[] = [];
  private cols = 6;
  private rows = 3;
  private destroyed = false;

  constructor(canvas: HTMLCanvasElement, theme: ArtifactTheme) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.theme = theme;
    this.buildTiles();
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

  private buildTiles(): void {
    const rand = mulberry32(5172);
    this.tiles = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const nx = (c + 0.5) / this.cols - 0.5;
        const ny = (r + 0.5) / this.rows - 0.5;
        const dist = Math.hypot(nx, ny) + 0.15;
        this.tiles.push({
          row: r,
          col: c,
          scatterX: (nx / dist) * (0.3 + rand() * 0.24),
          scatterY: (ny / dist) * (0.32 + rand() * 0.22),
          scatterRot: (rand() - 0.5) * 0.65,
          hatch: (r + c) % 3 === 0,
          crimson: r === 0 && c === 5,
        });
      }
    }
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

    // Continuous background cross-blend (ZERO hard jump!)
    const bgMix = easeInOutCubic(clamp((p - 0.42) / 0.16, 0, 1));
    ctx.fillStyle = mixHex(theme.seamGround, theme.ground, bgMix);
    ctx.fillRect(0, 0, w, h);

    // ------------------------------------------------------------------
    // LAYER 1 (0.00 -> 0.56): Opening void plane & expanding aperture
    // ------------------------------------------------------------------
    const layer1Alpha = 1 - easeInOutCubic(clamp((p - 0.46) / 0.14, 0, 1));
    const expandT = easeOutQuart(clamp(p / 0.44, 0, 1));

    if (layer1Alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = layer1Alpha;

      const step = w < 640 ? 96 : 140;
      ctx.strokeStyle = hexWithAlpha(theme.seamInk, 0.14);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = step; x < w; x += step) {
        for (let y = step; y < h; y += step) {
          ctx.moveTo(x - 4, y);
          ctx.lineTo(x + 4, y);
          ctx.moveTo(x, y - 4);
          ctx.lineTo(x, y + 4);
        }
      }
      ctx.stroke();

      const wordSpread = expandT * w * 0.24;
      const serifSize = Math.max(26, Math.min(54, Math.round(w * 0.04)));
      ctx.font = `italic 400 ${serifSize}px "Newsreader", Georgia, serif`;
      ctx.fillStyle = theme.seamInk;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      ctx.fillText('silence', cx - 64 - wordSpread, cy);
      ctx.font = `400 ${serifSize}px "Newsreader", Georgia, serif`;
      ctx.textAlign = 'left';
      ctx.fillText('becomes', cx + 64 + wordSpread, cy);

      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = theme.seamMuted;
      ctx.textAlign = 'left';
      ctx.fillText('[ 75% OPEN VOID ]', 28, 42);
      ctx.restore();
    }

    // Expanding solid void block (stays active continuously until tiles take over at 0.56!)
    const voidW = lerp(84, w + 12, expandT);
    const voidH = lerp(84, h + 12, expandT);
    const vx = cx - voidW * 0.5;
    const vy = cy - voidH * 0.5;

    if (p < 0.62) {
      const solidAlpha = 1 - easeInOutCubic(clamp((p - 0.54) / 0.08, 0, 1));
      ctx.save();
      ctx.globalAlpha = solidAlpha;
      ctx.fillStyle = theme.ground;
      ctx.fillRect(vx, vy, voidW, voidH);

      if (expandT < 0.96) {
        ctx.strokeStyle = hexWithAlpha(theme.accent, 1 - expandT);
        ctx.lineWidth = 1.25;
        ctx.strokeRect(vx, vy, voidW, voidH);
      }
      ctx.restore();
    }

    // Micro kiln-dust particles floating continuously around portal edge
    const dustFade = 1 - clamp((p - 0.56) / 0.16, 0, 1);
    if (dustFade > 0.01) {
      ctx.save();
      ctx.globalAlpha = dustFade;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + expandT * 0.6;
        const r = Math.max(voidW, voidH) * 0.36 + (i % 4) * 18 + expandT * 42;
        const dx = cx + Math.cos(a) * r;
        const dy = cy + Math.sin(a) * r * 0.7;
        const sz = i % 5 === 0 ? 3 : 1.5;
        ctx.fillStyle = i % 6 === 0 ? theme.accent : hexWithAlpha(theme.seamInk, 0.35);
        ctx.fillRect(dx - sz * 0.5, dy - sz * 0.5, sz, sz);
      }
      ctx.restore();
    }

    // ------------------------------------------------------------------
    // LAYER 2 (0.28 -> 0.68): Smooth cross-fade VOID -> FORM inside portal
    // ------------------------------------------------------------------
    const voidIn = easeOutQuart(clamp((p - 0.24) / 0.16, 0, 1));
    const voidToForm = easeInOutCubic(clamp((p - 0.42) / 0.14, 0, 1));
    const formOut = 1 - easeInOutCubic(clamp((p - 0.56) / 0.12, 0, 1));
    const centerTextAlpha = voidIn * formOut;

    if (centerTextAlpha > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(vx, vy, voidW, voidH);
      ctx.clip();

      drawCompassRosette(
        ctx,
        cx,
        cy,
        Math.min(w, h) * 0.32 * voidIn,
        p * 2.2,
        hexWithAlpha(theme.ink, centerTextAlpha),
        hexWithAlpha(theme.accent, centerTextAlpha),
      );

      const giantSize = Math.max(64, Math.min(188, Math.round(w * 0.145)));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Smooth VOID out
      const vAlpha = (1 - voidToForm) * centerTextAlpha;
      if (vAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = vAlpha;
        ctx.translate(cx, cy - voidToForm * 26);
        ctx.scale(lerp(0.84, 1.08, voidToForm), lerp(0.84, 1.08, voidToForm));
        ctx.font = `400 ${giantSize}px "Newsreader", Georgia, serif`;
        ctx.fillStyle = theme.ink;
        ctx.fillText('VOID', 0, -4);
        ctx.restore();
      }

      // Smooth FORM in (overlapping — ZERO pop!)
      const fAlpha = voidToForm * centerTextAlpha;
      if (fAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = fAlpha;
        ctx.translate(cx, cy + (1 - voidToForm) * 26);
        ctx.scale(lerp(0.86, 1.0, voidToForm), lerp(0.86, 1.0, voidToForm));
        ctx.font = `400 ${giantSize}px "Newsreader", Georgia, serif`;
        ctx.fillStyle = theme.ink;
        ctx.fillText('FORM', 0, -4);
        ctx.restore();
      }

      const lineHalf = w * 0.4 * voidIn * formOut;
      ctx.strokeStyle = hexWithAlpha(theme.accent, centerTextAlpha);
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(cx - lineHalf, cy + giantSize * 0.46);
      ctx.lineTo(cx + lineHalf, cy + giantSize * 0.46);
      ctx.stroke();

      ctx.restore();
    }

    if (expandT < 0.35) {
      drawRegistrationTarget(
        ctx,
        cx,
        cy,
        10,
        hexWithAlpha(theme.ink, (1 - expandT / 0.35) * 0.6),
        hexWithAlpha(theme.accent, 1 - expandT / 0.35),
      );
    }

    // ------------------------------------------------------------------
    // LAYER 3 (0.54 -> 1.00): Continuous Tile Scatter -> Reform Grid
    // Tiles fade smoothly ON TOP of solid ground (zero cut at 0.62!)
    // ------------------------------------------------------------------
    const tilePresence = easeInOutCubic(clamp((p - 0.52) / 0.1, 0, 1));
    if (tilePresence > 0.01) {
      const localT = clamp((p - 0.56) / 0.44, 0, 1);
      const scatterEnv =
        localT < 0.5
          ? easeOutQuart(localT / 0.5)
          : 1 - easeInOutCubic((localT - 0.5) / 0.5);
      const reformT = easeInOutCubic(clamp((localT - 0.45) / 0.55, 0, 1));

      const gridPadX = w < 640 ? 28 : Math.min(180, w * 0.14);
      const gridPadY = h * 0.16;
      const gridW = w - gridPadX * 2;
      const gridH = h - gridPadY * 2;

      ctx.strokeStyle = hexWithAlpha(theme.ink, (0.12 + reformT * 0.24) * tilePresence);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 0; c <= this.cols; c++) {
        const gx = gridPadX + (gridW * c) / this.cols;
        ctx.moveTo(gx, gridPadY);
        ctx.lineTo(gx, gridPadY + gridH);
      }
      for (let r = 0; r <= this.rows; r++) {
        const gy = gridPadY + (gridH * r) / this.rows;
        ctx.moveTo(gridPadX, gy);
        ctx.lineTo(gridPadX + gridW, gy);
      }
      ctx.stroke();

      // REFORMED word rises gently behind the settling tiles
      ctx.save();
      ctx.globalAlpha = easeInOutCubic(clamp((localT - 0.25) / 0.5, 0, 1));
      ctx.translate(cx, cy);
      ctx.scale(lerp(0.88, 1, reformT), lerp(0.88, 1, reformT));
      ctx.font = `italic 400 ${Math.max(42, Math.min(116, Math.round(w * 0.088)))}px "Newsreader", Georgia, serif`;
      ctx.fillStyle = theme.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('REFORMED.', 0, 0);
      ctx.restore();

      const fullTileW = w / this.cols;
      const fullTileH = h / this.rows;
      const targetTileW = gridW / this.cols - 8;
      const targetTileH = gridH / this.rows - 8;

      for (let i = 0; i < this.tiles.length; i++) {
        const tile = this.tiles[i];
        const homeX = (tile.col + 0.5) * fullTileW;
        const homeY = (tile.row + 0.5) * fullTileH;
        const destX = gridPadX + (tile.col + 0.5) * (gridW / this.cols);
        const destY = gridPadY + (tile.row + 0.5) * (gridH / this.rows);

        const baseX = lerp(homeX, destX, reformT);
        const baseY = lerp(homeY, destY, reformT);
        const px = baseX + tile.scatterX * w * scatterEnv;
        const py = baseY + tile.scatterY * h * scatterEnv;
        const rot = tile.scatterRot * scatterEnv;
        const tw = lerp(fullTileW + 1, targetTileW, Math.max(reformT, scatterEnv * 0.45));
        const th = lerp(fullTileH + 1, targetTileH, Math.max(reformT, scatterEnv * 0.45));

        if (scatterEnv > 0.04) {
          ctx.strokeStyle = hexWithAlpha(theme.accent, scatterEnv * 0.48 * tilePresence);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(destX, destY);
          ctx.lineTo(px, py);
          ctx.stroke();
        }

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);

        const poly: Vec2[] = [
          { x: -tw * 0.5, y: -th * 0.5 },
          { x: tw * 0.5, y: -th * 0.5 },
          { x: tw * 0.5, y: th * 0.5 },
          { x: -tw * 0.5, y: th * 0.5 },
        ];

        ctx.fillStyle = tile.crimson
          ? theme.accent
          : mixHex(theme.ground, tile.hatch ? theme.brickFront : theme.seamGround, scatterEnv * 0.72 + reformT * 0.14);
        ctx.globalAlpha = tilePresence * lerp(1, tile.crimson ? 0.92 : 0.28, reformT);
        tracePolygon(ctx, poly);
        ctx.fill();

        if (tile.hatch) {
          drawPolygonHatching(ctx, poly, {
            stroke: hexWithAlpha(tile.crimson ? theme.ink : theme.ink, 0.24),
            angleDeg: -38,
            spacing: 6,
            lineWidth: 1,
          });
        }

        ctx.globalAlpha = tilePresence;
        ctx.strokeStyle = tile.crimson ? theme.accent : hexWithAlpha(theme.ink, 0.35 + scatterEnv * 0.25);
        ctx.lineWidth = 1;
        tracePolygon(ctx, poly);
        ctx.stroke();

        if (scatterEnv > 0.1 && i % 2 === 0) {
          ctx.strokeStyle = tile.crimson ? theme.ink : theme.accent;
          ctx.beginPath();
          ctx.moveTo(tw * 0.5 - 4, -th * 0.5 + 4);
          ctx.lineTo(tw * 0.5 + 4, -th * 0.5 + 4);
          ctx.moveTo(tw * 0.5, -th * 0.5);
          ctx.lineTo(tw * 0.5, -th * 0.5 + 8);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    const rulerColor = mixHex(theme.seamInk, theme.ink, bgMix);
    drawDraftingRuler(
      ctx,
      28,
      h - 26,
      w - (w >= 780 ? 112 : 56),
      false,
      36,
      hexWithAlpha(rulerColor, 0.36),
      theme.accent,
      p,
    );

    const phaseLabel =
      p < 0.38 ? '01 · EXPAND VOID' : p < 0.62 ? '02 · BECOME FORM' : p < 0.82 ? '03 · SCATTER' : '04 · REFORM GRID';
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`[ ${phaseLabel} · ${Math.round(p * 100)}% ]`, 28, h - 42);
  }
}
