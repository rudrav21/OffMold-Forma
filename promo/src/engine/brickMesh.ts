import {
  v3,
  v3Add,
  v3Scale,
  v3Sub,
  v3Cross,
  v3Norm,
  v3Lerp,
  mulberry32,
  valueNoise2D,
  type Vec3,
} from './math3d';
import type { BrickPoseName } from '../data/genomePlates';

export type FaceRole =
  | 'outer-top'
  | 'outer-front'
  | 'outer-side'
  | 'outer-back'
  | 'outer-bottom'
  | 'chamfer'
  | 'cavity-wall'
  | 'cavity-floor'
  | 'strata'
  | 'pin'
  | 'shard'
  | 'plinth';

export interface BrickFace {
  indices: number[];
  role: FaceRole;
  partId: string;
  axisIndex?: number;
  hatchDensity?: number;
}

export interface BrickEdge {
  a: number;
  b: number;
  role: 'silhouette' | 'seam' | 'wire' | 'tension' | 'hatch-guide';
  partId: string;
}

export interface BrickAnchor {
  id: string;
  label: string;
  vertexIndex: number;
  offset: Vec3;
  side: 'left' | 'right' | 'top' | 'bottom';
}

export interface BrickPartTransform {
  id: string;
  baseOffset: Vec3;
  explodedOffset: Vec3;
  fractureDir: Vec3;
  fractureSpin: Vec3;
  axisIndex?: number;
}

export interface BrickMeshData {
  vertices: Vec3[];
  partIds: string[];
  faces: BrickFace[];
  edges: BrickEdge[];
  anchors: BrickAnchor[];
  parts: Map<string, BrickPartTransform>;
  engravingLines: Array<{ a: Vec3; b: Vec3; partId: string; crimson?: boolean }>;
  erosionContours: Array<{ points: Vec3[]; partId: string }>;
  poseOffsets: Record<BrickPoseName, Record<string, { pos: Vec3; rot?: Vec3 }>>;
}

interface BoxBuilder {
  vertices: Vec3[];
  partIds: string[];
  faces: BrickFace[];
  edges: BrickEdge[];
}

function addBoxPart(
  builder: BoxBuilder,
  partId: string,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  roles: {
    top?: FaceRole;
    bottom?: FaceRole;
    front?: FaceRole;
    back?: FaceRole;
    left?: FaceRole;
    right?: FaceRole;
  } = {},
  axisIndex?: number,
  hatchDensity = 0.55,
  edgeRole: BrickEdge['role'] = 'silhouette',
): number[] {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const hd = d * 0.5;
  const base = builder.vertices.length;

  const corners: Vec3[] = [
    v3(cx - hw, cy - hh, cz - hd),
    v3(cx + hw, cy - hh, cz - hd),
    v3(cx + hw, cy + hh, cz - hd),
    v3(cx - hw, cy + hh, cz - hd),
    v3(cx - hw, cy - hh, cz + hd),
    v3(cx + hw, cy - hh, cz + hd),
    v3(cx + hw, cy + hh, cz + hd),
    v3(cx - hw, cy + hh, cz + hd),
  ];

  for (const c of corners) {
    builder.vertices.push(c);
    builder.partIds.push(partId);
  }

  const faceDefs: Array<[number[], FaceRole]> = [
    [[base + 4, base + 5, base + 6, base + 7], roles.front ?? 'outer-front'],
    [[base + 1, base + 0, base + 3, base + 2], roles.back ?? 'outer-back'],
    [[base + 3, base + 7, base + 6, base + 2], roles.top ?? 'outer-top'],
    [[base + 0, base + 1, base + 5, base + 4], roles.bottom ?? 'outer-bottom'],
    [[base + 0, base + 4, base + 7, base + 3], roles.left ?? 'outer-side'],
    [[base + 5, base + 1, base + 2, base + 6], roles.right ?? 'outer-side'],
  ];

  for (const [indices, role] of faceDefs) {
    builder.faces.push({ indices, role, partId, axisIndex, hatchDensity });
  }

  const edgePairs: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];

  for (const [a, b] of edgePairs) {
    builder.edges.push({ a: base + a, b: base + b, role: edgeRole, partId });
  }

  return [base, base + 1, base + 2, base + 3, base + 4, base + 5, base + 6, base + 7];
}

