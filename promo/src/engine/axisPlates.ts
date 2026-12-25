import {
  clamp,
  contrastRatio,
  easeInOutCubic,
  easeOutExpo,
  easeOutQuart,
  hexWithAlpha,
  lerp,
  mixHex,
} from './math3d';
import {
  drawCompassRosette,
  drawCrosshair,
  drawDraftingRuler,
  drawPolygonHatching,
  drawRegistrationTarget,
} from './hatching';
import type { ArtifactTheme, AxisKey } from '../data/genomePlates';

export interface AxisRenderParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  axis: AxisKey;
  selectedId: string;
  theme: ArtifactTheme;
  time: number;
  pointerX: number;
  pointerY: number;
}

export function renderAxisPlate(params: AxisRenderParams): void {
  const { ctx, width, height, axis, theme } = params;
  ctx.clearRect(0, 0, width, height);

  // Clean open-canvas matte surface — zero boxes, zero gradients
  ctx.fillStyle = theme.ground;
  ctx.fillRect(0, 0, width, height);

  // Whisper-thin corner crosshair grid framing the plate
  const pad = 22;
  drawCrosshair(ctx, pad, pad, 5, hexWithAlpha(theme.ink, 0.25));
  drawCrosshair(ctx, width - pad, pad, 5, hexWithAlpha(theme.ink, 0.25));
  drawCrosshair(ctx, pad, height - pad, 5, hexWithAlpha(theme.ink, 0.25));
  drawCrosshair(ctx, width - pad, height - pad, 5, hexWithAlpha(theme.ink, 0.25));

  switch (axis) {
    case 'spatial_hook':
      renderSpatialHookPlate(params);
      break;
    case 'surface_polarity':
      renderPolarityPlate(params);
      break;
    case 'accent_strategy':
      renderAccentPlate(params);
      break;
    case 'type_system':
      renderTypePlate(params);
      break;
    case 'edge_chrome':
      renderEdgeChromePlate(params);
      break;
    case 'motion_signature':
      renderMotionPlate(params);
      break;
    case 'human_margin_detail':
      renderMarginPlate(params);
      break;
  }
}

