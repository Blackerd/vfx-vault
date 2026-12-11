import {
  clamp,
  createPRNG,
  easeInOutSine,
  easeInQuad,
  easeOutBack,
  easeOutCubic,
  easeOutElastic,
  easeOutExpo,
  easeOutQuad,
  hexToRgb,
  lerp,
  mixColor,
  rgba,
} from './math.js';
import { ParticlePool } from './pool.js';
import { drawGlowFast, getSmokeSprite } from './textures.js';
import type {
  CanvasEffectDef,
  Particle,
  PlayOptions,
  VFXHelpers,
  VFXInstanceState,
  VFXParamValues,
  VFXQuality,
  VFXStats,
} from './types.js';

export interface VFXEngineOptions {
  /** DOM container to mount a transparent overlay canvas onto */
  container?: HTMLElement;
  /** Existing canvas element to render directly into */
  canvas?: HTMLCanvasElement;
  /** Initial logical width (used when running headless or in shared-ctx mode) */
  width?: number;
  /** Initial logical height (used when running headless or in shared-ctx mode) */
  height?: number;
  /** Max pooled particles (default 3000) */
  poolSize?: number;
  /** Cap devicePixelRatio for mobile performance (default 2) */
  maxDpr?: number;
  /** Particle density quality multiplier (default 'high') */
  quality?: VFXQuality;
  /** Automatically run requestAnimationFrame loop (default true if canvas/container provided) */
  autoLoop?: boolean;
  /** Clear canvas before each frame (default true; set false when sharing canvas with game) */
  clearEachFrame?: boolean;
  /** Lock logical width/height instead of reading CSS getBoundingClientRect (essential for CSS-scaled/rotated 16:9 game stages!) */
  fixedSize?: boolean;
}

const QUALITY_SCALE: Record<VFXQuality, number> = {
  low: 0.45,
  medium: 0.75,
  high: 1.0,
};

interface ActiveEffect {
  def: CanvasEffectDef;
  state: VFXInstanceState;
  params: VFXParamValues;
  rand: () => number;
}

