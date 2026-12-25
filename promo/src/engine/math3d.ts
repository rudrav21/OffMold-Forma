export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

export interface Mat4 {
  m: Float64Array;
}

export interface Camera3D {
  position: Vec3;
  target: Vec3;
  fov: number;
  near: number;
  orthoScale: number;
  useOrtho: boolean;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  w: number;
  depth: number;
  visible: boolean;
}

export interface SpringState {
  value: number;
  velocity: number;
  target: number;
}

export const v3 = (x = 0, y = 0, z = 0): Vec3 => ({ x, y, z });

export const v3Add = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.x + b.x,
  y: a.y + b.y,
  z: a.z + b.z,
});

export const v3Sub = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
});

export const v3Scale = (a: Vec3, s: number): Vec3 => ({
  x: a.x * s,
  y: a.y * s,
  z: a.z * s,
});

export const v3Dot = (a: Vec3, b: Vec3): number =>
  a.x * b.x + a.y * b.y + a.z * b.z;

export const v3Cross = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

export const v3LenSq = (a: Vec3): number => a.x * a.x + a.y * a.y + a.z * a.z;

export const v3Len = (a: Vec3): number => Math.sqrt(v3LenSq(a));

export const v3Norm = (a: Vec3): Vec3 => {
  const l = v3Len(a);
  return l > 1e-8 ? { x: a.x / l, y: a.y / l, z: a.z / l } : { x: 0, y: 1, z: 0 };
};

export const v3Lerp = (a: Vec3, b: Vec3, t: number): Vec3 => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  z: a.z + (b.z - a.z) * t,
});

export const v3RotateX = (p: Vec3, angle: number): Vec3 => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
};

export const v3RotateY = (p: Vec3, angle: number): Vec3 => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
};

export const v3RotateZ = (p: Vec3, angle: number): Vec3 => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z };
};

export const v3RotateEuler = (p: Vec3, rx: number, ry: number, rz: number): Vec3 =>
  v3RotateZ(v3RotateX(v3RotateY(p, ry), rx), rz);

export const v3Midpoint = (pts: Vec3[]): Vec3 => {
  if (pts.length === 0) return v3();
  let x = 0;
  let y = 0;
  let z = 0;
  for (let i = 0; i < pts.length; i++) {
    x += pts[i].x;
    y += pts[i].y;
    z += pts[i].z;
  }
  const inv = 1 / pts.length;
  return { x: x * inv, y: y * inv, z: z * inv };
};

export const v3FaceNormal = (a: Vec3, b: Vec3, c: Vec3): Vec3 =>
  v3Norm(v3Cross(v3Sub(b, a), v3Sub(c, a)));

export const quatIdentity = (): Quat => ({ x: 0, y: 0, z: 0, w: 1 });

export const quatFromAxisAngle = (axis: Vec3, angle: number): Quat => {
  const n = v3Norm(axis);
  const half = angle * 0.5;
  const s = Math.sin(half);
  return { x: n.x * s, y: n.y * s, z: n.z * s, w: Math.cos(half) };
};

export const quatMul = (a: Quat, b: Quat): Quat => ({
  x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
  y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
  z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
});

export const quatNorm = (q: Quat): Quat => {
  const l = Math.sqrt(q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w);
  return l > 1e-8 ? { x: q.x / l, y: q.y / l, z: q.z / l, w: q.w / l } : quatIdentity();
};

export const quatApply = (q: Quat, v: Vec3): Vec3 => {
  const uv = v3Cross({ x: q.x, y: q.y, z: q.z }, v);
  const uuv = v3Cross({ x: q.x, y: q.y, z: q.z }, uv);
  return v3Add(v, v3Scale(v3Add(v3Scale(uv, q.w), uuv), 2));
};

export const mat4Identity = (): Mat4 => {
  const m = new Float64Array(16);
  m[0] = 1;
  m[5] = 1;
  m[10] = 1;
  m[15] = 1;
  return { m };
};

export const mat4Mul = (a: Mat4, b: Mat4): Mat4 => {
  const out = new Float64Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a.m[0 * 4 + r] * b.m[c * 4 + 0] +
        a.m[1 * 4 + r] * b.m[c * 4 + 1] +
        a.m[2 * 4 + r] * b.m[c * 4 + 2] +
        a.m[3 * 4 + r] * b.m[c * 4 + 3];
    }
  }
  return { m: out };
};

export const mat4Translate = (x: number, y: number, z: number): Mat4 => {
  const out = mat4Identity();
  out.m[12] = x;
  out.m[13] = y;
  out.m[14] = z;
  return out;
};

export const mat4Scale = (x: number, y: number, z: number): Mat4 => {
  const out = mat4Identity();
  out.m[0] = x;
  out.m[5] = y;
  out.m[10] = z;
  return out;
};

export const mat4RotateX = (rad: number): Mat4 => {
  const out = mat4Identity();
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  out.m[5] = c;
  out.m[6] = s;
  out.m[9] = -s;
  out.m[10] = c;
  return out;
};

export const mat4RotateY = (rad: number): Mat4 => {
  const out = mat4Identity();
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  out.m[0] = c;
  out.m[2] = -s;
  out.m[8] = s;
  out.m[10] = c;
  return out;
};

export const mat4RotateZ = (rad: number): Mat4 => {
  const out = mat4Identity();
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  out.m[0] = c;
  out.m[1] = s;
  out.m[4] = -s;
  out.m[5] = c;
  return out;
};

