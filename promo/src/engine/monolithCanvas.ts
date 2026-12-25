import {
  buildCameraBasis,
  computeLambert,
  convexHull2D,
  createSpring,
  formatCoord,
  hexWithAlpha,
  lerp,
  mixHex,
  projectPoint,
  projectPolygonToPlaneY,
  stepSpring,
  v3,
  v3Dot,
  v3Norm,
  v3RotateEuler,
  v3Sub,
  type Camera3D,
  type CameraBasis,
  type Vec2,
  type Vec3,
} from './math3d';
import {
  buildBrickMonolith,
  faceCentroid,
  faceNormalFromVertices,
  transformBrickVertex,
  type BrickFace,
  type BrickMeshData,
} from './brickMesh';
import {
  drawCompassRosette,
  drawDraftingRuler,
  drawLatitudeArc,
  drawLeaderCallout,
  drawPolygonHatching,
  drawPolygonStipple,
  drawRegistrationTarget,
  tracePolygon,
} from './hatching';
import type { ArtifactTheme, BrickPoseName } from '../data/genomePlates';

export interface MonolithState {
  scrollProgress: number;
  explodeManual: number;
  theme: ArtifactTheme;
  pose: BrickPoseName;
  wireOnly: boolean;
  reducedMotion: boolean;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  life: number;
}

interface SortedFaceItem {
  face: BrickFace;
  i: number;
  distSq: number;
  lambert: number;
  pts: Vec2[];
}

