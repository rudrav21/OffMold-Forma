// 200ms Cinema Film Smooth-Scroll Engine.
// Treats the entire page like scrubbing a high-frame-rate film reel:
// - Normalizes every mouse/trackpad to ONE consistent, intentionally slower scroll speed
// - Smoothly filters motion through a 200ms exponential inertia curve (tau = 0.20s)
// - Subtle viscous variety across metamorphosis chapters with zero abrupt cuts!

export interface ResistanceZone {
  id: string;
  /** Speed multiplier inside this chapter (lower = slower cinematic film scrub) */
  resistance: number;
}

const TAU_SEC = 0.20; // Exact 200ms smoothing time constant!
const BASE_SPEED = 0.62; // Intentionally slower, weighted film-scrub pace for everyone
const MAX_LEAD_PX = 420; // Generous smooth film buffer — glides without teleporting

class WeightedScrollEngine {
  private enabled = false;
  private targetY = 0;
  private currentY = 0;
  private rafId = 0;
  private lastTime = 0;
  private activeResistance = 1;
  private zones: ResistanceZone[] = [];
  private onResistanceChange?: (factor: number) => void;
  private lastReported = 1;

  public start(
    zones: ResistanceZone[],
    onResistanceChange?: (factor: number) => void,
  ): () => void {
    if (typeof window === 'undefined') return () => {};
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => {};
    }

    this.zones = zones;
    this.onResistanceChange = onResistanceChange;
    this.targetY = window.scrollY;
    this.currentY = window.scrollY;
    this.enabled = true;

    window.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('scroll', this.onNativeScroll, { passive: true });
    window.addEventListener('resize', this.clampTarget, { passive: true });

    return () => this.stop();
  }

  public stop(): void {
    this.enabled = false;
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('scroll', this.onNativeScroll);
    window.removeEventListener('resize', this.clampTarget);
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  public syncTo(y: number): void {
    const max = this.maxScroll();
    this.targetY = Math.max(0, Math.min(max, y));
    this.currentY = this.targetY;
  }

  public scrollToY(y: number): void {
    const max = this.maxScroll();
    this.targetY = Math.max(0, Math.min(max, y));
    this.kick();
  }

  public getResistanceFactor(): number {
    return this.activeResistance;
  }

  private maxScroll(): number {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  private clampTarget = (): void => {
    const max = this.maxScroll();
    if (this.targetY > max) this.targetY = max;
    if (this.currentY > max) this.currentY = max;
  };

  private computeZoneResistance(scrollY: number): number {
    const vh = window.innerHeight || 900;
    const probe = scrollY + vh * 0.45;
    for (let i = 0; i < this.zones.length; i++) {
      const z = this.zones[i];
      const el = document.getElementById(z.id);
      if (!el) continue;
      const top = el.offsetTop;
      const bottom = top + el.offsetHeight;
      if (probe >= top && probe <= bottom) {
        return z.resistance;
      }
    }
    return 1.0;
  }

  private isInsideScrollableChild(target: EventTarget | null): boolean {
    let node = target as HTMLElement | null;
    while (node && node !== document.body) {
      if (node.tagName === 'INPUT' || node.tagName === 'TEXTAREA' || node.tagName === 'SELECT') {
        return true;
      }
      const style = window.getComputedStyle(node);
      if (
        (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
        node.scrollHeight > node.clientHeight + 2
      ) {
        return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  private onNativeScroll = (): void => {
    if (!this.rafId && Math.abs(window.scrollY - this.currentY) > 2) {
      this.currentY = window.scrollY;
      this.targetY = window.scrollY;
    }
  };

  private onWheel = (e: WheelEvent): void => {
    if (!this.enabled || e.ctrlKey || e.metaKey) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.35) return;
    if (this.isInsideScrollableChild(e.target)) return;

    e.preventDefault();

    let raw = e.deltaY;
    if (e.deltaMode === 1) raw *= 32;
    else if (e.deltaMode === 2) raw *= window.innerHeight * 0.85;

    // Equalize sensitivity across all mice/trackpads with intentionally slower cinema speed
    const sign = raw < 0 ? -1 : 1;
    const abs = Math.abs(raw);
    const normalized =
      abs < 18
        ? abs * BASE_SPEED * 1.15
        : Math.min(108, 16 + Math.pow(abs, 0.72) * 2.8) * BASE_SPEED;

    const zoneFactor = this.computeZoneResistance(this.currentY);
    this.activeResistance = zoneFactor;
    if (Math.abs(zoneFactor - this.lastReported) > 0.03) {
      this.lastReported = zoneFactor;
      this.onResistanceChange?.(zoneFactor);
    }

    const impulse = sign * normalized * zoneFactor;
    const max = this.maxScroll();

    const nextTarget = this.targetY + impulse;
    const clampedLead = Math.max(
      this.currentY - MAX_LEAD_PX,
      Math.min(this.currentY + MAX_LEAD_PX, nextTarget),
    );
    this.targetY = Math.max(0, Math.min(max, clampedLead));
    this.kick();
  };

  private kick(): void {
    if (this.rafId || !this.enabled) return;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private tick = (now: number): void => {
    this.rafId = 0;
    if (!this.enabled) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    // Exact 200ms exponential film-scrub smoothing (tau = 0.20s -> damping = 5.0)
    const damping = 1 / TAU_SEC;
    const alpha = 1 - Math.exp(-damping * dt);
    const next = this.currentY + (this.targetY - this.currentY) * alpha;

    if (Math.abs(this.targetY - next) < 0.35) {
      this.currentY = this.targetY;
      window.scrollTo(0, this.currentY);
      const restFactor = this.computeZoneResistance(this.currentY);
      if (Math.abs(restFactor - this.lastReported) > 0.03) {
        this.lastReported = restFactor;
        this.activeResistance = restFactor;
        this.onResistanceChange?.(restFactor);
      }
      return;
    }

    this.currentY = next;
    window.scrollTo(0, next);
    this.rafId = requestAnimationFrame(this.tick);
  };
}

export const weightedScroll = new WeightedScrollEngine();