function addChamferedSlab(
  builder: BoxBuilder,
  partId: string,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  chamfer: number,
  primaryRole: FaceRole = 'outer-top',
  frontRole: FaceRole = 'outer-front',
  sideRole: FaceRole = 'outer-side',
  hatchDensity = 0.6,
): number[] {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const hd = d * 0.5;
  const ch = Math.min(chamfer, hw * 0.28, hh * 0.35, hd * 0.28);
  const base = builder.vertices.length;

  const ring = (y: number, inset: number): Vec3[] => [
    v3(cx - hw + inset, y, cz + hd),
    v3(cx + hw - inset, y, cz + hd),
    v3(cx + hw, y, cz + hd - inset),
    v3(cx + hw, y, cz - hd + inset),
    v3(cx + hw - inset, y, cz - hd),
    v3(cx - hw + inset, y, cz - hd),
    v3(cx - hw, y, cz - hd + inset),
    v3(cx - hw, y, cz + hd - inset),
  ];

  const r0 = ring(cy - hh, ch * 0.85);
  const r1 = ring(cy - hh + ch * 0.55, 0);
  const r2 = ring(cy + hh - ch * 0.55, 0);
  const r3 = ring(cy + hh, ch * 0.85);

  const allRings = [r0, r1, r2, r3];
  for (const r of allRings) {
    for (const p of r) {
      builder.vertices.push(p);
      builder.partIds.push(partId);
    }
  }

  const idx = (ringIdx: number, i: number) => base + ringIdx * 8 + (i % 8);

  // Bottom and top octagonal caps
  builder.faces.push({
    indices: [0, 7, 6, 5, 4, 3, 2, 1].map((i) => idx(0, i)),
    role: 'outer-bottom',
    partId,
    hatchDensity: 0.9,
  });
  builder.faces.push({
    indices: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => idx(3, i)),
    role: primaryRole,
    partId,
    hatchDensity: hatchDensity * 0.5,
  });

  // Side bevels and walls
  for (let i = 0; i < 8; i++) {
    const ni = (i + 1) % 8;
    const isCorner = i % 2 === 1;
    const wallRole: FaceRole = isCorner
      ? 'chamfer'
      : i === 0
        ? frontRole
        : i === 4
          ? 'outer-back'
          : sideRole;

    builder.faces.push({
      indices: [idx(0, i), idx(0, ni), idx(1, ni), idx(1, i)],
      role: 'chamfer',
      partId,
      hatchDensity: 0.85,
    });
    builder.faces.push({
      indices: [idx(1, i), idx(1, ni), idx(2, ni), idx(2, i)],
      role: wallRole,
      partId,
      hatchDensity,
    });
    builder.faces.push({
      indices: [idx(2, i), idx(2, ni), idx(3, ni), idx(3, i)],
      role: 'chamfer',
      partId,
      hatchDensity: 0.35,
    });

    builder.edges.push({ a: idx(3, i), b: idx(3, ni), role: 'silhouette', partId });
    builder.edges.push({ a: idx(0, i), b: idx(0, ni), role: 'silhouette', partId });
    if (!isCorner) {
      builder.edges.push({ a: idx(1, i), b: idx(2, i), role: 'seam', partId });
      builder.edges.push({ a: idx(1, ni), b: idx(2, ni), role: 'seam', partId });
    }
  }

  return [idx(3, 0), idx(3, 1), idx(3, 4), idx(3, 5), idx(0, 0), idx(0, 1)];
}

