import { hexToRgb } from './math.js';

/**
 * Procedural Offscreen Glow Cache (0 KB network assets!).
 * Generates tiny 64x64 radial glow sprites on demand and caches them by hex color.
 * Drawing a cached offscreen sprite via drawImage is ~5-10x faster than creating
 * radialGradients every frame for hundreds of particles.
 */
const glowSpriteCache = new Map<string, HTMLCanvasElement>();

export function getGlowSprite(color: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = color || '#ffffff';
  const existing = glowSpriteCache.get(key);
  if (existing) return existing;

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const [r, g, b] = hexToRgb(key);
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(255,255,255,0.95)`);
  grad.addColorStop(0.22, `rgba(${r},${g},${b},0.85)`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},0.28)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  if (glowSpriteCache.size > 128) {
    const firstKey = glowSpriteCache.keys().next().value;
    if (firstKey) glowSpriteCache.delete(firstKey);
  }
  glowSpriteCache.set(key, canvas);
  return canvas;
}

const smokeSpriteCache = new Map<string, HTMLCanvasElement>();

export function getSmokeSprite(color: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = color || '#666666';
  const existing = smokeSpriteCache.get(key);
  if (existing) return existing;

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const [r, g, b] = hexToRgb(key);
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0, `rgba(${r},${g},${b},0.75)`);
  grad.addColorStop(0.5, `rgba(${r},${g},${b},0.35)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  if (smokeSpriteCache.size > 64) {
    const firstKey = smokeSpriteCache.keys().next().value;
    if (firstKey) smokeSpriteCache.delete(firstKey);
  }
  smokeSpriteCache.set(key, canvas);
  return canvas;
}

export function drawGlowFast(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha = 1,
): void {
  if (radius <= 0.5 || alpha <= 0.005) return;
  const sprite = getGlowSprite(color);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.min(1, Math.max(0, alpha));
  if (sprite) {
    ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
  } else {
    const [r, g, b] = hexToRgb(color);
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, `rgba(255,255,255,0.9)`);
    grad.addColorStop(0.3, `rgba(${r},${g},${b},0.8)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