function renderSpatialHookPlate({
  ctx,
  width,
  height,
  selectedId,
  theme,
  time,
  pointerX,
}: AxisRenderParams): void {
  const ink = theme.ink;
  const muted = hexWithAlpha(ink, 0.35);
  const accent = theme.accent;
  const cx = width * 0.5;
  const cy = height * 0.5;
  const m = 34;
  const innerW = width - m * 2;
  const innerH = height - m * 2;
  const wave = Math.sin(time * 1.15);

  ctx.save();
  ctx.strokeStyle = hexWithAlpha(ink, 0.16);
  ctx.lineWidth = 1;
  ctx.strokeRect(m, m, innerW, innerH);

  switch (selectedId) {
    case 'sweeping-ribbon': {
      // Single continuous crisp vector ribbon weaving across bands
      ctx.beginPath();
      const steps = 60;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = m + t * innerW;
        const y = cy + Math.sin(t * Math.PI * 2.2 + time * 1.2) * innerH * 0.28;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#2e46f5';
      ctx.lineWidth = 18;
      ctx.stroke();
      ctx.strokeStyle = '#7af7f0';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.font = '400 28px "Newsreader", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('thread', cx, cy + 8);
      break;
    }

    case 'seam-straddler': {
      // Split light/dark plane with chamfered brick straddling the seam
      ctx.fillStyle = theme.seamGround;
      ctx.fillRect(m, cy, innerW, innerH * 0.5);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(m, cy);
      ctx.lineTo(width - m, cy);
      ctx.stroke();
      const bw = innerW * 0.42;
      const bh = innerH * 0.44;
      const shift = Math.sin(time * 0.9) * 14 + (pointerX - 0.5) * 20;
      // Top half on dark
      ctx.save();
      ctx.beginPath();
      ctx.rect(m, m, innerW, innerH * 0.5);
      ctx.clip();
      ctx.fillStyle = theme.brickFront;
      ctx.fillRect(cx - bw * 0.5 + shift, cy - bh * 0.5, bw, bh);
      ctx.strokeStyle = ink;
      ctx.strokeRect(cx - bw * 0.5 + shift, cy - bh * 0.5, bw, bh);
      ctx.restore();
      // Bottom half inverted drafting blueprint on bone
      ctx.save();
      ctx.beginPath();
      ctx.rect(m, cy, innerW, innerH * 0.5);
      ctx.clip();
      ctx.fillStyle = hexWithAlpha(theme.seamInk, 0.12);
      ctx.fillRect(cx - bw * 0.5 + shift, cy - bh * 0.5, bw, bh);
      drawPolygonHatching(
        ctx,
        [
          { x: cx - bw * 0.5 + shift, y: cy - bh * 0.5 },
          { x: cx + bw * 0.5 + shift, y: cy - bh * 0.5 },
          { x: cx + bw * 0.5 + shift, y: cy + bh * 0.5 },
          { x: cx - bw * 0.5 + shift, y: cy + bh * 0.5 },
        ],
        { stroke: theme.seamInk, angleDeg: -35, spacing: 5, lineWidth: 1, seed: 22 },
      );
      ctx.strokeStyle = theme.seamInk;
      ctx.strokeRect(cx - bw * 0.5 + shift, cy - bh * 0.5, bw, bh);
      ctx.restore();
      break;
    }

    case 'shadow-over-type': {
      ctx.font = '400 38px "Newsreader", Georgia, serif';
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('EDITION', cx, cy + 6);
      const sx = cx + 18 + Math.sin(time * 0.9) * 14;
      const sy = cy - 18;
      // Flat hatched cast shadow directly across editorial serif
      drawPolygonHatching(
        ctx,
        [
          { x: sx - 28, y: sy - 42 },
          { x: sx + 48, y: sy - 20 },
          { x: sx + 48, y: sy + 64 },
          { x: sx - 28, y: sy + 42 },
        ],
        { stroke: hexWithAlpha(accent, 0.55), angleDeg: 45, spacing: 4.5, lineWidth: 1, seed: 19 },
      );
      ctx.fillStyle = theme.brickFront;
      ctx.fillRect(sx - 44, sy - 54, 62, 86);
      ctx.strokeStyle = ink;
      ctx.strokeRect(sx - 44, sy - 54, 62, 86);
      break;
    }

    case 'slit-scrub-filmstrip': {
      const count = 11;
      const activeIdx = Math.floor(((Math.sin(time * 0.55) + 1) * 0.5) * (count - 0.01));
      let x = m + 16;
      const totalSpace = innerW - 32;
      const unit = totalSpace / (count + 2.8);
      for (let i = 0; i < count; i++) {
        const isAct = i === activeIdx;
        const w = isAct ? unit * 3.4 : unit * 0.78;
        const h = isAct ? innerH * 0.72 : innerH * 0.36;
        ctx.fillStyle = isAct ? theme.brickFront : hexWithAlpha(ink, 0.16);
        ctx.fillRect(x, cy - h * 0.5, Math.max(4, w - 3), h);
        if (isAct) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.25;
          ctx.strokeRect(x, cy - h * 0.5, w - 3, h);
        }
        x += w;
      }
      break;
    }

    case 'sparse-orbit-grid': {
      const tiles = [
        { x: -0.34, y: -0.28, w: 0.16, h: 0.22 },
        { x: 0.26, y: -0.30, w: 0.14, h: 0.18 },
        { x: -0.36, y: 0.16, w: 0.12, h: 0.18 },
        { x: 0.22, y: 0.18, w: 0.18, h: 0.22 },
        { x: 0.02, y: -0.36, w: 0.10, h: 0.12 },
      ];
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        const drift = Math.sin(time * 0.8 + i) * 5;
        ctx.fillStyle = i === 0 ? theme.brickFront : hexWithAlpha(ink, 0.18);
        ctx.fillRect(
          cx + t.x * innerW,
          cy + t.y * innerH + drift,
          t.w * innerW,
          t.h * innerH,
        );
      }
      ctx.font = 'italic 400 26px "Newsreader", Georgia, serif';
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.fillText('void.', cx, cy + 8);
      break;
    }

    case 'cropped-watermark-numerals': {
      ctx.save();
      ctx.beginPath();
      ctx.rect(m, m, innerW, innerH);
      ctx.clip();
      ctx.font = '500 164px "Newsreader", Georgia, serif';
      ctx.fillStyle = accent;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText('26', m - 8 + wave * 8, height - m + 44);
      ctx.fillStyle = ink;
      ctx.fillRect(cx - 12, m + 28, 74, 52);
      ctx.fillStyle = theme.brickTop;
      ctx.fillRect(cx + 38, m + 64, 82, 56);
      ctx.restore();
      break;
    }

    case 'diagonal-tension-wires': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(m, height - m);
      ctx.lineTo(width - m, m + 20);
      ctx.moveTo(m + 20, m);
      ctx.lineTo(width - m, height - m - 26);
      ctx.stroke();
      ctx.fillStyle = hexWithAlpha(ink, 0.14);
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(innerW, innerH) * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.stroke();
      drawRegistrationTarget(ctx, cx, cy, 12, muted, accent);
      break;
    }

    case 'asymmetric-gallery-filter': {
      const topY = m + 22;
      ctx.font = '400 14px "Newsreader", Georgia, serif';
      ctx.fillStyle = ink;
      ctx.textAlign = 'left';
      ctx.fillText('We cast [ Forms ⌄ ] for [ Print ⌄ ]', m + 18, topY);
      // 1/3 + 2/3 unboxed hairline gallery rows
      const leftW = innerW * 0.29;
      ctx.fillStyle = hexWithAlpha(ink, 0.18);
      ctx.fillRect(m + 18, topY + 26, leftW, innerH * 0.56);
      ctx.fillStyle = theme.brickFront;
      ctx.fillRect(m + 28 + leftW, topY + 26, innerW * 0.59, innerH * 0.56);
      break;
    }

    case 'per-word-chip-cluster': {
      const chips = [
        { t: 'OFF', pill: true, bg: '#e8e4f5', x: m + 24, y: m + 42 },
        { t: 'MOLD', pill: false, bg: '#fff056', x: m + 104, y: m + 56 },
        { t: 'ZERO', pill: true, bg: '#fbdbf7', x: m + 54, y: m + 114 },
        { t: 'BOX', pill: false, bg: '#edf3d4', x: m + 148, y: m + 122 },
      ];
      ctx.font = '600 16px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const c of chips) {
        const w = 78;
        const h = 36;
        ctx.fillStyle = c.bg;
        if (c.pill) {
          ctx.beginPath();
          ctx.roundRect(c.x, c.y, w, h, 18);
          ctx.fill();
        } else {
          ctx.fillRect(c.x, c.y, w, h);
        }
        ctx.fillStyle = '#141414';
        ctx.fillText(c.t, c.x + w * 0.5, c.y + h * 0.5 + 1);
      }
      break;
    }

    case 'void-typography-plane': {
      ctx.font = '400 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = muted;
      ctx.textAlign = 'left';
      ctx.fillText('75% OPEN VOID', m + 16, m + 24);
      ctx.font = '400 32px "Newsreader", Georgia, serif';
      ctx.fillStyle = ink;
      ctx.fillText('silence', m + 16, height - m - 28);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(width - m - 22, m + 22, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'hardware-monument-stillness': {
      const mw = innerW * 0.24;
      const mh = innerH * 0.62;
      ctx.fillStyle = mixHex(theme.ground, ink, 0.2);
      ctx.fillRect(cx - mw * 0.5, cy - mh * 0.5, mw, mh);
      ctx.strokeStyle = ink;
      ctx.strokeRect(cx - mw * 0.5, cy - mh * 0.5, mw, mh);
      // Die-cut horizontal dial & recessed orange dot
      ctx.beginPath();
      ctx.arc(cx, cy - mh * 0.16, mw * 0.26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ff4d00';
      ctx.fillRect(cx - 5, cy + mh * 0.18, 10, 10);
      break;
    }

    case 'horizontal-poster-deck': {
      const offset = Math.sin(time * 0.7) * 26;
      const sw = innerW * 0.36;
      const sh = innerH * 0.62;
      for (let i = -1; i <= 1; i++) {
        const sx = cx + i * (sw + 14) + offset - sw * 0.5;
        ctx.fillStyle = theme.seamGround;
        ctx.fillRect(sx, cy - sh * 0.5, sw, sh);
        if (i === 0) {
          ctx.fillStyle = '#2e46f5';
          ctx.beginPath();
          ctx.arc(sx + sw * 0.5, cy, 22, 0, Math.PI * 2);
          ctx.fill();
          drawCrosshair(ctx, sx + sw * 0.5, cy, 10, theme.seamGround, 1.5);
        }
      }
      break;
    }

    case 'crosshair-drafting-grid': {
      const cols = 4;
      const rows = 3;
      ctx.strokeStyle = hexWithAlpha(ink, 0.22);
      for (let c = 1; c < cols; c++) {
        const x = m + (innerW * c) / cols;
        ctx.beginPath();
        ctx.moveTo(x, m);
        ctx.lineTo(x, height - m);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        const y = m + (innerH * r) / rows;
        ctx.beginPath();
        ctx.moveTo(m, y);
        ctx.lineTo(width - m, y);
        ctx.stroke();
      }
      for (let c = 1; c < cols; c++) {
        for (let r = 1; r < rows; r++) {
          drawCrosshair(ctx, m + (innerW * c) / cols, m + (innerH * r) / rows, 6, accent, 1);
        }
      }
      break;
    }

    case 'solid-color-matte-archive': {
      const colors = ['#c92a2a', '#2e46f5', '#eccb55', '#3d5239'];
      const sz = Math.min(innerW, innerH) * 0.34;
      colors.forEach((col, i) => {
        const colI = i % 2;
        const rowI = Math.floor(i / 2);
        const x = cx - sz - 6 + colI * (sz + 12);
        const y = cy - sz - 6 + rowI * (sz + 12);
        ctx.fillStyle = col;
        ctx.fillRect(x, y, sz, sz);
      });
      break;
    }

    case 'dot-grid-matrix-canvas': {
      const gap = 14;
      for (let x = m + gap; x < width - m; x += gap) {
        for (let y = m + gap; y < height - m; y += gap) {
          const d = Math.hypot(x - cx, y - cy);
          const hot = d < 46 + wave * 12;
          ctx.fillStyle = hot ? accent : hexWithAlpha(ink, 0.32);
          ctx.fillRect(x - 1, y - 1, hot ? 3 : 2, hot ? 3 : 2);
        }
      }
      break;
    }

    case 'graph-paper-canvas': {
      ctx.strokeStyle = hexWithAlpha(ink, 0.14);
      for (let x = m; x <= width - m; x += 18) {
        ctx.beginPath();
        ctx.moveTo(x, m);
        ctx.lineTo(x, height - m);
        ctx.stroke();
      }
      for (let y = m; y <= height - m; y += 18) {
        ctx.beginPath();
        ctx.moveTo(m, y);
        ctx.lineTo(width - m, y);
        ctx.stroke();
      }
      ctx.fillStyle = ink;
      ctx.fillRect(cx - 56, cy - 30, 48, 34);
      ctx.fillStyle = theme.brickFront;
      ctx.fillRect(cx + 8, cy - 12, 54, 42);
      break;
    }

    case 'oversized-arrow-action-rows': {
      const labels = ['CAST', 'STRATA', 'INDEX'];
      labels.forEach((lbl, i) => {
        const y = m + 38 + i * (innerH * 0.3);
        ctx.strokeStyle = hexWithAlpha(ink, 0.25);
        ctx.beginPath();
        ctx.moveTo(m + 14, y + 20);
        ctx.lineTo(width - m - 14, y + 20);
        ctx.stroke();
        ctx.font = '400 22px "Newsreader", Georgia, serif';
        ctx.fillStyle = i === 0 ? ink : muted;
        ctx.textAlign = 'left';
        ctx.fillText(lbl, m + 16, y);
        ctx.fillStyle = i === 0 ? accent : muted;
        ctx.textAlign = 'right';
        ctx.fillText('→', width - m - 16, y);
      });
      break;
    }
  }
  ctx.restore();
}

function renderPolarityPlate({
  ctx,
  width,
  height,
  theme,
  time,
  pointerX,
}: AxisRenderParams): void {
  const m = 32;
  const innerW = width - m * 2;
  const innerH = height - m * 2;
  const splitFrac = clamp(0.5 + Math.sin(time * 0.55) * 0.16 + (pointerX - 0.5) * 0.15, 0.24, 0.76);
  const splitX = m + innerW * splitFrac;

  // Left solid dark ground / right solid bone ground (ZERO gradients!)
  ctx.fillStyle = theme.ground;
  ctx.fillRect(m, m, splitX - m, innerH);
  ctx.fillStyle = theme.seamGround;
  ctx.fillRect(splitX, m, width - m - splitX, innerH);

  // Overlapping optical specimen typography flipping sharply across seam
  ctx.save();
  ctx.font = '400 44px "Newsreader", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.beginPath();
  ctx.rect(m, m, splitX - m, innerH);
  ctx.clip();
  ctx.fillStyle = theme.ink;
  ctx.fillText('Aa 01', m + innerW * 0.5, height * 0.44);
  ctx.restore();

  ctx.save();
  ctx.font = '400 44px "Newsreader", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.beginPath();
  ctx.rect(splitX, m, width - m - splitX, innerH);
  ctx.clip();
  ctx.fillStyle = theme.seamInk;
  ctx.fillText('Aa 01', m + innerW * 0.5, height * 0.44);
  ctx.restore();

  // Caliper contrast ratio arc meter
  const ratio = contrastRatio(theme.ground, theme.ink);
  const ratioLight = contrastRatio(theme.seamGround, theme.seamInk);
  const arcY = height - m - 36;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(splitX, m);
  ctx.lineTo(splitX, height - m);
  ctx.stroke();

  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = theme.ink;
  ctx.textAlign = 'left';
  ctx.fillText(`${theme.ground.toUpperCase()}  ${ratio.toFixed(1)}:1`, m + 10, arcY);
  ctx.fillStyle = theme.seamInk;
  ctx.textAlign = 'right';
  ctx.fillText(`${ratioLight.toFixed(1)}:1  ${theme.seamGround.toUpperCase()}`, width - m - 10, arcY);
}

function renderAccentPlate({
  ctx,
  width,
  height,
  selectedId,
  theme,
  time,
}: AxisRenderParams): void {
  const m = 32;
  const innerW = width - m * 2;
  const innerH = height - m * 2;
  const swatchMap: Record<string, { primary: string; secondary?: string; pct: number }> = {
    'mono-photo-voltage': { primary: theme.ink, pct: 0 },
    'vermilion-signal': { primary: '#ff3b1d', pct: 3.5 },
    'industrial-orange': { primary: '#ff4d00', pct: 2.8 },
    'crimson-hairline': { primary: '#c92a2a', pct: 1.4 },
    'cobalt-to-cyan-thread': { primary: '#2e46f5', secondary: '#7af7f0', pct: 4.5 },
    'brass-foil': { primary: '#eccb55', pct: 2.2 },
    'pastel-chip-set': { primary: '#e8e4f5', secondary: '#fff056', pct: 12 },
  };
  const spec = swatchMap[selectedId] ?? swatchMap['crimson-hairline'];

  // Visual 98% quiet monochrome vs. exact signal-ink ratio grid
  const cols = 20;
  const rows = 10;
  const cw = innerW / cols;
  const ch = (innerH - 44) / rows;
  const litCells = Math.max(selectedId === 'mono-photo-voltage' ? 0 : 2, Math.round((spec.pct / 100) * cols * rows));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const isSignal = idx < litCells;
      ctx.fillStyle = isSignal
        ? idx % 2 === 1 && spec.secondary
          ? spec.secondary
          : spec.primary
        : hexWithAlpha(theme.ink, idx % 3 === 0 ? 0.1 : 0.04);
      ctx.fillRect(m + c * cw + 1, m + r * ch + 1, cw - 2, ch - 2);
    }
  }

  // Sweeping signal caliper hairline
  const hx = m + ((Math.sin(time * 0.9) + 1) * 0.5) * innerW;
  ctx.strokeStyle = spec.primary;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(hx, m);
  ctx.lineTo(hx, m + rows * ch);
  ctx.stroke();

  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = theme.ink;
  ctx.textAlign = 'left';
  ctx.fillText(`SIGNAL BUDGET: ${spec.pct.toFixed(1)}%`, m, height - m - 8);
  ctx.fillStyle = spec.primary;
  ctx.textAlign = 'right';
  ctx.fillText(spec.primary.toUpperCase(), width - m, height - m - 8);
}

