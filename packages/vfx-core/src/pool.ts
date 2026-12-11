import type { Particle } from './types.js';

/**
 * Zero-GC Pre-allocated Particle Pool.
 * Reuses fixed memory slots so firing hundreds of VFX never triggers GC spikes.
 */
export class ParticlePool {
  private readonly items: Particle[];
  private readonly freeStack: number[];
  public readonly capacity: number;

  constructor(capacity = 3000) {
    this.capacity = capacity;
    this.items = new Array(capacity);
    this.freeStack = new Array(capacity);

    for (let i = 0; i < capacity; i++) {
      this.items[i] = this.createEmpty();
      this.freeStack[i] = capacity - 1 - i;
    }
  }

  private createEmpty(): Particle {
    return {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      ax: 0,
      ay: 0,
      size: 6,
      endSize: 0,
      alpha: 1,
      life: 0,
      maxLife: 0.6,
      rot: 0,
      vrot: 0,
      color: '#ffffff',
      color2: '',
      shape: 'circle',
      drag: 0.98,
      gravity: 0,
      additive: true,
      custom1: 0,
      custom2: 0,
      text: '',
    };
  }

  public get activeCount(): number {
    return this.capacity - this.freeStack.length;
  }

  public acquire(props: Partial<Particle>): Particle | null {
    if (this.freeStack.length === 0) return null;
    const idx = this.freeStack.pop()!;
    const p = this.items[idx];
    p.active = true;
    p.x = props.x ?? 0;
    p.y = props.y ?? 0;
    p.vx = props.vx ?? 0;
    p.vy = props.vy ?? 0;
    p.ax = props.ax ?? 0;
    p.ay = props.ay ?? 0;
    p.size = props.size ?? 8;
    p.endSize = props.endSize ?? 0;
    p.alpha = props.alpha ?? 1;
    p.life = props.life ?? 0;
    p.maxLife = props.maxLife ?? 0.6;
    p.rot = props.rot ?? 0;
    p.vrot = props.vrot ?? 0;
    p.color = props.color ?? '#ffffff';
    p.color2 = props.color2 ?? '';
    p.shape = props.shape ?? 'circle';
    p.drag = props.drag ?? 0.96;
    p.gravity = props.gravity ?? 0;
    p.additive = props.additive ?? true;
    p.custom1 = props.custom1 ?? 0;
    p.custom2 = props.custom2 ?? 0;
    p.text = props.text ?? '';
    // Tag internal index cleanly without allocating wrapper objects
    (p as Particle & { _poolIdx?: number })._poolIdx = idx;
    return p;
  }

  public release(p: Particle): void {
    if (!p.active) return;
    p.active = false;
    const idx = (p as Particle & { _poolIdx?: number })._poolIdx;
    if (idx !== undefined) {
      this.freeStack.push(idx);
    }
  }

  public releaseAll(): void {
    this.freeStack.length = 0;
    for (let i = 0; i < this.capacity; i++) {
      this.items[i].active = false;
      this.freeStack.push(this.capacity - 1 - i);
    }
  }
}
