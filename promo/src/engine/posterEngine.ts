import {
  findOption,
  findTheme,
  type RolledGenome,
} from '../data/genomePlates';
import {
  hexWithAlpha,
  mulberry32,
} from './math3d';
import {
  drawCompassRosette,
  drawCropMark,
  drawCrosshair,
  drawDraftingRuler,
  drawPolygonHatching,
  drawRegistrationTarget,
} from './hatching';

export function renderSpecimenPoster(
  canvas: HTMLCanvasElement,
  genome: RolledGenome,
  scaleFactor = 1,
): void {
  const baseW = 540;
  const baseH = 720;
  const w = Math.round(baseW * scaleFactor);
  const h = Math.round(baseH * scaleFactor);
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);

  const polOpt = findOption('surface_polarity', genome.surface_polarity);
  const accOpt = findOption('accent_strategy', genome.accent_strategy);
  const hookOpt = findOption('spatial_hook', genome.spatial_hook);
  const typeOpt = findOption('type_system', genome.type_system);
  const edgeOpt = findOption('edge_chrome', genome.edge_chrome);
  const motOpt = findOption('motion_signature', genome.motion_signature);
  const marOpt = findOption('human_margin_detail', genome.human_margin_detail);

  const matchedTheme = findTheme(genome.surface_polarity);
  const ground = polOpt.swatch ?? matchedTheme.ground;
  const ink = polOpt.secondary ?? matchedTheme.ink;
  const isLight = polOpt.polarityPref?.[0] === 'light';
  const seamGround = isLight ? '#171913' : '#f5f2eb';
  const seamInk = isLight ? '#f5f2eb' : '#171913';
  const accent = accOpt.swatch && accOpt.id !== 'mono-photo-voltage' ? accOpt.swatch : '#c92a2a';
  const muted = hexWithAlpha(ink, 0.56);

  const rand = mulberry32(genome.seed);

  // 1. Flat solid matte poster surface (ZERO gradients!)
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, baseW, baseH);

  // Secondary seam split band — proportion seeded by genome!
  const seamY = Math.round(280 + rand() * 140);
  ctx.fillStyle = seamGround;
  ctx.fillRect(0, seamY, baseW, baseH - seamY);

  // Outer crop marks
  drawCropMark(ctx, 18, 18, 1, 1, 14, hexWithAlpha(ink, 0.45));
  drawCropMark(ctx, baseW - 18, 18, -1, 1, 14, hexWithAlpha(ink, 0.45));
  drawCropMark(ctx, 18, baseH - 18, 1, -1, 14, hexWithAlpha(seamInk, 0.45));
  drawCropMark(ctx, baseW - 18, baseH - 18, -1, -1, 14, hexWithAlpha(seamInk, 0.45));

  // Sparse drafting crosshairs inside upper ground
  for (let gx = 68; gx < baseW - 40; gx += 102) {
    for (let gy = 86; gy < seamY - 24; gy += 92) {
      drawCrosshair(ctx, gx, gy, 4, hexWithAlpha(ink, 0.16));
    }
  }

  // 2. Sculpted centerpiece geometry responding to rolled spatial_hook
  const cx = baseW * 0.5;
  const brickW = 190 + rand() * 54;
  const brickH = 124 + rand() * 38;
  const bx = cx - brickW * 0.5 + (rand() - 0.5) * 38;
  const by = seamY - brickH * 0.5;

  // Cast shadow on lower band (pure flat hatched polygon)
  drawPolygonHatching(
    ctx,
    [
      { x: bx + 26, y: seamY },
      { x: bx + brickW + 34, y: seamY },
      { x: bx + brickW + 18, y: seamY + brickH * 0.85 },
      { x: bx + 14, y: seamY + brickH * 0.85 },
    ],
    {
      stroke: hexWithAlpha(seamInk, 0.24),
      angleDeg: -38,
      spacing: 5,
      lineWidth: 1,
      seed: genome.seed,
    },
  );

  // Upper brick mass
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, baseW, seamY);
  ctx.clip();
  ctx.fillStyle = accent;
  ctx.fillRect(bx, by, brickW, brickH);
  drawPolygonHatching(
    ctx,
    [
      { x: bx, y: by },
      { x: bx + brickW, y: by },
      { x: bx + brickW, y: by + brickH },
      { x: bx, y: by + brickH },
    ],
    {
      stroke: hexWithAlpha(ground, 0.3),
      angleDeg: 42,
      spacing: 5.5,
      lineWidth: 1,
      seed: genome.seed + 7,
    },
  );
  // Frog cavity inside brick
  ctx.fillStyle = ground;
  ctx.fillRect(bx + 26, by + 22, brickW - 52, brickH - 44);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(bx, by, brickW, brickH);
  ctx.restore();

  // Lower inverted wireframe half below seam
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, seamY, baseW, baseH - seamY);
  ctx.clip();
  ctx.strokeStyle = seamInk;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(bx, by, brickW, brickH);
  ctx.strokeRect(bx + 26, by + 22, brickW - 52, brickH - 44);
  ctx.strokeStyle = accent;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx + brickW, by + brickH);
  ctx.stroke();
  ctx.restore();

  // Razor horizontal crimson seam line
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, seamY + 0.5);
  ctx.lineTo(baseW, seamY + 0.5);
  ctx.stroke();
  drawRegistrationTarget(ctx, bx + brickW * 0.5, seamY, 9, hexWithAlpha(accent, 0.65), accent);

  // Compass rosette top-right
  drawCompassRosette(ctx, baseW - 76, 86, 28, (genome.seed % 360) * 0.02, ink, accent);

  // 3. Top header chrome
  ctx.font = '500 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = muted;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`[ OFFMOLD—FORMA / SEED ${genome.seed} ]`, 36, 36);
  ctx.fillStyle = accent;
  ctx.fillText(`${genome.job.toUpperCase()} · ${genome.energy.toUpperCase()}`, 36, 54);

  // 4. Colossal editorial serif poster headline
  ctx.font = '400 72px "Newsreader", Georgia, serif';
  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('offmold', 34, 152);
  ctx.font = 'italic 400 72px "Newsreader", Georgia, serif';
  ctx.fillText('forma', 34, 214);
  ctx.fillStyle = accent;
  ctx.fillRect(216, 206, 9, 9);

  // 5. Spec ledger on lower band (open canvas, 1px hairline dividers, zero boxes!)
  const rows: Array<[string, string]> = [
    ['01 HOOK', hookOpt.short],
    ['02 POLARITY', polOpt.short],
    ['03 SIGNAL', accOpt.short],
    ['04 TYPE', typeOpt.short],
    ['05 CHROME', edgeOpt.short],
    ['06 MOTION', motOpt.short],
    ['07 MARGIN', marOpt.short],
  ];

  const ledgerStartY = Math.max(seamY + 96, 486);
  const rowStep = 28;
  rows.forEach(([k, v], i) => {
    const ry = ledgerStartY + i * rowStep;
    if (ry > baseH - 42) return;
    ctx.strokeStyle = hexWithAlpha(seamInk, 0.16);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(36, ry + 8);
    ctx.lineTo(baseW - 36, ry + 8);
    ctx.stroke();

    ctx.font = '500 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = hexWithAlpha(seamInk, 0.56);
    ctx.textAlign = 'left';
    ctx.fillText(k, 36, ry);

    ctx.font = 'italic 400 17px "Newsreader", Georgia, serif';
    ctx.fillStyle = seamInk;
    ctx.textAlign = 'right';
    ctx.fillText(v, baseW - 36, ry);
  });

  // Footer ruler
  drawDraftingRuler(ctx, 36, baseH - 26, baseW - 72, false, 30, hexWithAlpha(seamInk, 0.4), accent, (genome.seed % 100) / 100);
}