function renderTypePlate({
  ctx,
  width,
  height,
  selectedId,
  theme,
  time,
}: AxisRenderParams): void {
  const m = 32;
  const baseline = height * 0.62;
  const capLine = baseline - 54;
  const xLine = baseline - 30;
  const descLine = baseline + 16;

  // Typography anatomy ruler lines
  const lines = [
    { y: capLine, lbl: 'CAP' },
    { y: xLine, lbl: 'X-H' },
    { y: baseline, lbl: 'BASE' },
    { y: descLine, lbl: 'DESC' },
  ];
  ctx.font = '400 9px "IBM Plex Mono", monospace';
  for (const ln of lines) {
    ctx.strokeStyle = ln.lbl === 'BASE' ? theme.accent : hexWithAlpha(theme.ink, 0.22);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(m, ln.y);
    ctx.lineTo(width - m, ln.y);
    ctx.stroke();
    ctx.fillStyle = ln.lbl === 'BASE' ? theme.accent : theme.muted;
    ctx.textAlign = 'right';
    ctx.fillText(ln.lbl, width - m, ln.y - 3);
  }

  const italicMode = Math.sin(time * 0.9) > 0;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (selectedId === 'single-grotesk-colossal') {
    ctx.font = '600 64px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.ink;
    ctx.fillText('Ag01', m, baseline);
  } else if (selectedId === 'intentional-three-voice-clash') {
    ctx.font = '700 44px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.accent;
    ctx.fillText('F/', m, baseline);
    ctx.font = 'italic 400 54px "Newsreader", Georgia, serif';
    ctx.fillStyle = theme.ink;
    ctx.fillText('rm', m + 56, baseline);
    ctx.font = '400 18px "IBM Plex Mono", monospace';
    ctx.fillText('[03]', m + 128, baseline - 12);
  } else {
    ctx.font = `${italicMode ? 'italic ' : ''}400 68px "Newsreader", Georgia, serif`;
    ctx.fillStyle = theme.ink;
    ctx.fillText('Rg', m, baseline);
    ctx.font = '500 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.fillText('[ INDEX · 0.92 ]', m + 104, baseline - 2);
  }

  // Optical tracking caliper ticks
  drawDraftingRuler(ctx, m, height - 34, width - m * 2, false, 24, hexWithAlpha(theme.ink, 0.35), theme.accent, (Math.sin(time) + 1) * 0.5);
}

