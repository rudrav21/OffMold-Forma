import { mulberry32, hexWithAlpha, type Vec2 } from './math3d';

export interface HatchStyle {
  stroke: string;
  angleDeg: number;
  spacing: number;
  lineWidth: number;
  crossHatch?: boolean;
  jitter?: number;
  seed?: number;
}

export function tracePolygon(ctx: CanvasRenderingContext2D, pts: Vec2[]): void {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
}

const hatchPatternCache = new Map<string, CanvasPattern | null>();
const stipplePatternCache = new Map<string, CanvasPattern | null>();

export function getCachedHatchPattern(
  ctx: CanvasRenderingContext2D,
  stroke: string,
  angleDeg: number,
  spacing: number,
  lineWidth = 1,
  crossHatch = false,
): CanvasPattern | null {
  const key = `${stroke}|${Math.round(angleDeg)}|${Math.round(spacing * 10)}|${lineWidth}|${crossHatch ? 1 : 0}`;
  const existing = hatchPatternCache.get(key);
  if (existing !== undefined) return existing;

  if (hatchPatternCache.size > 120) {
    hatchPatternCache.clear();
  }

  const size = Math.max(24, Math.min(96, Math.round(spacing * 6)));
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) {
    hatchPatternCache.set(key, null);
    return null;
  }

  const drawPass = (deg: number, gap: number, lw: number) => {
    octx.save();
    octx.translate(size * 0.5, size * 0.5);
    octx.rotate((deg * Math.PI) / 180);
    octx.strokeStyle = stroke;
    octx.lineWidth = lw;
    octx.beginPath();
    const span = size * 1.6;
    const steps = Math.ceil(span / Math.max(3, gap));
    for (let i = -steps; i <= steps; i++) {
      const y = i * gap;
      octx.moveTo(-span, y);
      octx.lineTo(span, y);
    }
    octx.stroke();
    octx.restore();
  };

  drawPass(angleDeg, spacing, lineWidth);
  if (crossHatch) {
    drawPass(angleDeg + 90, spacing * 1.2, Math.max(0.7, lineWidth * 0.85));
  }

  const pattern = ctx.createPattern(off, 'repeat');
  hatchPatternCache.set(key, pattern);
  return pattern;
}

export function getCachedStipplePattern(
  ctx: CanvasRenderingContext2D,
  color: string,
  dotSize = 1.1,
  seed = 77,
): CanvasPattern | null {
  const key = `${color}|${dotSize}|${seed}`;
  const existing = stipplePatternCache.get(key);
  if (existing !== undefined) return existing;
  if (stipplePatternCache.size > 60) {
    stipplePatternCache.clear();
  }

  const size = 48;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) {
    stipplePatternCache.set(key, null);
    return null;
  }

  const rand = mulberry32(seed);
  octx.fillStyle = color;
  for (let i = 0; i < 42; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = dotSize * (0.75 + rand() * 0.45);
    octx.fillRect(x, y, r, r);
  }

  const pattern = ctx.createPattern(off, 'repeat');
  stipplePatternCache.set(key, pattern);
  return pattern;
}

export function fillPolygonHatchCached(
  ctx: CanvasRenderingContext2D,
  pts: Vec2[],
  stroke: string,
  angleDeg: number,
  spacing: number,
  lineWidth = 1,
  crossHatch = false,
): void {
  const pattern = getCachedHatchPattern(ctx, stroke, angleDeg, spacing, lineWidth, crossHatch);
  if (!pattern) return;
  ctx.fillStyle = pattern;
  tracePolygon(ctx, pts);
  ctx.fill();
}

export function fillPolygonStippleCached(
  ctx: CanvasRenderingContext2D,
  pts: Vec2[],
  color: string,
  dotSize = 1.1,
): void {
  const pattern = getCachedStipplePattern(ctx, color, dotSize, 77);
  if (!pattern) return;
  ctx.fillStyle = pattern;
  tracePolygon(ctx, pts);
  ctx.fill();
}

export function drawPolygonHatching(
  ctx: CanvasRenderingContext2D,
  pts: Vec2[],
  style: HatchStyle,
): void {
  if (pts.length < 3 || style.spacing < 1.5) return;
  // Route directly to cached CanvasPattern for locked 60–120fps performance
  fillPolygonHatchCached(
    ctx,
    pts,
    style.stroke,
    style.angleDeg,
    Math.max(4, style.spacing),
    style.lineWidth,
    Boolean(style.crossHatch),
  );
}

