/**
 * Deterministic PRNG (Mulberry32) so effects can play randomly OR replay identically
 * for spritesheet export & debugging.
 */
export function createPRNG(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const clamp = (v: number, min: number, max: number): number =>
  v < min ? min : v > max ? max : v;

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

export const easeOutQuad = (t: number): number => {
  const c = clamp(t, 0, 1);
  return 1 - (1 - c) * (1 - c);
};

export const easeInQuad = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c;
};

export const easeOutExpo = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c >= 1 ? 1 : 1 - Math.pow(2, -10 * c);
};

export const easeOutBack = (t: number): number => {
  const c = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
};

export const easeInOutSine = (t: number): number =>
  -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;

export const easeOutElastic = (t: number): number => {
  const c = clamp(t, 0, 1);
  if (c === 0 || c === 1) return c;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * c) * Math.sin((c * 10 - 0.75) * c4) + 1;
};

const hexCache = new Map<string, [number, number, number]>();

export function hexToRgb(hex: string): [number, number, number] {
  const cached = hexCache.get(hex);
  if (cached) return cached;
  let clean = (hex || '#ffffff').trim().replace('#', '');
  if (clean.length === 3) {
    clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
  }
  const num = parseInt(clean, 16);
  const rgb: [number, number, number] = Number.isNaN(num)
    ? [255, 255, 255]
    : [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  if (hexCache.size < 512) hexCache.set(hex, rgb);
  return rgb;
}

export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
}

export function mixColor(hexA: string, hexB: string, t: number): string {
  const c = clamp(t, 0, 1);
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * c);
  const g = Math.round(g1 + (g2 - g1) * c);
  const b = Math.round(b1 + (b2 - b1) * c);
  return `rgb(${r},${g},${b})`;
}

export function hexToRgbNorm(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex);
  return [r / 255, g / 255, b / 255];
}