function addFrogWallRing(
  builder: BoxBuilder,
  partId: string,
  cx: number,
  topY: number,
  cz: number,
  outerW: number,
  outerD: number,
  innerW: number,
  innerD: number,
  depth: number,
): void {
  const hw = outerW * 0.5;
  const hd = outerD * 0.5;
  const ihw = innerW * 0.5;
  const ihd = innerD * 0.5;

  const rimThicknessX = hw - ihw;
  const rimThicknessZ = hd - ihd;

  // Build four raised masonry rim rails framing the recessed brick frog cavity
  addBoxPart(
    builder,
    partId,
    cx,
    topY + depth * 0.5,
    cz + ihd + rimThicknessZ * 0.5,
    outerW,
    depth,
    rimThicknessZ,
    { top: 'outer-top', front: 'outer-front', back: 'cavity-wall', left: 'outer-side', right: 'outer-side' },
    undefined,
    0.45,
    'silhouette',
  );
  addBoxPart(
    builder,
    partId,
    cx,
    topY + depth * 0.5,
    cz - ihd - rimThicknessZ * 0.5,
    outerW,
    depth,
    rimThicknessZ,
    { top: 'outer-top', front: 'cavity-wall', back: 'outer-back', left: 'outer-side', right: 'outer-side' },
    undefined,
    0.48,
    'silhouette',
  );
  addBoxPart(
    builder,
    partId,
    cx - ihw - rimThicknessX * 0.5,
    topY + depth * 0.5,
    cz,
    rimThicknessX,
    depth,
    innerD,
    { top: 'outer-top', left: 'outer-side', right: 'cavity-wall' },
    undefined,
    0.5,
    'silhouette',
  );
  addBoxPart(
    builder,
    partId,
    cx + ihw + rimThicknessX * 0.5,
    topY + depth * 0.5,
    cz,
    rimThicknessX,
    depth,
    innerD,
    { top: 'outer-top', left: 'cavity-wall', right: 'outer-side' },
    undefined,
    0.5,
    'silhouette',
  );

  // Recessed floor plate
  const base = builder.vertices.length;
  const fy = topY + 0.015;
  const floorPts: Vec3[] = [
    v3(cx - ihw, fy, cz + ihd),
    v3(cx + ihw, fy, cz + ihd),
    v3(cx + ihw, fy, cz - ihd),
    v3(cx - ihw, fy, cz - ihd),
  ];
  for (const p of floorPts) {
    builder.vertices.push(p);
    builder.partIds.push(partId);
  }
  builder.faces.push({
    indices: [base, base + 1, base + 2, base + 3],
    role: 'cavity-floor',
    partId,
    hatchDensity: 0.92,
  });
  builder.edges.push({ a: base, b: base + 1, role: 'seam', partId });
  builder.edges.push({ a: base + 1, b: base + 2, role: 'seam', partId });
  builder.edges.push({ a: base + 2, b: base + 3, role: 'seam', partId });
  builder.edges.push({ a: base + 3, b: base, role: 'seam', partId });
}

function addFractureShard(
  builder: BoxBuilder,
  partId: string,
  origin: Vec3,
  size: Vec3,
  seed: number,
): void {
  const rand = mulberry32(seed);
  const hw = size.x * 0.5;
  const hh = size.y * 0.5;
  const hd = size.z * 0.5;
  const jitter = () => (rand() - 0.5) * 0.085;
  const base = builder.vertices.length;

  const pts: Vec3[] = [
    v3(origin.x - hw + jitter(), origin.y - hh + jitter() * 0.5, origin.z + hd + jitter()),
    v3(origin.x + hw * 0.85 + jitter(), origin.y - hh, origin.z + hd * 0.72),
    v3(origin.x + hw + jitter(), origin.y - hh + jitter() * 0.4, origin.z - hd + jitter()),
    v3(origin.x - hw * 0.65, origin.y - hh, origin.z - hd * 0.9),
    v3(origin.x - hw * 0.7 + jitter(), origin.y + hh, origin.z + hd * 0.55),
    v3(origin.x + hw * 0.55, origin.y + hh * 0.8 + jitter(), origin.z + hd * 0.35),
    v3(origin.x + hw * 0.45 + jitter(), origin.y + hh * 0.65, origin.z - hd * 0.7),
    v3(origin.x - hw * 0.8, origin.y + hh * 0.9, origin.z - hd * 0.35),
  ];

  for (const p of pts) {
    builder.vertices.push(p);
    builder.partIds.push(partId);
  }

  const tris: number[][] = [
    [0, 1, 5, 4],
    [1, 2, 6, 5],
    [2, 3, 7, 6],
    [3, 0, 4, 7],
    [4, 5, 6, 7],
    [3, 2, 1, 0],
  ];

  for (const f of tris) {
    builder.faces.push({
      indices: f.map((k) => base + k),
      role: 'shard',
      partId,
      hatchDensity: 0.72,
    });
  }

  for (let i = 0; i < 4; i++) {
    const ni = (i + 1) % 4;
    builder.edges.push({ a: base + i, b: base + ni, role: 'silhouette', partId });
    builder.edges.push({ a: base + i + 4, b: base + ni + 4, role: 'silhouette', partId });
    builder.edges.push({ a: base + i, b: base + i + 4, role: 'silhouette', partId });
  }
}