export function drawPolygonStipple(
  ctx: CanvasRenderingContext2D,
  pts: Vec2[],
  color: string,
  density: number,
  seed = 77,
  dotSize = 1.05,
): void {
  if (pts.length < 3 || density <= 0.01) return;
  const pattern = getCachedStipplePattern(ctx, color, dotSize, seed);
  if (!pattern) return;
  ctx.fillStyle = pattern;
  tracePolygon(ctx, pts);
  ctx.fill();
}

export function drawCrosshair(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  lineWidth = 1,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
  ctx.restore();
}

export function drawCropMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dx: number,
  dy: number,
  len: number,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dx * len, y);
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + dy * len);
  ctx.stroke();
  ctx.restore();
}

export function drawRegistrationTarget(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  accent: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x - radius * 1.55, y);
  ctx.lineTo(x + radius * 1.55, y);
  ctx.moveTo(x, y - radius * 1.55);
  ctx.lineTo(x, y + radius * 1.55);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(1.5, radius * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDraftingRuler(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  vertical: boolean,
  tickCount: number,
  color: string,
  accentColor: string,
  activeFrac?: number,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (vertical) {
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + length);
  } else {
    ctx.moveTo(x, y);
    ctx.lineTo(x + length, y);
  }
  ctx.stroke();

  for (let i = 0; i <= tickCount; i++) {
    const f = i / tickCount;
    const major = i % 5 === 0;
    const mid = i % 10 === 0;
    let tickLen = mid ? 11 : major ? 7 : 3.5;

    let stroke = color;
    if (activeFrac !== undefined) {
      const dist = Math.abs(f - activeFrac);
      if (dist < 0.08) {
        const swell = 1 - dist / 0.08;
        tickLen += swell * 10;
        stroke = dist < 0.02 ? accentColor : color;
      }
    }

    ctx.strokeStyle = stroke;
    ctx.beginPath();
    if (vertical) {
      const py = y + f * length;
      ctx.moveTo(x, py);
      ctx.lineTo(x + tickLen, py);
    } else {
      const px = x + f * length;
      ctx.moveTo(px, y);
      ctx.lineTo(px, y - tickLen);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLeaderCallout(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  lx: number,
  ly: number,
  label: string,
  lineColor: string,
  textColor: string,
  accentColor: string,
  alignRight: boolean,
): void {
  const elbowX = alignRight ? lx - 16 : lx + 16;

  ctx.save();
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(ax, ay, 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = hexWithAlpha(accentColor, 0.45);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(ax, ay, 6.2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(elbowX, ly);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillStyle = textColor;
  ctx.textBaseline = 'middle';
  ctx.textAlign = alignRight ? 'left' : 'right';
  const textX = alignRight ? lx + 7 : lx - 7;
  ctx.fillText(label, textX, ly);
  ctx.restore();
}

export function drawCompassRosette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
  color: string,
  accent: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  ctx.strokeStyle = hexWithAlpha(color, 0.35);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const inner = i % 6 === 0 ? radius * 0.25 : i % 3 === 0 ? radius * 0.72 : radius * 0.85;
    ctx.strokeStyle = i === 0 ? accent : hexWithAlpha(color, i % 6 === 0 ? 0.68 : 0.28);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    ctx.stroke();
  }

  // Needle pointing south latitude
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.56);
  ctx.lineTo(3, 0);
  ctx.lineTo(-3, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawWobbledSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  amp: number,
  seed: number,
): void {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return;
  const steps = Math.max(3, Math.min(18, Math.floor(len / 14)));
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  const rand = mulberry32(seed);

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const disp = (rand() - 0.5) * 2 * amp * Math.sin(t * Math.PI);
    ctx.lineTo(x1 + (x2 - x1) * t + nx * disp, y1 + (y2 - y1) * t + ny * disp);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawLatitudeArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
  color: string,
  accent: string,
  label?: string,
): void {
  const s = (startDeg * Math.PI) / 180;
  const e = (endDeg * Math.PI) / 180;
  ctx.save();
  ctx.strokeStyle = hexWithAlpha(color, 0.35);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, s, e);
  ctx.stroke();

  const ticks = 12;
  for (let i = 0; i <= ticks; i++) {
    const a = s + ((e - s) * i) / ticks;
    const r0 = radius - (i % 3 === 0 ? 7 : 3);
    ctx.strokeStyle = i === ticks ? accent : hexWithAlpha(color, 0.5);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * (radius + 2), cy + Math.sin(a) * (radius + 2));
    ctx.stroke();
  }

  if (label) {
    const ma = (s + e) * 0.5;
    ctx.font = '500 9px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = hexWithAlpha(color, 0.72);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx + Math.cos(ma) * (radius + 16), cy + Math.sin(ma) * (radius + 16));
  }
  ctx.restore();
}
