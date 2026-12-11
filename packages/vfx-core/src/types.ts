export type VFXCategory = 'puzzle' | 'combat' | 'magic' | 'rewards' | 'feedback' | 'environment';

export type VFXGenre =
  | 'RPG'
  | 'Action'
  | 'MOBA'
  | 'Casual'
  | 'Puzzle'
  | 'EdTech'
  | 'Gacha'
  | 'Sci-Fi'
  | 'Fantasy'
  | 'UI';

export type VFXRenderer = 'canvas2d' | 'webgl';

export type VFXQuality = 'low' | 'medium' | 'high';

export type VFXParamType = 'number' | 'color' | 'boolean' | 'select' | 'text';

export interface VFXParamOption {
  label: string;
  value: string;
}

export interface VFXParamSchema {
  key: string;
  label: string;
  type: VFXParamType;
  default: number | string | boolean;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: VFXParamOption[];
}

export interface VFXVariant {
  name: string;
  params: Record<string, number | string | boolean>;
}

export type ParticleShape =
  | 'circle'
  | 'glow'
  | 'spark'
  | 'star'
  | 'ring'
  | 'square'
  | 'shard'
  | 'petal'
  | 'plus'
  | 'smoke'
  | 'coin'
  | 'confetti'
  | 'text';

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  size: number;
  endSize: number;
  alpha: number;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
  color: string;
  color2: string;
  shape: ParticleShape;
  drag: number;
  gravity: number;
  additive: boolean;
  custom1: number;
  custom2: number;
  text: string;
}

export interface VFXHelpers {
  lerp: (a: number, b: number, t: number) => number;
  clamp: (v: number, min: number, max: number) => number;
  rand: () => number;
  randRange: (min: number, max: number) => number;
  randInt: (min: number, max: number) => number;
  pick: <T>(arr: readonly T[]) => T;
  hexToRgb: (hex: string) => [number, number, number];
  rgba: (hex: string, alpha: number) => string;
  mixColor: (hexA: string, hexB: string, t: number) => string;
  easeOutCubic: (t: number) => number;
  easeOutQuad: (t: number) => number;
  easeInQuad: (t: number) => number;
  easeOutExpo: (t: number) => number;
  easeOutBack: (t: number) => number;
  easeInOutSine: (t: number) => number;
  easeOutElastic: (t: number) => number;
  spawn: (props: Partial<Particle>) => Particle | null;
  drawGlow: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    color: string,
    alpha?: number,
  ) => void;
  drawStar: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    points: number,
    outerR: number,
    innerR: number,
    rot?: number,
  ) => void;
  drawRing: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    lineWidth: number,
    color: string,
    alpha?: number,
  ) => void;
  drawParticles: (ctx: CanvasRenderingContext2D, particles: Particle[]) => void;
  shake: (intensity: number, duration?: number) => void;
  flash: (color: string, alpha?: number, duration?: number) => void;
  qualityScale: number;
}

export interface VFXInstanceState {
  id: number;
  effectId: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  width: number;
  height: number;
  age: number;
  duration: number;
  progress: number;
  seed: number;
  done: boolean;
  particles: Particle[];
  data: Record<string, any>;
}

export type VFXParamValues = Record<string, any>;

export interface VFXEffectBase {
  id: string;
  name: string;
  nameVi: string;
  description: string;
  category: VFXCategory;
  genres: VFXGenre[];
  renderer: VFXRenderer;
  loopable?: boolean;
  continuous?: boolean;
  defaultDuration: number;
  estimatedKB: number;
  params: VFXParamSchema[];
  variants?: VFXVariant[];
}

export interface CanvasEffectDef extends VFXEffectBase {
  renderer: 'canvas2d';
  init: (state: VFXInstanceState, params: VFXParamValues, h: VFXHelpers) => void;
  update?: (
    state: VFXInstanceState,
    dt: number,
    params: VFXParamValues,
    h: VFXHelpers,
  ) => void;
  render: (
    ctx: CanvasRenderingContext2D,
    state: VFXInstanceState,
    params: VFXParamValues,
    h: VFXHelpers,
  ) => void;
}

export interface WebGLEffectDef extends VFXEffectBase {
  renderer: 'webgl';
  fragmentShader: string;
  uniforms: (
    state: VFXInstanceState,
    params: VFXParamValues,
    h: VFXHelpers,
  ) => Record<string, number | number[]>;
}

export type VFXEffectDef = CanvasEffectDef | WebGLEffectDef;

export interface PlayOptions {
  x?: number;
  y?: number;
  targetX?: number;
  targetY?: number;
  seed?: number;
  params?: VFXParamValues;
}

export interface VFXStats {
  fps: number;
  activeEffects: number;
  activeParticles: number;
  poolCapacity: number;
}