function renderEdgeChromePlate({
  ctx,
  width,
  height,
  selectedId,
  theme,
  time,
}: AxisRenderParams): void {
  const cx = width * 0.5;
  const cy = height * 0.5;
  const s = Math.min(width, height) * 0.25;
  const pulse = (Math.sin(time * 1.1) + 1) * 0.5;

  if (selectedId === 'capsules-only-for-actions' || selectedId === 'alternating-pill-rect-clash') {
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - s * 1.4, cy - 24, s * 1.25, 48, 24);
    ctx.stroke();
    ctx.fillStyle = theme.accent;
    ctx.fillRect(cx + 12, cy - 24, s * 1.2, 48);
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.ink;
    ctx.textAlign = 'center';
    ctx.fillText('R=999PX', cx - s * 0.78, cy + 3);
    ctx.fillStyle = '#fff';
    ctx.fillText('R=0PX', cx + 12 + s * 0.6, cy + 3);
  } else if (selectedId === 'four-corner-micro-pins') {
    const pad = 34;
    ctx.strokeStyle = hexWithAlpha(theme.ink, 0.2);
    ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
    const pins = [
      [pad, pad],
      [width - pad, pad],
      [pad, height - pad],
      [width - pad, height - pad],
    ];
    pins.forEach(([px, py]) => {
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'center';
    ctx.fillText('OPEN CENTER · 92%', cx, cy + 4);
  } else {
    // Raw 0px museum corner microscope
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - s, cy + s * 0.6);
    ctx.lineTo(cx - s, cy - s * 0.6);
    ctx.lineTo(cx + s, cy - s * 0.6);
    ctx.stroke();

    // Microscope reticle locked on sharp 90° vertex
    const r = 24 + pulse * 8;
    drawRegistrationTarget(ctx, cx - s, cy - s * 0.6, r, hexWithAlpha(theme.ink, 0.35), theme.accent);
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = theme.ink;
    ctx.textAlign = 'left';
    ctx.fillText('RADIUS: 0.00PX', cx - s + 28, cy + 12);
    ctx.fillStyle = theme.muted;
    ctx.fillText('SHADOW: NONE', cx - s + 28, cy + 28);
  }
}