export class MonolithCanvasEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private mesh: BrickMeshData;
  private state: MonolithState;
  private width = 1280;
  private height = 780;
  private dpr = 1;
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private destroyed = false;
  private visible = true;
  private observer: IntersectionObserver | null = null;

  private pointerX = 0;
  private pointerY = 0;
  private rotX = createSpring(0.42);
  private rotY = createSpring(-0.56);
  private explodeSpring = createSpring(0.08);
  private fractureSpring = createSpring(0);
  private seamSpring = createSpring(0.56);
  private poseBlend = createSpring(1);
  private activePose: BrickPoseName;
  private rings: ShockwaveRing[] = [];
  private lightDir = v3Norm(v3(0.48, 0.82, 0.54));

  // Reusable per-frame buffers (zero GC churn!)
  private transformed: Vec3[];
  private projected: Array<{ x: number; y: number; depth: number; visible: boolean }>;

  constructor(canvas: HTMLCanvasElement, initialState: MonolithState) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      throw new Error('Could not acquire 2D rendering context');
    }
    this.ctx = context;
    this.mesh = buildBrickMonolith();
    this.transformed = new Array(this.mesh.vertices.length);
    this.projected = new Array(this.mesh.vertices.length);
    this.state = { ...initialState };
    this.activePose = initialState.pose;
    this.handleResize();
    this.bindEvents();
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  public updateState(next: Partial<MonolithState>): void {
    const poseChanged = next.pose && next.pose !== this.activePose;
    this.state = { ...this.state, ...next };
    if (poseChanged && next.pose) {
      this.activePose = next.pose;
      this.poseBlend.value = 0.08;
      this.poseBlend.target = 1;
    }
    if (this.state.reducedMotion && this.visible) {
      this.renderFrame(0.016, true);
    }
  }

  public triggerStamp(clientX?: number, clientY?: number): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX !== undefined ? clientX - rect.left : this.width * 0.5;
    const y = clientY !== undefined ? clientY - rect.top : this.height * this.seamSpring.value;
    this.rings.push({ x, y, radius: 12, life: 1 });
    this.fractureSpring.velocity += 2.4;
    this.rotY.velocity += 1.6;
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

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize, { passive: true });
    this.canvas.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    this.canvas.addEventListener('pointerleave', this.handlePointerLeave, { passive: true });
    this.canvas.addEventListener('click', this.handleClick);

    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          this.visible = entries[0]?.isIntersecting ?? true;
          if (this.visible) {
            this.lastTime = performance.now();
          }
        },
        { threshold: 0.02 },
      );
      this.observer.observe(this.canvas);
    }
  }

  private handleResize = (): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(300, rect.width || window.innerWidth);
    this.height = Math.max(360, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    this.pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
  };

  private handlePointerLeave = (): void => {
    this.pointerX = 0;
    this.pointerY = 0;
  };

  private handleClick = (e: MouseEvent): void => {
    this.triggerStamp(e.clientX, e.clientY);
  };

  private tick = (now: number): void => {
    if (this.destroyed) return;
    if (this.visible) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      if (!this.state.reducedMotion) {
        this.elapsed += dt;
      }
      this.renderFrame(dt, this.state.reducedMotion);
    }
    this.rafId = requestAnimationFrame(this.tick);
  };

  private computeFaceFill(
    face: BrickFace,
    lambert: number,
    theme: ArtifactTheme,
    belowSeam: boolean,
  ): string {
    if (belowSeam) {
      const lightInk = theme.seamGround;
      const darkInk = theme.seamInk;
      if (face.role === 'strata') {
        const t = ((face.axisIndex ?? 0) % 7) / 6;
        return face.axisIndex === 2
          ? hexWithAlpha(theme.accent, 0.85)
          : mixHex(lightInk, darkInk, 0.14 + t * 0.24);
      }
      if (face.role === 'pin') return theme.accent;
      if (face.role === 'cavity-floor') return mixHex(lightInk, darkInk, 0.26);
      if (face.role === 'chamfer') return mixHex(lightInk, darkInk, 0.08 + (1 - lambert) * 0.12);
      return mixHex(lightInk, darkInk, 0.04 + (1 - lambert) * 0.16);
    }

    switch (face.role) {
      case 'outer-top':
        return mixHex(theme.brickSide, theme.brickTop, 0.45 + lambert * 0.55);
      case 'outer-front':
        return mixHex(theme.brickSide, theme.brickFront, 0.28 + lambert * 0.72);
      case 'outer-side':
        return mixHex(theme.brickCavity, theme.brickSide, 0.35 + lambert * 0.65);
      case 'outer-back':
        return mixHex(theme.brickCavity, theme.brickSide, 0.2 + lambert * 0.45);
      case 'outer-bottom':
        return theme.brickCavity;
      case 'chamfer':
        return mixHex(theme.brickSide, theme.brickTop, 0.2 + lambert * 0.75);
      case 'cavity-wall':
        return mixHex(theme.brickCavity, theme.brickSide, 0.28 + lambert * 0.4);
      case 'cavity-floor':
        return mixHex(theme.brickCavity, theme.brickFront, 0.12 + lambert * 0.25);
      case 'plinth':
        return mixHex(theme.brickSide, theme.brickTop, 0.25 + lambert * 0.45);
      case 'strata': {
        const idx = face.axisIndex ?? 0;
        if (idx === 1) return mixHex(theme.brickTop, theme.ink, 0.65);
        if (idx === 2) return theme.accent;
        return mixHex(theme.ground, theme.ink, 0.16 + idx * 0.11);
      }
      case 'pin':
        return mixHex('#d8b85c', theme.ink, 0.25 + lambert * 0.3);
      case 'shard':
        return mixHex(theme.brickSide, theme.brickTop, 0.22 + lambert * 0.62);
      default:
        return theme.brickFront;
    }
  }

  private renderScenePass(
    drawFaces: SortedFaceItem[],
    shadowHull: Vec2[],
    engravingNormal: Array<[number, number, number, number]>,
    engravingCrimson: Array<[number, number, number, number]>,
    contourPaths: Vec2[][],
    seamY: number,
    belowSeam: boolean,
    centerX: number,
  ): void {
    const ctx = this.ctx;
    const theme = this.state.theme;
    const wireColor = belowSeam ? theme.seamInk : theme.brickWire;
    const accent = theme.accent;
    const bgGround = belowSeam ? theme.seamGround : theme.ground;
    const muted = belowSeam ? theme.seamMuted : theme.muted;

    ctx.save();
    ctx.beginPath();
    if (belowSeam) {
      ctx.rect(0, seamY, this.width, this.height - seamY);
    } else {
      ctx.rect(0, 0, this.width, seamY);
    }
    ctx.clip();

    // Solid matte ground fill (ZERO gradients!)
    ctx.fillStyle = bgGround;
    ctx.fillRect(0, belowSeam ? seamY : 0, this.width, belowSeam ? this.height - seamY : seamY);

    // Batched sparse architectural drafting crosshairs (ONE stroke call!)
    const gridStep = this.width < 640 ? 104 : 136;
    const startX = Math.floor((this.width % gridStep) * 0.5);
    const yStart = belowSeam ? seamY + 42 : 44;
    const yEnd = belowSeam ? this.height - 20 : seamY - 24;
    ctx.strokeStyle = hexWithAlpha(wireColor, belowSeam ? 0.13 : 0.12);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = startX; gx < this.width; gx += gridStep) {
      for (let gy = yStart; gy < yEnd; gy += gridStep) {
        ctx.moveTo(gx - 3.5, gy);
        ctx.lineTo(gx + 3.5, gy);
        ctx.moveTo(gx, gy - 3.5);
        ctx.lineTo(gx, gy + 3.5);
      }
    }
    // Vertical latitude guide rails in same stroke batch!
    const leftRail = Math.max(48, this.width * 0.16);
    const rightRail = Math.min(this.width - 48, this.width * 0.84);
    ctx.moveTo(leftRail, belowSeam ? seamY : 0);
    ctx.lineTo(leftRail, belowSeam ? this.height : seamY);
    ctx.moveTo(rightRail, belowSeam ? seamY : 0);
    ctx.lineTo(rightRail, belowSeam ? this.height : seamY);
    ctx.stroke();

    if (belowSeam) {
      // Cached flat hatched shadow polygon below seam
      if (shadowHull.length >= 3) {
        ctx.fillStyle = hexWithAlpha(theme.seamInk, 0.08);
        tracePolygon(ctx, shadowHull);
        ctx.fill();
        drawPolygonHatching(ctx, shadowHull, {
          stroke: hexWithAlpha(theme.seamInk, 0.25),
          angleDeg: -28,
          spacing: 5.5,
          lineWidth: 1,
        });
      }

      ctx.font = `400 ${Math.min(180, Math.round(this.width * 0.14))}px "Newsreader", Georgia, serif`;
      ctx.fillStyle = hexWithAlpha(theme.seamInk, 0.045);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText('001', Math.max(24, this.width * 0.04), this.height - 14);
    } else if (this.width >= 780) {
      const compassX = this.width * 0.86;
      const compassY = seamY * 0.42;
      drawCompassRosette(
        ctx,
        compassX,
        compassY,
        52,
        this.elapsed * 0.08 + this.pointerX * 0.35,
        wireColor,
        accent,
      );
      drawLatitudeArc(
        ctx,
        centerX,
        seamY,
        Math.min(this.width, this.height) * 0.46,
        -148,
        -32,
        wireColor,
        accent,
        this.width >= 1020 ? theme.latitude : undefined,
      );
    }

    // Painter's algorithm sorted visible solid faces with cached hatch patterns!
    const faceStroke = belowSeam
      ? hexWithAlpha(theme.seamInk, this.state.wireOnly ? 0.68 : 0.42)
      : hexWithAlpha(theme.brickWire, this.state.wireOnly ? 0.62 : 0.24);
    const faceLineWidth = this.state.wireOnly ? 1 : 0.75;

    for (let k = 0; k < drawFaces.length; k++) {
      const item = drawFaces[k];
      const pts = item.pts;

      if (!this.state.wireOnly) {
        ctx.fillStyle = this.computeFaceFill(item.face, item.lambert, theme, belowSeam);
        tracePolygon(ctx, pts);
        ctx.fill();

        const darkness = 1 - item.lambert;
        if (belowSeam) {
          if (
            item.face.role === 'outer-front' ||
            item.face.role === 'outer-side' ||
            item.face.role === 'plinth' ||
            item.face.role === 'cavity-floor'
          ) {
            drawPolygonHatching(ctx, pts, {
              stroke: hexWithAlpha(theme.seamInk, 0.26),
              angleDeg: item.face.role === 'outer-side' ? 42 : -36,
              spacing: 5.5,
              lineWidth: 0.85,
              crossHatch: item.face.role === 'cavity-floor',
            });
          }
        } else if (darkness > 0.42 || item.face.role === 'cavity-floor') {
          drawPolygonHatching(ctx, pts, {
            stroke: hexWithAlpha(theme.ground, 0.28),
            angleDeg: item.face.role === 'outer-side' ? 45 : -35,
            spacing: 5.8,
            lineWidth: 0.9,
            crossHatch: darkness > 0.74 || item.face.role === 'cavity-floor',
          });
          if (darkness > 0.58 && item.face.role === 'outer-side') {
            drawPolygonStipple(ctx, pts, hexWithAlpha(theme.ink, 0.22), 0.7, 77, 1.0);
          }
        }
      }

      ctx.strokeStyle = faceStroke;
      ctx.lineWidth = faceLineWidth;
      tracePolygon(ctx, pts);
      ctx.stroke();
    }

    // Batched engraving lines (TWO stroke calls total!)
    if (engravingNormal.length > 0) {
      ctx.strokeStyle = hexWithAlpha(wireColor, belowSeam ? 0.78 : 0.86);
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      for (let i = 0; i < engravingNormal.length; i++) {
        const s = engravingNormal[i];
        ctx.moveTo(s[0], s[1]);
        ctx.lineTo(s[2], s[3]);
      }
      ctx.stroke();
    }
    if (engravingCrimson.length > 0) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      for (let i = 0; i < engravingCrimson.length; i++) {
        const s = engravingCrimson[i];
        ctx.moveTo(s[0], s[1]);
        ctx.lineTo(s[2], s[3]);
      }
      ctx.stroke();
    }

    // Batched Patagonia wind-erosion striation lines (ONE stroke call!)
    ctx.strokeStyle = hexWithAlpha(wireColor, belowSeam ? 0.28 : 0.2);
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    for (let c = 0; c < contourPaths.length; c++) {
      const path = contourPaths[c];
      for (let i = 0; i < path.length; i++) {
        if (i === 0) ctx.moveTo(path[i].x, path[i].y);
        else ctx.lineTo(path[i].x, path[i].y);
      }
    }
    ctx.stroke();

    // Batched wireframe cage & tension diagonals
    ctx.save();
    ctx.strokeStyle = hexWithAlpha(wireColor, belowSeam ? 0.34 : 0.28);
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    for (const edge of this.mesh.edges) {
      if (edge.role !== 'wire') continue;
      const pa = this.projected[edge.a];
      const pb = this.projected[edge.b];
      if (!pa.visible || !pb.visible) continue;
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
    }
    ctx.stroke();

    ctx.strokeStyle = accent;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    for (const edge of this.mesh.edges) {
      if (edge.role !== 'tension') continue;
      const pa = this.projected[edge.a];
      const pb = this.projected[edge.b];
      if (!pa.visible || !pb.visible) continue;
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
    }
    ctx.stroke();
    ctx.restore();

    if (this.width >= 1060) {
      for (const anchor of this.mesh.anchors) {
        // Keep left-side callouts clear of the hero editorial headline block
        if (anchor.side === 'left') continue;
        const pt = this.projected[anchor.vertexIndex];
        if (!pt || !pt.visible) continue;
        const lx = Math.min(this.width - 185, pt.x + 86);
        const ly =
          anchor.id === 'B'
            ? Math.min(seamY - 34, pt.y - 26)
            : Math.max(seamY + 46, Math.min(this.height - 96, pt.y + 34));
        const inThisBand = belowSeam ? ly >= seamY : ly < seamY;
        if (!inThisBand) continue;
        drawLeaderCallout(
          ctx,
          pt.x,
          pt.y,
          lx,
          ly,
          anchor.label,
          hexWithAlpha(wireColor, 0.42),
          muted,
          accent,
          true,
        );
      }
    }

    for (const ring of this.rings) {
      ctx.strokeStyle = hexWithAlpha(accent, ring.life * 0.85);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private renderFrame(dt: number, isReduced: boolean): void {
    const theme = this.state.theme;
    const autoYaw = isReduced ? 0 : Math.sin(this.elapsed * 0.34) * 0.24;
    const autoPitch = isReduced ? 0 : Math.cos(this.elapsed * 0.25) * 0.06;

    this.rotX.target = 0.34 + this.pointerY * 0.22 + autoPitch + this.state.scrollProgress * 0.26;
    this.rotY.target = -0.58 + this.pointerX * 0.44 + autoYaw + this.state.scrollProgress * 0.92;
    this.explodeSpring.target = Math.max(
      this.state.explodeManual,
      Math.min(0.85, this.state.scrollProgress * 1.15),
    );
    this.fractureSpring.target = Math.max(0, (this.state.scrollProgress - 0.32) * 0.95);
    this.seamSpring.target = lerp(0.58, 0.50, this.state.scrollProgress);

    stepSpring(this.rotX, dt, 105, 19);
    stepSpring(this.rotY, dt, 105, 19);
    stepSpring(this.explodeSpring, dt, 110, 20);
    stepSpring(this.fractureSpring, dt, 90, 17);
    stepSpring(this.seamSpring, dt, 120, 22);
    stepSpring(this.poseBlend, dt, 85, 17);

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += dt * 320;
      r.life -= dt * 1.35;
      if (r.life <= 0) this.rings.splice(i, 1);
    }

    const seamY = Math.round(this.height * this.seamSpring.value);
    const camPos = v3(0, 0.35, this.width < 640 ? 7.6 : 6.1);
    const cam: Camera3D = {
      position: camPos,
      target: v3(0, -0.05, 0),
      fov: 38,
      near: 0.2,
      orthoScale: 0.23,
      useOrtho: false,
    };
    // Build camera basis EXACTLY ONCE per frame!
    const basis: CameraBasis = buildCameraBasis(cam);
    const centerX = this.width < 780 ? this.width * 0.5 : this.width * 0.62;
    const explode = this.explodeSpring.value;

    for (let i = 0; i < this.mesh.vertices.length; i++) {
      const local = transformBrickVertex(
        this.mesh,
        i,
        explode,
        this.fractureSpring.value,
        this.activePose,
        this.poseBlend.value,
        this.elapsed,
      );
      const world = v3RotateEuler(local, this.rotX.value, this.rotY.value, 0);
      this.transformed[i] = world;
      const p = projectPoint(world, basis, cam, this.width, this.height, centerX, seamY);
      this.projected[i] = { x: p.x, y: p.y, depth: p.depth, visible: p.visible };
    }

    // Pre-sort visible faces ONCE per frame for both seam passes!
    const drawFaces: SortedFaceItem[] = [];
    for (let i = 0; i < this.mesh.faces.length; i++) {
      const face = this.mesh.faces[i];
      const centroid = faceCentroid(this.transformed, face.indices);
      const dx = centroid.x - camPos.x;
      const dy = centroid.y - camPos.y;
      const dz = centroid.z - camPos.z;
      const normal = faceNormalFromVertices(this.transformed, face.indices);
      // Cheap backface check when solid
      if (!this.state.wireOnly && v3Dot(normal, v3Sub(camPos, centroid)) < -0.25 && face.role !== 'strata') {
        continue;
      }
      const pts: Vec2[] = new Array(face.indices.length);
      for (let j = 0; j < face.indices.length; j++) {
        const pr = this.projected[face.indices[j]];
        pts[j] = { x: pr.x, y: pr.y };
      }
      drawFaces.push({
        face,
        i,
        distSq: dx * dx + dy * dy + dz * dz,
        lambert: computeLambert(normal, this.lightDir),
        pts,
      });
    }
    drawFaces.sort((a, b) => b.distSq - a.distSq);

    // Pre-project shadow hull ONCE per frame
    const shadowVerts: Vec3[] = [];
    for (let i = 0; i < this.mesh.vertices.length; i++) {
      if (this.mesh.partIds[i] !== 'wire-cage') {
        shadowVerts.push(this.transformed[i]);
      }
    }
    const floorPts = projectPolygonToPlaneY(shadowVerts, -0.82, v3(-0.36, -0.82, -0.22));
    const shadowHull = convexHull2D(
      floorPts.map((pt) => {
        const pr = projectPoint(pt, basis, cam, this.width, this.height, centerX, seamY);
        return { x: pr.x, y: pr.y };
      }),
    );

    // Pre-project engraving lines ONCE per frame
    const engravingNormal: Array<[number, number, number, number]> = [];
    const engravingCrimson: Array<[number, number, number, number]> = [];
    for (let i = 0; i < this.mesh.engravingLines.length; i++) {
      const seg = this.mesh.engravingLines[i];
      const part = this.mesh.parts.get(seg.partId);
      const pOff = this.mesh.poseOffsets[this.activePose]?.[seg.partId]?.pos;
      const bx = (pOff?.x ?? 0) * this.poseBlend.value + (part?.explodedOffset.x ?? 0) * explode;
      const by = (pOff?.y ?? 0) * this.poseBlend.value + (part?.explodedOffset.y ?? 0) * explode;
      const bz = (pOff?.z ?? 0) * this.poseBlend.value + (part?.explodedOffset.z ?? 0) * explode;
      const pa = projectPoint(
        v3RotateEuler(v3(seg.a.x + bx, seg.a.y + by, seg.a.z + bz), this.rotX.value, this.rotY.value, 0),
        basis,
        cam,
        this.width,
        this.height,
        centerX,
        seamY,
      );
      const pb = projectPoint(
        v3RotateEuler(v3(seg.b.x + bx, seg.b.y + by, seg.b.z + bz), this.rotX.value, this.rotY.value, 0),
        basis,
        cam,
        this.width,
        this.height,
        centerX,
        seamY,
      );
      if (pa.visible && pb.visible) {
        if (seg.crimson) engravingCrimson.push([pa.x, pa.y, pb.x, pb.y]);
        else engravingNormal.push([pa.x, pa.y, pb.x, pb.y]);
      }
    }

    // Pre-project erosion contours ONCE per frame
    const contourPaths: Vec2[][] = [];
    for (let c = 0; c < this.mesh.erosionContours.length; c++) {
      const contour = this.mesh.erosionContours[c];
      const part = this.mesh.parts.get(contour.partId);
      const pOff = this.mesh.poseOffsets[this.activePose]?.[contour.partId]?.pos;
      const bx = (pOff?.x ?? 0) * this.poseBlend.value + (part?.explodedOffset.x ?? 0) * explode;
      const by = (pOff?.y ?? 0) * this.poseBlend.value + (part?.explodedOffset.y ?? 0) * explode;
      const bz = (pOff?.z ?? 0) * this.poseBlend.value + (part?.explodedOffset.z ?? 0) * explode;
      const path: Vec2[] = [];
      for (let i = 0; i < contour.points.length; i++) {
        const pt = contour.points[i];
        const pr = projectPoint(
          v3RotateEuler(v3(pt.x + bx, pt.y + by, pt.z + bz), this.rotX.value, this.rotY.value, 0),
          basis,
          cam,
          this.width,
          this.height,
          centerX,
          seamY,
        );
        path.push({ x: pr.x, y: pr.y });
      }
      contourPaths.push(path);
    }

    // Dual-pass seam-straddler render
    this.renderScenePass(drawFaces, shadowHull, engravingNormal, engravingCrimson, contourPaths, seamY, false, centerX);
    this.renderScenePass(drawFaces, shadowHull, engravingNormal, engravingCrimson, contourPaths, seamY, true, centerX);

    // Razor 1px crimson seam line physically bisecting the monolith
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, seamY + 0.5);
    ctx.lineTo(this.width, seamY + 0.5);
    ctx.stroke();

    drawRegistrationTarget(ctx, centerX, seamY, 8.5, hexWithAlpha(theme.accent, 0.55), theme.accent);

    drawDraftingRuler(
      ctx,
      24,
      seamY + 0.5,
      Math.min(240, this.width * 0.2),
      false,
      20,
      hexWithAlpha(theme.ink, 0.42),
      theme.accent,
      (this.rotY.value + Math.PI) / (Math.PI * 2),
    );

    ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = theme.seamMuted;
    ctx.textBaseline = 'top';
    if (this.width >= 780) {
      ctx.textAlign = 'left';
      ctx.fillText(
        `[ PITCH ${formatCoord(this.rotX.value)} · YAW ${formatCoord(this.rotY.value)} · EXP ${(explode * 100).toFixed(0)}% ]`,
        24,
        seamY + 12,
      );
      ctx.textAlign = 'right';
      ctx.fillText(`[ SEAM Y:${seamY}PX · ${theme.material} ]`, this.width - 88, seamY + 12);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(`[ ${theme.material} · ${(explode * 100).toFixed(0)}% ]`, 20, this.height - 96);
    }
    ctx.restore();
  }
}