export function drawStarPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  points: number,
  outerR: number,
  innerR: number,
  rot = 0,
): void {
  ctx.beginPath();
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot + i * step - Math.PI / 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawRingStroke(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lineWidth: number,
  color: string,
  alpha = 1,
): void {
  if (radius <= 0.5 || lineWidth <= 0.1 || alpha <= 0.005) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = rgba(color, alpha);
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawParticleBatch(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!p.active) continue;
    const t = clamp(p.life / p.maxLife, 0, 1);
    const invT = 1 - t;
    const size = lerp(p.size, p.endSize, t);
    const alpha = clamp(p.alpha * invT, 0, 1);
    if (alpha <= 0.005 || size <= 0.1) continue;

    const color = p.color2 ? mixColor(p.color, p.color2, t) : p.color;

    if (p.shape === 'glow') {
      drawGlowFast(ctx, p.x, p.y, size * 2.1, p.color, alpha);
      continue;
    }

    if (p.shape === 'smoke') {
      const sprite = getSmokeSprite(p.color);
      ctx.save();
      ctx.globalCompositeOperation = p.additive ? 'lighter' : 'source-over';
      ctx.globalAlpha = alpha * 0.7;
      if (sprite) {
        ctx.drawImage(sprite, p.x - size, p.y - size, size * 2, size * 2);
      } else {
        ctx.fillStyle = rgba(p.color, alpha * 0.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      continue;
    }

    ctx.save();
    ctx.globalCompositeOperation = p.additive ? 'lighter' : 'source-over';
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    if (p.rot !== 0) ctx.rotate(p.rot);

    switch (p.shape) {
      case 'circle': {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'spark': {
        const speed = Math.hypot(p.vx, p.vy);
        const stretch = clamp(1 + speed * 0.015, 1.5, 6);
        const angle = speed > 1 ? Math.atan2(p.vy, p.vx) : p.rot;
        ctx.rotate(angle - p.rot);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(0, 0, size * stretch, size * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        // Hot white core
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = alpha * 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, size * stretch * 0.5, size * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'star': {
        ctx.fillStyle = color;
        drawStarPath(ctx, 0, 0, 4, size * 1.4, size * 0.38, 0);
        ctx.fill();
        break;
      }
      case 'ring': {
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, size * 0.16);
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'square': {
        ctx.fillStyle = color;
        ctx.fillRect(-size, -size, size * 2, size * 2);
        break;
      }
      case 'shard': {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(size * 1.5, 0);
        ctx.lineTo(-size * 0.4, size * 0.65);
        ctx.lineTo(-size * 1.1, 0);
        ctx.lineTo(-size * 0.3, -size * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1;
        ctx.stroke();
        break;
      }
      case 'petal': {
        const flutter = 0.45 + 0.55 * Math.abs(Math.cos(p.life * 5 + p.custom1));
        ctx.scale(1, flutter);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.bezierCurveTo(size * 0.9, -size * 0.4, size * 0.8, size * 0.7, 0, size);
        ctx.bezierCurveTo(-size * 0.8, size * 0.7, -size * 0.9, -size * 0.4, 0, -size);
        ctx.fill();
        break;
      }
      case 'plus': {
        ctx.fillStyle = color;
        const arm = size * 0.34;
        ctx.fillRect(-arm, -size, arm * 2, size * 2);
        ctx.fillRect(-size, -arm, size * 2, arm * 2);
        break;
      }
      case 'coin': {
        const spin = Math.max(0.18, Math.abs(Math.cos(p.life * 10 + p.custom1)));
        ctx.scale(spin, 1);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff7cc';
        ctx.lineWidth = Math.max(1.5, size * 0.16);
        ctx.stroke();
        // Specular highlight
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.arc(-size * 0.25, -size * 0.25, size * 0.28, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'confetti': {
        const flip = Math.cos(p.life * 9 + p.custom1);
        ctx.scale(1, Math.max(0.15, Math.abs(flip)));
        ctx.fillStyle = color;
        ctx.fillRect(-size, -size * 0.52, size * 2, size * 1.04);
        break;
      }
      case 'text': {
        ctx.font = `800 ${Math.round(size)}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, size * 0.14);
        ctx.strokeStyle = 'rgba(0,0,0,0.75)';
        ctx.strokeText(p.text, 0, 0);
        ctx.fillStyle = color;
        ctx.fillText(p.text, 0, 0);
        break;
      }
    }
    ctx.restore();
  }
}

export class VFXEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private mountedOverlay = false;
  private resizeObserver: ResizeObserver | null = null;
  private rafId: number | null = null;
  private lastTime = 0;

  public width: number;
  public height: number;
  public dpr = 1;
  public maxDpr: number;
  public timeScale = 1;
  public quality: VFXQuality;
  public clearEachFrame: boolean;
  public fixedSize: boolean;

  private readonly pool: ParticlePool;
  private readonly activeEffects: ActiveEffect[] = [];
  private readonly registry = new Map<string, CanvasEffectDef>();
  private nextId = 1;

  // Screen juice state
  private shakeIntensity = 0;
  private shakeTime = 0;
  private shakeDuration = 0.2;
  private flashColor = '#ffffff';
  private flashAlpha = 0;
  private flashTime = 0;
  private flashDuration = 0.12;

  // Perf counters
  private fps = 60;
  private frameCounter = 0;
  private fpsTimer = 0;

  constructor(options: VFXEngineOptions = {}) {
    this.pool = new ParticlePool(options.poolSize ?? 3000);
    this.maxDpr = options.maxDpr ?? 2;
    this.quality = options.quality ?? 'high';
    this.clearEachFrame = options.clearEachFrame ?? true;
    this.fixedSize = options.fixedSize ?? false;
    this.width = options.width ?? 600;
    this.height = options.height ?? 400;

    if (options.canvas) {
      this.canvas = options.canvas;
      this.ctx = options.canvas.getContext('2d');
      this.syncCanvasSize();
    } else if (options.container) {
      this.mountOverlay(options.container);
    }

    const shouldLoop = options.autoLoop ?? Boolean(this.canvas);
    if (shouldLoop && typeof requestAnimationFrame !== 'undefined') {
      this.start();
    }
  }

  private mountOverlay(container: HTMLElement): void {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '50';

    const style = window.getComputedStyle(container);
    if (style.position === 'static') {
      container.style.position = 'relative';
    }
    container.appendChild(canvas);
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mountedOverlay = true;
    this.syncCanvasSize();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.syncCanvasSize());
      this.resizeObserver.observe(container);
    }
  }

  public syncCanvasSize(): void {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
    if (this.fixedSize) {
      this.dpr = dpr;
      const pw = Math.max(1, Math.round(this.width * dpr));
      const ph = Math.max(1, Math.round(this.height * dpr));
      if (this.canvas.width !== pw || this.canvas.height !== ph) {
        this.canvas.width = pw;
        this.canvas.height = ph;
      }
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || this.canvas.width || this.width));
    const h = Math.max(1, Math.round(rect.height || this.canvas.height || this.height));
    this.width = w;
    this.height = h;
    this.dpr = dpr;
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
  }

  public register(effect: CanvasEffectDef): this {
    this.registry.set(effect.id, effect);
    return this;
  }

  public registerAll(effects: CanvasEffectDef[]): this {
    for (const e of effects) this.registry.set(e.id, e);
    return this;
  }

  public getDefaultParams(def: CanvasEffectDef): VFXParamValues {
    const defaults: VFXParamValues = {};
    for (const p of def.params) defaults[p.key] = p.default;
    return defaults;
  }

  private createHelpers(state: VFXInstanceState, rand: () => number): VFXHelpers {
    const pool = this.pool;
    const engine = this;
    return {
      lerp,
      clamp,
      rand,
      randRange: (min: number, max: number) => min + rand() * (max - min),
      randInt: (min: number, max: number) => Math.floor(min + rand() * (max - min + 1)),
      pick: <T>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)],
      hexToRgb,
      rgba,
      mixColor,
      easeOutCubic,
      easeOutQuad,
      easeInQuad,
      easeOutExpo,
      easeOutBack,
      easeInOutSine,
      easeOutElastic,
      spawn: (props: Partial<Particle>) => {
        const p = pool.acquire(props);
        if (p) state.particles.push(p);
        return p;
      },
      drawGlow: drawGlowFast,
      drawStar: drawStarPath,
      drawRing: drawRingStroke,
      drawParticles: drawParticleBatch,
      shake: (intensity: number, duration = 0.22) => {
        if (intensity > engine.shakeIntensity || engine.shakeTime <= 0) {
          engine.shakeIntensity = intensity;
          engine.shakeDuration = duration;
          engine.shakeTime = duration;
        }
      },
      flash: (color: string, alpha = 0.35, duration = 0.14) => {
        engine.flashColor = color;
        engine.flashAlpha = alpha;
        engine.flashDuration = duration;
        engine.flashTime = duration;
      },
      qualityScale: QUALITY_SCALE[engine.quality],
    };
  }

  public play(effectOrId: string | CanvasEffectDef, options: PlayOptions = {}): VFXInstanceState | null {
    const def =
      typeof effectOrId === 'string' ? this.registry.get(effectOrId) : effectOrId;
    if (!def) return null;

    const mergedParams: VFXParamValues = {
      ...this.getDefaultParams(def),
      ...(options.params ?? {}),
    };

    const seed = options.seed ?? ((Math.random() * 0xffffffff) >>> 0);
    const rand = createPRNG(seed);
    const x = options.x ?? this.width * 0.5;
    const y = options.y ?? this.height * 0.5;
    const speed = Number(mergedParams.speed ?? 1);
    const duration = def.defaultDuration / Math.max(0.15, speed);

    const state: VFXInstanceState = {
      id: this.nextId++,
      effectId: def.id,
      x,
      y,
      targetX: options.targetX ?? x + 160,
      targetY: options.targetY ?? y - 80,
      width: this.width,
      height: this.height,
      age: 0,
      duration,
      progress: 0,
      seed,
      done: false,
      particles: [],
      data: {},
    };

    const helpers = this.createHelpers(state, rand);
    def.init(state, mergedParams, helpers);

    this.activeEffects.push({ def, state, params: mergedParams, rand });
    return state;
  }

  public clear(): void {
    for (const item of this.activeEffects) {
      for (const p of item.state.particles) this.pool.release(p);
      item.state.particles.length = 0;
    }
    this.activeEffects.length = 0;
    this.shakeTime = 0;
    this.flashTime = 0;
    if (this.ctx && this.canvas) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  public update(rawDt: number): void {
    const dt = clamp(rawDt, 0, 0.05) * this.timeScale;
    if (dt <= 0) return;

    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    if (this.flashTime > 0) this.flashTime = Math.max(0, this.flashTime - dt);

    for (let i = this.activeEffects.length - 1; i >= 0; i--) {
      const item = this.activeEffects[i];
      const { def, state, params, rand } = item;
      state.age += dt;
      state.width = this.width;
      state.height = this.height;
      state.progress = clamp(state.age / state.duration, 0, 1);

      // Update pooled particles with frame-rate independent drag & gravity
      const particles = state.particles;
      const dragPow = dt * 60;
      for (let j = particles.length - 1; j >= 0; j--) {
        const p = particles[j];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.pool.release(p);
          const last = particles.pop()!;
          if (j < particles.length) particles[j] = last;
          continue;
        }
        p.vx += p.ax * dt;
        p.vy += (p.ay + p.gravity) * dt;
        if (p.drag !== 1) {
          const factor = Math.pow(p.drag, dragPow);
          p.vx *= factor;
          p.vy *= factor;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
      }

      if (def.update) {
        const helpers = this.createHelpers(state, rand);
        def.update(state, dt, params, helpers);
      }

      const isContinuous = Boolean(def.continuous);
      if (state.done || (!isContinuous && state.age >= state.duration && particles.length === 0)) {
        for (const p of particles) this.pool.release(p);
        particles.length = 0;
        this.activeEffects.splice(i, 1);
      }
    }
  }

  public render(targetCtx?: CanvasRenderingContext2D, dprOverride?: number): void {
    const ctx = targetCtx ?? this.ctx;
    if (!ctx) return;

    const useDpr = dprOverride ?? (targetCtx ? 1 : this.dpr);

    ctx.save();
    if (!targetCtx && this.canvas) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (this.clearEachFrame) {
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }
      ctx.scale(useDpr, useDpr);
    } else if (this.clearEachFrame && targetCtx) {
      ctx.clearRect(0, 0, this.width, this.height);
    }

    // Apply screen shake offset
    if (this.shakeTime > 0) {
      const decay = this.shakeTime / Math.max(0.001, this.shakeDuration);
      const mag = this.shakeIntensity * decay;
      const ox = (Math.random() * 2 - 1) * mag;
      const oy = (Math.random() * 2 - 1) * mag;
      ctx.translate(ox, oy);
    }

    for (let i = 0; i < this.activeEffects.length; i++) {
      const { def, state, params, rand } = this.activeEffects[i];
      const helpers = this.createHelpers(state, rand);
      ctx.save();
      def.render(ctx, state, params, helpers);
      ctx.restore();
    }

    // Apply screen hit flash overlay
    if (this.flashTime > 0) {
      const decay = this.flashTime / Math.max(0.001, this.flashDuration);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = rgba(this.flashColor, this.flashAlpha * decay);
      ctx.fillRect(-30, -30, this.width + 60, this.height + 60);
      ctx.restore();
    }

    ctx.restore();
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;

      this.frameCounter++;
      this.fpsTimer += rawDt;
      if (this.fpsTimer >= 0.4) {
        this.fps = Math.round(this.frameCounter / this.fpsTimer);
        this.frameCounter = 0;
        this.fpsTimer = 0;
      }

      this.update(rawDt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public getStats(): VFXStats {
    return {
      fps: this.fps,
      activeEffects: this.activeEffects.length,
      activeParticles: this.pool.activeCount,
      poolCapacity: this.pool.capacity,
    };
  }

  public destroy(): void {
    this.stop();
    this.clear();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.mountedOverlay && this.canvas && this.canvas.parentElement) {
      this.canvas.parentElement.removeChild(this.canvas);
    }
    this.canvas = null;
    this.ctx = null;
  }
}

export function createVFX(
  target?: HTMLElement | HTMLCanvasElement | VFXEngineOptions,
): VFXEngine {
  if (!target) return new VFXEngine();
  if (typeof HTMLCanvasElement !== 'undefined' && target instanceof HTMLCanvasElement) {
    return new VFXEngine({ canvas: target });
  }
  if (typeof HTMLElement !== 'undefined' && target instanceof HTMLElement) {
    return new VFXEngine({ container: target });
  }
  return new VFXEngine(target as VFXEngineOptions);
}