function renderMotionPlate({
  ctx,
  width,
  height,
  selectedId,
  theme,
  time,
}: AxisRenderParams): void {
  const m = 34;
  const w = width - m * 2;
  const h = height - m * 2 - 18;
  const top = m;
  const bottom = top + h;

  // Axis frame
  ctx.strokeStyle = hexWithAlpha(theme.ink, 0.25);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(m, top);
  ctx.lineTo(m, bottom);
  ctx.lineTo(width - m, bottom);
  ctx.stroke();

  const evalCurve = (t: number): number => {
    switch (selectedId) {
      case 'single-scale-tilt-intrusion':
        return easeInOutCubic(t);
      case 'focus-to-color-swell':
        return easeOutQuart(t);
      case 'parallax-watermark-drift':
        return lerp(t, easeInOutCubic(t), 0.55);
      case 'sculptural-stillness':
        return t > 0.48 && t < 0.52 ? 1 : 0.06;
      case 'dual-mode-perspective-switch':
        return t < 0.5 ? 0 : 1;
      default:
        return easeOutExpo(t);
    }
  };

  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const x = m + t * w;
    const y = bottom - evalCurve(t) * (h - 14);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Animated traveling dot riding the exact physics curve
  const phase = (time * 0.42) % 1;
  const px = m + phase * w;
  const py = bottom - evalCurve(phase) * (h - 14);

  ctx.strokeStyle = hexWithAlpha(theme.accent, 0.45);
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(px, bottom);
  ctx.lineTo(px, py);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  ctx.arc(px, py, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = theme.muted;
  ctx.textAlign = 'left';
  ctx.fillText(`T=${phase.toFixed(2)}`, m, height - 18);
  ctx.textAlign = 'right';
  ctx.fillText(`Y=${evalCurve(phase).toFixed(2)}`, width - m, height - 18);
}

function renderMarginPlate({
  ctx,
  width,
  height,
  selectedId,
  theme,
  time,
}: AxisRenderParams): void {
  const cx = width * 0.5;
  const cy = height * 0.5;

  if (selectedId === 'radial-pie-dots') {
    const r = Math.min(width, height) * 0.24;
    const p = (time * 0.35) % 1;
    ctx.strokeStyle = hexWithAlpha(theme.ink, 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r - 4, -Math.PI * 0.5, -Math.PI * 0.5 + p * Math.PI * 2);
    ctx.closePath();
    ctx.fill();
  } else if (selectedId === 'tick-bar-ruler') {
    drawDraftingRuler(
      ctx,
      36,
      cy + 14,
      width - 72,
      false,
      32,
      hexWithAlpha(theme.ink, 0.45),
      theme.accent,
      (Math.sin(time * 0.7) + 1) * 0.5,
    );
  } else if (selectedId === 'live-presence-dot') {
    const pulse = (Math.sin(time * 3) + 1) * 0.5;
    ctx.strokeStyle = hexWithAlpha(theme.accent, 0.25 + pulse * 0.5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 12 + pulse * 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawCompassRosette(ctx, cx, cy, Math.min(width, height) * 0.28, time * 0.5, theme.ink, theme.accent);
  }
}
