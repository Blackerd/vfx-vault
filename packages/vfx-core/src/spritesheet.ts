import { VFXEngine } from './canvas-engine.js';
import { WebGLVFXEngine } from './webgl-engine.js';
import type { VFXEffectDef, VFXInstanceState, VFXParamValues } from './types.js';

export interface SpritesheetOptions {
  /** Pixel width & height of each frame cell (default 256) */
  frameSize?: number;
  /** Number of frames to capture (default 16) */
  frameCount?: number;
  /** Playback FPS encoded in atlas metadata (default 24) */
  fps?: number;
  /** Columns in grid (default auto square-ish) */
  columns?: number;
  /** Custom effect parameters */
  params?: VFXParamValues;
  /** Fixed PRNG seed for deterministic output */
  seed?: number;
}

export interface SpritesheetFrameMeta {
  frame: { x: number; y: number; w: number; h: number };
  sourceSize: { w: number; h: number };
  duration: number;
}

export interface SpritesheetResult {
  dataUrl: string;
  width: number;
  height: number;
  columns: number;
  rows: number;
  frameSize: number;
  frameCount: number;
  fps: number;
  atlasJson: string;
}

/**
 * Deterministically renders any Canvas 2D or WebGL VFX into a transparent
 * PNG Spritesheet + TexturePacker/Phaser/Godot/Unity-compatible JSON atlas.
 */
export function exportSpritesheet(
  effect: VFXEffectDef,
  options: SpritesheetOptions = {},
): SpritesheetResult {
  const frameSize = options.frameSize ?? 256;
  const frameCount = Math.max(2, Math.min(64, options.frameCount ?? 16));
  const fps = Math.max(6, Math.min(60, options.fps ?? 24));
  const columns = options.columns ?? Math.ceil(Math.sqrt(frameCount));
  const rows = Math.ceil(frameCount / columns);
  const sheetWidth = columns * frameSize;
  const sheetHeight = rows * frameSize;
  const seed = options.seed ?? 421337;

  const mergedParams: VFXParamValues = {};
  for (const p of effect.params) mergedParams[p.key] = p.default;
  if (options.params) Object.assign(mergedParams, options.params);

  const sheetCanvas = document.createElement('canvas');
  sheetCanvas.width = sheetWidth;
  sheetCanvas.height = sheetHeight;
  const sheetCtx = sheetCanvas.getContext('2d');
  if (!sheetCtx) {
    throw new Error('Could not acquire 2D context for spritesheet export');
  }
  sheetCtx.clearRect(0, 0, sheetWidth, sheetHeight);

  const speed = Number(mergedParams.speed ?? 1);
  const totalDuration = effect.defaultDuration / Math.max(0.15, speed);
  const stepDt = totalDuration / frameCount;

  const framesMeta: Record<string, SpritesheetFrameMeta> = {};

  if (effect.renderer === 'canvas2d') {
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = frameSize;
    frameCanvas.height = frameSize;
    const frameCtx = frameCanvas.getContext('2d')!;

    // Scale virtual canvas space (480x480 -> frameSize) so effects fit nicely in cell
    const virtualSize = 420;
    const engine = new VFXEngine({
      width: virtualSize,
      height: virtualSize,
      autoLoop: false,
      clearEachFrame: true,
      quality: 'high',
    });

    // If continuous ambient effect, pre-warm a bit so frame 0 isn't empty
    engine.play(effect, {
      x: virtualSize / 2,
      y: virtualSize / 2,
      targetX: virtualSize * 0.82,
      targetY: virtualSize * 0.25,
      seed,
      params: mergedParams,
    });

    if (effect.continuous) {
      for (let w = 0; w < 24; w++) engine.update(1 / 30);
    }

    const subSteps = 3;
    const subDt = stepDt / subSteps;

    for (let i = 0; i < frameCount; i++) {
      if (i > 0) {
        for (let s = 0; s < subSteps; s++) engine.update(subDt);
      } else {
        engine.update(0.016);
      }

      frameCtx.setTransform(1, 0, 0, 1, 0, 0);
      frameCtx.clearRect(0, 0, frameSize, frameSize);
      frameCtx.save();
      const scale = frameSize / virtualSize;
      frameCtx.scale(scale, scale);
      engine.render(frameCtx, 1);
      frameCtx.restore();

      const col = i % columns;
      const row = Math.floor(i / columns);
      const dx = col * frameSize;
      const dy = row * frameSize;
      sheetCtx.drawImage(frameCanvas, dx, dy);

      framesMeta[`${effect.id}_${String(i).padStart(3, '0')}`] = {
        frame: { x: dx, y: dy, w: frameSize, h: frameSize },
        sourceSize: { w: frameSize, h: frameSize },
        duration: Math.round(1000 / fps),
      };
    }
    engine.destroy();
  } else {
    // WebGL shader spritesheet export
    const glCanvas = document.createElement('canvas');
    glCanvas.width = frameSize;
    glCanvas.height = frameSize;
    const glEngine = new WebGLVFXEngine(glCanvas);

    if (glEngine.supported) {
      for (let i = 0; i < frameCount; i++) {
        const progress = i / Math.max(1, frameCount - 1);
        const age = progress * totalDuration;
        const state: VFXInstanceState = {
          id: 1,
          effectId: effect.id,
          x: frameSize / 2,
          y: frameSize / 2,
          targetX: frameSize * 0.75,
          targetY: frameSize * 0.25,
          width: frameSize,
          height: frameSize,
          age,
          duration: totalDuration,
          progress,
          seed,
          done: false,
          particles: [],
          data: {},
        };

        glEngine.renderEffect(effect, state, mergedParams, true);

        const col = i % columns;
        const row = Math.floor(i / columns);
        const dx = col * frameSize;
        const dy = row * frameSize;
        sheetCtx.drawImage(glCanvas, dx, dy);

        framesMeta[`${effect.id}_${String(i).padStart(3, '0')}`] = {
          frame: { x: dx, y: dy, w: frameSize, h: frameSize },
          sourceSize: { w: frameSize, h: frameSize },
          duration: Math.round(1000 / fps),
        };
      }
    }
    glEngine.destroy();
  }

  const atlas = {
    frames: framesMeta,
    meta: {
      app: 'VFX Vault Studio',
      version: '1.0.0',
      effectId: effect.id,
      image: `${effect.id}_sheet.png`,
      format: 'RGBA8888',
      size: { w: sheetWidth, h: sheetHeight },
      grid: { columns, rows, frameSize, frameCount, fps },
      params: mergedParams,
    },
  };

  return {
    dataUrl: sheetCanvas.toDataURL('image/png'),
    width: sheetWidth,
    height: sheetHeight,
    columns,
    rows,
    frameSize,
    frameCount,
    fps,
    atlasJson: JSON.stringify(atlas, null, 2),
  };
}