function addBlockLettersForma(
  engravingLines: BrickMeshData['engravingLines'],
  partId: string,
  cx: number,
  y: number,
  cz: number,
  scaleX: number,
  scaleZ: number,
): void {
  const glyphs: Record<string, Array<[number, number, number, number]>> = {
    F: [
      [0, -0.5, 0, 0.5],
      [0, -0.5, 0.65, -0.5],
      [0, 0, 0.5, 0],
    ],
    O: [
      [0, -0.5, 0.65, -0.5],
      [0.65, -0.5, 0.65, 0.5],
      [0.65, 0.5, 0, 0.5],
      [0, 0.5, 0, -0.5],
    ],
    R: [
      [0, -0.5, 0, 0.5],
      [0, -0.5, 0.62, -0.5],
      [0.62, -0.5, 0.62, -0.02],
      [0.62, -0.02, 0, -0.02],
      [0.24, -0.02, 0.65, 0.5],
    ],
    M: [
      [0, 0.5, 0, -0.5],
      [0, -0.5, 0.36, 0.08],
      [0.36, 0.08, 0.72, -0.5],
      [0.72, -0.5, 0.72, 0.5],
    ],
    A: [
      [0, 0.5, 0.33, -0.5],
      [0.33, -0.5, 0.66, 0.5],
      [0.14, 0.14, 0.52, 0.14],
    ],
  };

  const word = 'FORMA';
  const step = 0.96 * scaleX;
  const startX = cx - ((word.length - 1) * step + 0.65 * scaleX) * 0.5;

  for (let i = 0; i < word.length; i++) {
    const segs = glyphs[word[i]] ?? [];
    const ox = startX + i * step;
    for (const [x1, z1, x2, z2] of segs) {
      engravingLines.push({
        a: v3(ox + x1 * scaleX, y, cz + z1 * scaleZ),
        b: v3(ox + x2 * scaleX, y, cz + z2 * scaleZ),
        partId,
        crimson: i === 2,
      });
    }
  }
}

