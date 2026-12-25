// Zero-lag direct scroll sync engine.
// Computes normalized progress [0..1] synchronously inside the passive scroll
// listener and writes GPU CSS vars directly — zero delayed fade-ins, zero blank pages!

export interface SectionMetrics {
  progress: number;
  offset: number;
  inView: boolean;
}

type SyncListener = (metrics: SectionMetrics) => void;

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

class ScrollChoreographer {
  private elements = new Map<string, HTMLElement>();
  private listeners = new Map<string, Set<SyncListener>>();
  private bound = false;
  private lastScrollY = 0;

  public register(id: string, el: HTMLElement, listener?: SyncListener): () => void {
    this.elements.set(id, el);
    if (listener) {
      let set = this.listeners.get(id);
      if (!set) {
        set = new Set();
        this.listeners.set(id, set);
      }
      set.add(listener);
    }
    this.ensureBound();
    this.updateOne(id, el);

    return () => {
      if (listener) {
        this.listeners.get(id)?.delete(listener);
      }
      if (this.elements.get(id) === el) {
        this.elements.delete(id);
      }
      if (this.elements.size === 0) {
        this.unbind();
      }
    };
  }

  public getLastScrollY(): number {
    return this.lastScrollY;
  }

  public forceSync(): void {
    this.runAll();
  }

  private ensureBound(): void {
    if (this.bound || typeof window === 'undefined') return;
    this.bound = true;
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onScroll, { passive: true });
  }

  private unbind(): void {
    if (!this.bound || typeof window === 'undefined') return;
    this.bound = false;
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
  }

  private onScroll = (): void => {
    this.runAll();
  };

  private updateOne(id: string, el: HTMLElement): void {
    const vh = Math.max(1, window.innerHeight);
    const rect = el.getBoundingClientRect();
    const totalH = Math.max(1, rect.height);
    const isSticky = totalH > vh * 1.1;

    const span = Math.max(1, totalH - vh);
    const progress = isSticky
      ? clamp01(-rect.top / span)
      : clamp01((vh - rect.top) / (vh + totalH));

    const center = rect.top + totalH * 0.5;
    const offset = Math.max(-1, Math.min(1, (center - vh * 0.5) / vh));
    const inView = rect.bottom > -vh * 0.4 && rect.top < vh * 1.4;

    el.style.setProperty('--scroll-p', progress.toFixed(4));
    el.style.setProperty('--offset', offset.toFixed(4));

    const listeners = this.listeners.get(id);
    if (listeners && listeners.size > 0) {
      const metrics: SectionMetrics = { progress, offset, inView };
      listeners.forEach((fn) => fn(metrics));
    }
  }

  private runAll(): void {
    this.lastScrollY = window.scrollY;
    this.elements.forEach((el, id) => this.updateOne(id, el));
  }
}

export const scrollChoreographer = new ScrollChoreographer();