export const mat4TransformPoint = (mat: Mat4, p: Vec3): Vec3 => {
  const m = mat.m;
  return {
    x: m[0] * p.x + m[4] * p.y + m[8] * p.z + m[12],
    y: m[1] * p.x + m[5] * p.y + m[9] * p.z + m[13],
    z: m[2] * p.x + m[6] * p.y + m[10] * p.z + m[14],
  };
};

export interface CameraBasis {
  right: Vec3;
  up: Vec3;
  forward: Vec3;
  pos: Vec3;
}

export const buildCameraBasis = (cam: Camera3D): CameraBasis => {
  const forward = v3Norm(v3Sub(cam.target, cam.position));
  const worldUp = Math.abs(forward.y) > 0.98 ? v3(0, 0, -1) : v3(0, 1, 0);
  const right = v3Norm(v3Cross(forward, worldUp));
  const up = v3Cross(right, forward);
  return { right, up, forward, pos: cam.position };
};

export const projectPoint = (
  p: Vec3,
  basis: CameraBasis,
  cam: Camera3D,
  width: number,
  height: number,
  centerX = width * 0.5,
  centerY = height * 0.5,
): ProjectedPoint => {
  const rel = v3Sub(p, basis.pos);
  const cx = v3Dot(rel, basis.right);
  const cy = v3Dot(rel, basis.up);
  const cz = v3Dot(rel, basis.forward);

  if (cam.useOrtho) {
    const unit = Math.min(width, height) * cam.orthoScale;
    return {
      x: centerX + cx * unit,
      y: centerY - cy * unit,
      z: cz,
      w: 1,
      depth: cz,
      visible: cz > -100,
    };
  }

  const safeZ = Math.max(cz, cam.near);
  const focal = (Math.min(width, height) * 0.5) / Math.tan((cam.fov * Math.PI) / 360);
  const inv = focal / safeZ;
  return {
    x: centerX + cx * inv,
    y: centerY - cy * inv,
    z: cz,
    w: inv,
    depth: cz,
    visible: cz > cam.near,
  };
};

export const clamp = (v: number, min: number, max: number): number =>
  v < min ? min : v > max ? max : v;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const easeOutQuart = (t: number): number => 1 - Math.pow(1 - t, 4);

export const easeOutExpo = (t: number): number =>
  t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

export const createSpring = (initial = 0): SpringState => ({
  value: initial,
  velocity: 0,
  target: initial,
});

export const stepSpring = (
  s: SpringState,
  dt: number,
  stiffness = 140,
  damping = 22,
): number => {
  const clampedDt = Math.min(dt, 0.05);
  const force = (s.target - s.value) * stiffness;
  const accel = force - s.velocity * damping;
  s.velocity += accel * clampedDt;
  s.value += s.velocity * clampedDt;
  return s.value;
};

export const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const hash2 = (x: number, y: number, seed: number): number => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

export const valueNoise2D = (x: number, y: number, seed = 42): number => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, seed);
  const b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed);
  const d = hash2(xi + 1, yi + 1, seed);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
};

export const fbm2D = (x: number, y: number, octaves = 4, seed = 42): number => {
  let total = 0;
  let amp = 0.5;
  let freq = 1;
  let maxAmp = 0;
  for (let i = 0; i < octaves; i++) {
    total += valueNoise2D(x * freq, y * freq, seed + i * 31) * amp;
    maxAmp += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return total / maxAmp;
};

export const parseHex = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const full =
    h.length === 3 ? h[0] + h[0] + h[1] + h[1] + h[2] + h[2] : h.padEnd(6, '0');
  const num = parseInt(full.slice(0, 6), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

export const rgbToHex = (r: number, g: number, b: number): string => {
  const to = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
};

export const mixHex = (a: string, b: string, t: number): string => {
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  return rgbToHex(lerp(ar, br, t), lerp(ag, bg, t), lerp(ab, bb, t));
};

export const hexWithAlpha = (hex: string, alpha: number): string => {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
};

export const relativeLuminance = (hex: string): number => {
  const [r, g, b] = parseHex(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (a: string, b: string): number => {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
};

export const computeLambert = (normal: Vec3, lightDir: Vec3): number =>
  clamp(v3Dot(v3Norm(normal), v3Norm(lightDir)), 0, 1);

export const signedArea2D = (pts: Vec2[]): number => {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    area += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  return area * 0.5;
};

export const projectPolygonToPlaneY = (
  pts: Vec3[],
  planeY: number,
  lightDir: Vec3,
): Vec3[] => {
  const ld = v3Norm(lightDir);
  const safeY = Math.abs(ld.y) < 0.08 ? -0.08 : ld.y;
  return pts.map((p) => {
    const t = (planeY - p.y) / safeY;
    return {
      x: p.x + ld.x * t,
      y: planeY,
      z: p.z + ld.z * t,
    };
  });
};

export const convexHull2D = (pts: Vec2[]): Vec2[] => {
  if (pts.length <= 3) return pts.slice();
  const sorted = pts.slice().sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  const cross = (o: Vec2, a: Vec2, b: Vec2) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: Vec2[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: Vec2[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
};

export const segmentIntersectY = (a: Vec2, b: Vec2, y: number): Vec2 | null => {
  if ((a.y < y && b.y < y) || (a.y > y && b.y > y)) return null;
  if (Math.abs(b.y - a.y) < 1e-6) return null;
  const t = (y - a.y) / (b.y - a.y);
  return { x: lerp(a.x, b.x, t), y };
};

export const formatCoord = (n: number): string => {
  const sign = n < 0 ? '-' : '+';
  return `${sign}${Math.abs(n).toFixed(2)}`;
};