export function buildBrickMonolith(): BrickMeshData {
  const builder: BoxBuilder = {
    vertices: [],
    partIds: [],
    faces: [],
    edges: [],
  };
  const parts = new Map<string, BrickPartTransform>();
  const engravingLines: BrickMeshData['engravingLines'] = [];
  const erosionContours: BrickMeshData['erosionContours'] = [];

  const registerPart = (
    id: string,
    explodedOffset: Vec3,
    fractureDir: Vec3,
    fractureSpin: Vec3,
    axisIndex?: number,
  ) => {
    parts.set(id, {
      id,
      baseOffset: v3(0, 0, 0),
      explodedOffset,
      fractureDir,
      fractureSpin,
      axisIndex,
    });
  };

  // 1. Lower Kiln Base Plinth
  registerPart('base-plinth', v3(0, -0.68, 0), v3(0, -0.95, 0.08), v3(0.08, -0.05, 0.03));
  const plinthCorners = addChamferedSlab(
    builder,
    'base-plinth',
    0,
    -0.54,
    0,
    2.58,
    0.42,
    1.36,
    0.09,
    'plinth',
    'outer-front',
    'outer-side',
    0.76,
  );

  // 2. Left & Right Lower Structural Half-Blocks (seam splits vertically!)
  registerPart('shell-left', v3(-0.62, -0.14, 0.14), v3(-1.18, -0.18, 0.34), v3(-0.14, -0.22, 0.16));
  addBoxPart(
    builder,
    'shell-left',
    -0.66,
    -0.06,
    0,
    1.22,
    0.56,
    1.24,
    { top: 'outer-top', front: 'outer-front', back: 'outer-back', left: 'outer-side', right: 'cavity-wall' },
    undefined,
    0.62,
    'silhouette',
  );

  registerPart('shell-right', v3(0.62, -0.12, -0.16), v3(1.22, -0.12, -0.32), v3(0.12, 0.24, -0.18));
  addBoxPart(
    builder,
    'shell-right',
    0.66,
    -0.06,
    0,
    1.22,
    0.56,
    1.24,
    { top: 'outer-top', front: 'outer-front', back: 'outer-back', left: 'cavity-wall', right: 'outer-side' },
    undefined,
    0.58,
    'silhouette',
  );

  // 3. Seven Sliding Internal Genome Strata Plates (exposed when exploded!)
  const plateCount = 7;
  for (let i = 0; i < plateCount; i++) {
    const pid = `strata-${i}`;
    const frac = i / (plateCount - 1);
    const py = -0.18 + frac * 0.66;
    const xSlide = (i % 2 === 0 ? 1 : -1) * (0.48 + (i % 3) * 0.24);
    const zSlide = (frac - 0.5) * 0.56;
    registerPart(
      pid,
      v3(xSlide, (frac - 0.5) * 0.55, zSlide),
      v3(xSlide * 1.45, (frac - 0.35) * 0.9, zSlide * 1.35),
      v3((i - 3) * 0.05, (i % 2 === 0 ? 1 : -1) * 0.14, (i - 3) * 0.04),
      i,
    );
    const pw = 1.88 - (i % 3) * 0.16;
    const pd = 0.92 - (i % 2) * 0.08;
    addBoxPart(
      builder,
      pid,
      0,
      py,
      0,
      pw,
      0.068,
      pd,
      { top: 'strata', bottom: 'outer-bottom', front: 'strata', back: 'strata', left: 'chamfer', right: 'chamfer' },
      i,
      0.32 + frac * 0.45,
      'seam',
    );
    // Add thin engraved index ticks along front edge of each stratum plate
    for (let t = 0; t <= 8; t++) {
      const tx = -pw * 0.44 + (t / 8) * pw * 0.88;
      const tickH = t % 4 === 0 ? 0.032 : 0.018;
      engravingLines.push({
        a: v3(tx, py - tickH * 0.5, pd * 0.502),
        b: v3(tx, py + tickH * 0.5, pd * 0.502),
        partId: pid,
        crimson: t === i,
      });
    }
  }

  // 4. Upper Frog Crown Collar (the iconic recessed stamped face of a real casting brick)
  registerPart('crown-frog', v3(0, 0.72, 0.06), v3(-0.08, 1.05, 0.18), v3(-0.18, 0.12, -0.08));
  addFrogWallRing(builder, 'crown-frog', 0, 0.24, 0, 2.54, 1.32, 1.66, 0.68, 0.34);
  addBlockLettersForma(engravingLines, 'crown-frog', 0, 0.268, 0, 0.26, 0.29);

  // Corner brass registration plugs on the crown rim
  const pinCoords: Array<[number, number]> = [
    [-1.08, 0.5],
    [1.08, 0.5],
    [-1.08, -0.5],
    [1.08, -0.5],
  ];
  for (let i = 0; i < pinCoords.length; i++) {
    const [px, pz] = pinCoords[i];
    const pid = `pin-${i}`;
    registerPart(pid, v3(px * 0.4, 1.08, pz * 0.5), v3(px * 0.8, 1.4, pz * 0.9), v3(0.4, 0.4, 0.2));
    addBoxPart(builder, pid, px, 0.60, pz, 0.09, 0.08, 0.09, { top: 'pin', front: 'pin', left: 'pin', right: 'pin' }, undefined, 0.2, 'wire');
  }

  // 5. Detached Kiln Fracture Shards (hovering loose as the mold breaks)
  const shardSpecs: Array<{ id: string; origin: Vec3; size: Vec3; seed: number; exp: Vec3; dir: Vec3 }> = [
    { id: 'shard-0', origin: v3(-1.42, 0.34, 0.48), size: v3(0.28, 0.18, 0.22), seed: 101, exp: v3(-0.92, 0.68, 0.56), dir: v3(-1.5, 0.95, 0.8) },
    { id: 'shard-1', origin: v3(1.48, 0.18, 0.44), size: v3(0.32, 0.21, 0.18), seed: 202, exp: v3(1.04, 0.46, 0.64), dir: v3(1.62, 0.55, 0.92) },
    { id: 'shard-2', origin: v3(1.24, -0.44, -0.68), size: v3(0.24, 0.15, 0.25), seed: 303, exp: v3(0.88, -0.58, -0.78), dir: v3(1.38, -0.75, -1.1) },
    { id: 'shard-3', origin: v3(-1.32, -0.38, -0.62), size: v3(0.22, 0.16, 0.2), seed: 404, exp: v3(-0.98, -0.62, -0.74), dir: v3(-1.45, -0.82, -1.0) },
    { id: 'shard-4', origin: v3(0.08, 0.78, -0.58), size: v3(0.26, 0.12, 0.18), seed: 505, exp: v3(0.18, 1.18, -0.76), dir: v3(0.28, 1.62, -0.95) },
    { id: 'shard-5', origin: v3(-0.82, 0.72, 0.52), size: v3(0.16, 0.12, 0.14), seed: 606, exp: v3(-0.68, 1.04, 0.84), dir: v3(-1.05, 1.38, 1.12) },
  ];

  for (const s of shardSpecs) {
    registerPart(s.id, s.exp, s.dir, v3(0.65, -0.55, 0.48));
    addFractureShard(builder, s.id, s.origin, s.size, s.seed);
  }

  // 6. Outer Architectural Drafting Wire Cage (zero solid faces, pure CAD tension frame)
  const cageBase = builder.vertices.length;
  const cw = 1.62;
  const ch = 0.96;
  const cd = 0.96;
  const cageCorners: Vec3[] = [
    v3(-cw, -ch, -cd),
    v3(cw, -ch, -cd),
    v3(cw, ch, -cd),
    v3(-cw, ch, -cd),
    v3(-cw, -ch, cd),
    v3(cw, -ch, cd),
    v3(cw, ch, cd),
    v3(-cw, ch, cd),
  ];
  registerPart('wire-cage', v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0));
  for (const c of cageCorners) {
    builder.vertices.push(c);
    builder.partIds.push('wire-cage');
  }
  const cagePairs: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  for (const [a, b] of cagePairs) {
    builder.edges.push({ a: cageBase + a, b: cageBase + b, role: 'wire', partId: 'wire-cage' });
  }

  // Internal diagonal crimson tension wires across cage corners
  builder.edges.push({ a: cageBase + 0, b: cageBase + 6, role: 'tension', partId: 'wire-cage' });
  builder.edges.push({ a: cageBase + 3, b: cageBase + 5, role: 'tension', partId: 'wire-cage' });

  // 7. Patagonia Wind-Erosion Surface Contour Lines along front masonry wall
  for (let row = 0; row < 5; row++) {
    const y = -0.30 + row * 0.11;
    const pts: Vec3[] = [];
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const x = -1.24 + t * 2.48;
      const warp = (valueNoise2D(t * 4.5, row * 1.9, 5172) - 0.5) * 0.045;
      pts.push(v3(x, y + warp, 0.625));
    }
    erosionContours.push({
      points: pts,
      partId: row < 2 ? 'shell-left' : 'shell-right',
    });
  }

  // 8. Fine registration crosshair lines on plinth front
  for (let k = -2; k <= 2; k++) {
    const x = k * 0.52;
    engravingLines.push({
      a: v3(x, -0.62, 0.684),
      b: v3(x, -0.46, 0.684),
      partId: 'base-plinth',
      crimson: k === 0,
    });
    engravingLines.push({
      a: v3(x - 0.06, -0.54, 0.684),
      b: v3(x + 0.06, -0.54, 0.684),
      partId: 'base-plinth',
      crimson: k === 0,
    });
  }

  // 9. Named Callout Anchors pinned via razor leader lines
  const anchors: BrickAnchor[] = [
    { id: 'A', label: '[ FROG · STAMP 001 ]', vertexIndex: cageBase + 7, offset: v3(-0.35, 0.25, 0), side: 'left' },
    { id: 'B', label: '[ 7 STRATA · GENOME ]', vertexIndex: cageBase + 5, offset: v3(0.32, 0.08, 0), side: 'right' },
    { id: 'C', label: '[ SEAM · 51.72° S ]', vertexIndex: plinthCorners[1], offset: v3(0.38, -0.22, 0), side: 'right' },
    { id: 'D', label: '[ 0px · NO GRADIENT ]', vertexIndex: cageBase + 4, offset: v3(-0.38, -0.18, 0), side: 'left' },
  ];

  // 10. Seven Artifact-Keyed Sculptural Morph Poses
  const poseOffsets: BrickMeshData['poseOffsets'] = {
    monolith: {},
    exploded: {
      'base-plinth': { pos: v3(0, -0.58, 0) },
      'shell-left': { pos: v3(-0.42, -0.10, 0.12) },
      'shell-right': { pos: v3(0.42, -0.10, -0.12) },
      'crown-frog': { pos: v3(0, 0.62, 0.04) },
      'strata-0': { pos: v3(-0.38, -0.20, 0.18) },
      'strata-1': { pos: v3(0.44, -0.12, -0.14) },
      'strata-2': { pos: v3(-0.56, 0.00, -0.22) },
      'strata-3': { pos: v3(0.60, 0.10, 0.16) },
      'strata-4': { pos: v3(-0.40, 0.20, 0.24) },
      'strata-5': { pos: v3(0.48, 0.28, -0.18) },
      'strata-6': { pos: v3(-0.24, 0.36, 0.08) },
    },
    cantilever: {
      'base-plinth': { pos: v3(-0.52, -0.12, 0) },
      'shell-left': { pos: v3(-0.22, 0.04, 0.18) },
      'shell-right': { pos: v3(0.66, 0.18, -0.12) },
      'crown-frog': { pos: v3(0.76, 0.28, 0.08) },
      'strata-0': { pos: v3(0.18, -0.06, 0) },
      'strata-2': { pos: v3(0.42, 0.10, 0.05) },
      'strata-4': { pos: v3(0.64, 0.20, -0.08) },
      'strata-6': { pos: v3(0.88, 0.28, 0.12) },
    },
    split: {
      'base-plinth': { pos: v3(0, -0.22, 0) },
      'shell-left': { pos: v3(-0.88, 0.0, 0.20) },
      'shell-right': { pos: v3(0.88, 0.0, -0.20) },
      'crown-frog': { pos: v3(0, 0.42, 0) },
      'strata-1': { pos: v3(0, -0.08, 0.34) },
      'strata-3': { pos: v3(0, 0.08, -0.32) },
      'strata-5': { pos: v3(0, 0.22, 0.26) },
    },
    plinth: {
      'base-plinth': { pos: v3(0, -0.36, 0) },
      'crown-frog': { pos: v3(0, 0.14, 0), rot: v3(0, 0.12, 0) },
      'strata-0': { pos: v3(0.08, -0.22, 0.04) },
      'strata-1': { pos: v3(-0.08, -0.16, -0.04) },
      'strata-2': { pos: v3(0.10, -0.10, 0.04) },
      'strata-3': { pos: v3(-0.10, -0.04, -0.04) },
      'strata-4': { pos: v3(0.12, 0.02, 0.04) },
      'strata-5': { pos: v3(-0.12, 0.08, -0.04) },
      'strata-6': { pos: v3(0.14, 0.14, 0.04) },
    },
    stepped: {
      'base-plinth': { pos: v3(-0.36, -0.32, 0) },
      'shell-left': { pos: v3(-0.18, -0.04, 0.06) },
      'shell-right': { pos: v3(0.28, 0.18, -0.06) },
      'crown-frog': { pos: v3(0.56, 0.42, 0.08) },
      'strata-0': { pos: v3(-0.30, -0.16, 0) },
      'strata-2': { pos: v3(0.02, 0.02, 0) },
      'strata-4': { pos: v3(0.30, 0.20, 0) },
      'strata-6': { pos: v3(0.54, 0.36, 0) },
    },
    fractured: {
      'base-plinth': { pos: v3(-0.08, -0.38, 0.06), rot: v3(0.05, -0.06, -0.03) },
      'shell-left': { pos: v3(-0.78, -0.08, 0.26), rot: v3(-0.12, -0.18, 0.14) },
      'shell-right': { pos: v3(0.76, 0.04, -0.24), rot: v3(0.14, 0.20, -0.12) },
      'crown-frog': { pos: v3(0.10, 0.56, 0.14), rot: v3(-0.16, 0.10, -0.09) },
      'strata-0': { pos: v3(-0.52, -0.14, 0.34), rot: v3(0.08, 0.12, -0.06) },
      'strata-2': { pos: v3(0.58, 0.02, -0.28), rot: v3(-0.06, -0.14, 0.08) },
      'strata-4': { pos: v3(-0.42, 0.20, -0.34), rot: v3(0.10, 0.06, 0.09) },
      'strata-6': { pos: v3(0.46, 0.34, 0.32), rot: v3(-0.08, 0.16, -0.05) },
      'shard-0': { pos: v3(-0.72, 0.52, 0.44) },
      'shard-1': { pos: v3(0.84, 0.34, 0.52) },
      'shard-2': { pos: v3(0.70, -0.44, -0.58) },
      'shard-3': { pos: v3(-0.78, -0.50, -0.56) },
      'shard-4': { pos: v3(0.18, 0.96, -0.60) },
      'shard-5': { pos: v3(-0.54, 0.84, 0.66) },
    },
  };

  return {
    vertices: builder.vertices,
    partIds: builder.partIds,
    faces: builder.faces,
    edges: builder.edges,
    anchors,
    parts,
    engravingLines,
    erosionContours,
    poseOffsets,
  };
}

