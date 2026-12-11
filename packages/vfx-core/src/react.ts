import { useCallback, useEffect, useRef } from 'react';
import { createVFX, VFXEngine } from './canvas-engine.js';
import type { VFXEngineOptions } from './canvas-engine.js';
import type { CanvasEffectDef, PlayOptions, VFXQuality } from './types.js';

export interface UseVFXOptions extends Omit<VFXEngineOptions, 'container' | 'canvas'> {
  effects?: CanvasEffectDef[];
}

/**
 * Lightweight React Hook adapter for @vfx-vault/core.
 * Attach `containerRef` to any positioned div to automatically render
 * GPU-smooth VFX overlays without touching React render state.
 */
export function useVFX(options: UseVFXOptions = {}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<VFXEngine | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const engine = createVFX({
      container: el,
      poolSize: options.poolSize,
      maxDpr: options.maxDpr,
      quality: options.quality,
      autoLoop: true,
    });
    if (options.effects) {
      engine.registerAll(options.effects);
    }
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const play = useCallback((effectOrId: string | CanvasEffectDef, playOpts?: PlayOptions) => {
    return engineRef.current?.play(effectOrId, playOpts) ?? null;
  }, []);

  const clear = useCallback(() => {
    engineRef.current?.clear();
  }, []);

  const setQuality = useCallback((quality: VFXQuality) => {
    if (engineRef.current) engineRef.current.quality = quality;
  }, []);

  return { containerRef, engineRef, play, clear, setQuality };
}