export function transformBrickVertex(
  mesh: BrickMeshData,
  index: number,
  explode: number,
  fracture: number,
  pose: BrickPoseName,
  poseBlend: number,
  time: number,
): Vec3 {
  const base = mesh.vertices[index];
  const pid = mesh.partIds[index];
  const part = mesh.parts.get(pid);
  if (!part) return base;

  const pOff = mesh.poseOffsets[pose]?.[pid];
  let x = base.x;
  let y = base.y;
  let z = base.z;

  // Apply gentle hover breath strictly on loose shards and internal strata
  const isShard = pid.startsWith('shard-');
  const isStrata = pid.startsWith('strata-');
  const drift = isShard
    ? Math.sin(time * 0.9 + index * 0.35) * 0.04
    : isStrata
      ? Math.sin(time * 0.65 + (part.axisIndex ?? 0) * 0.7) * 0.015 * (0.35 + explode)
      : 0;

  if (pOff) {
    x += pOff.pos.x * poseBlend;
    y += pOff.pos.y * poseBlend;
    z += pOff.pos.z * poseBlend;
  }

  x += part.explodedOffset.x * explode + part.fractureDir.x * fracture;
  y += part.explodedOffset.y * explode + part.fractureDir.y * fracture + drift;
  z += part.explodedOffset.z * explode + part.fractureDir.z * fracture;

  if (fracture > 0.001 && (isShard || pid === 'crown-frog' || pid.startsWith('shell-'))) {
    const spin = fracture * 0.48;
    const ry = part.fractureSpin.y * spin;
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const rx = x * c + z * s;
    const rz = -x * s + z * c;
    x = rx;
    z = rz;
  }

  return v3(x, y, z);
}

export function faceNormalFromVertices(verts: Vec3[], indices: number[]): Vec3 {
  if (indices.length < 3) return v3(0, 1, 0);
  const a = verts[indices[0]];
  const b = verts[indices[1]];
  const c = verts[indices[2]];
  return v3Norm(v3Cross(v3Sub(b, a), v3Sub(c, a)));
}

export function faceCentroid(verts: Vec3[], indices: number[]): Vec3 {
  if (indices.length === 0) return v3();
  let sum = v3();
  for (let i = 0; i < indices.length; i++) {
    sum = v3Add(sum, verts[indices[i]]);
  }
  return v3Scale(sum, 1 / indices.length);
}

export function lerpPoseVector(a: Vec3, b: Vec3, t: number): Vec3 {
  return v3Lerp(a, b, t);
}
