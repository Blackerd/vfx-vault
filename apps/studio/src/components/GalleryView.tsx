import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Play, Search } from 'lucide-react';
import {
  createShaderVFX,
  createVFX,
  generateCodeSnippet,
  VFX_CATEGORIES,
  VFX_GENRES,
} from '@vfx-vault/core';
import type {
  VFXCategory,
  VFXEffectDef,
  VFXGenre,
  VFXInstanceState,
  VFXParamValues,
  VFXRenderer,
  WebGLVFXEngine,
} from '@vfx-vault/core';

interface GalleryViewProps {
  effects: VFXEffectDef[];
  allEffectsCount: number;
  search: string;
  onSearchChange: (q: string) => void;
  category: VFXCategory | 'all';
  onCategoryChange: (c: VFXCategory | 'all') => void;
  genre: VFXGenre | 'all';
  onGenreChange: (g: VFXGenre | 'all') => void;
  rendererFilter: VFXRenderer | 'all';
  onRendererFilterChange: (r: VFXRenderer | 'all') => void;
  onOpenInStudio: (effect: VFXEffectDef) => void;
}

// Single shared offscreen WebGL renderer so 100+ shader cards use only 1 WebGL context
let sharedGlCanvas: HTMLCanvasElement | null = null;
let sharedGlEngine: WebGLVFXEngine | null = null;

function getSharedWebGL(w: number, h: number): { canvas: HTMLCanvasElement; engine: WebGLVFXEngine } | null {
  if (typeof document === 'undefined') return null;
  if (!sharedGlCanvas) {
    sharedGlCanvas = document.createElement('canvas');
    sharedGlCanvas.width = w;
    sharedGlCanvas.height = h;
    sharedGlEngine = createShaderVFX(sharedGlCanvas);
  }
  if (!sharedGlEngine || !sharedGlEngine.supported) return null;
  if (sharedGlCanvas.width !== w || sharedGlCanvas.height !== h) {
    sharedGlCanvas.width = w;
    sharedGlCanvas.height = h;
  }
  return { canvas: sharedGlCanvas, engine: sharedGlEngine };
}

function getDefaults(effect: VFXEffectDef): VFXParamValues {
  const out: VFXParamValues = {};
  for (const p of effect.params) out[p.key] = p.default;
  return out;
}

function renderStaticPreview(canvas: HTMLCanvasElement, effect: VFXEffectDef): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h);

  const params = getDefaults(effect);

  if (effect.renderer === 'canvas2d') {
    const virtualW = 360;
    const virtualH = 220;
    const engine = createVFX({
      width: virtualW,
      height: virtualH,
      autoLoop: false,
      clearEachFrame: true,
      quality: 'medium',
      poolSize: 400,
    });
    engine.play(effect, {
      x: virtualW * 0.5,
      y: virtualH * 0.55,
      seed: 1337,
      params,
    });
    const warmSteps = effect.continuous ? 38 : Math.max(8, Math.round(effect.defaultDuration * 22));
    for (let i = 0; i < warmSteps; i++) engine.update(1 / 60);

    ctx.save();
    ctx.scale(w / virtualW, h / virtualH);
    engine.render(ctx, 1);
    ctx.restore();
    engine.destroy();
  } else {
    const shared = getSharedWebGL(w, h);
    if (!shared) return;
    const state: VFXInstanceState = {
      id: 1,
      effectId: effect.id,
      x: w * 0.5,
      y: h * 0.5,
      targetX: 0,
      targetY: 0,
      width: w,
      height: h,
      age: 1.2,
      duration: effect.defaultDuration,
      progress: 0.42,
      seed: 1,
      done: false,
      particles: [],
      data: {},
    };
    shared.engine.renderEffect(effect, state, params, true);
    ctx.drawImage(shared.canvas, 0, 0, w, h);
  }
}

function GalleryCard({
  effect,
  onOpen,
}: {
  effect: VFXEffectDef;
  onOpen: (e: VFXEffectDef) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);

  // Initial static peak-moment thumbnail
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    renderStaticPreview(c, effect);
  }, [effect]);

  // Live hover animation (zero idle CPU when not hovered!)
  useEffect(() => {
    if (!hovered) return;
    const c = canvasRef.current;
    if (!c) return;

    const w = c.width;
    const h = c.height;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const params = getDefaults(effect);
    let raf = 0;
    let last = performance.now();

    if (effect.renderer === 'canvas2d') {
      const virtualW = 360;
      const virtualH = 220;
      const engine = createVFX({
        width: virtualW,
        height: virtualH,
        autoLoop: false,
        clearEachFrame: true,
        quality: 'medium',
        poolSize: 500,
      });
      engine.play(effect, { x: virtualW * 0.5, y: virtualH * 0.55, params });
      let elapsed = 0;
      const repeatAfter = effect.defaultDuration + 0.35;

      const loop = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        elapsed += dt;
        if (!effect.continuous && elapsed >= repeatAfter) {
          elapsed = 0;
          engine.play(effect, { x: virtualW * 0.5, y: virtualH * 0.55, params });
        }
        engine.update(dt);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.scale(w / virtualW, h / virtualH);
        engine.render(ctx, 1);
        ctx.restore();
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(raf);
        engine.destroy();
        renderStaticPreview(c, effect);
      };
    } else {
      let age = 0;
      const loop = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        age += dt;
        const shared = getSharedWebGL(w, h);
        if (shared) {
          const progress = (age % effect.defaultDuration) / effect.defaultDuration;
          shared.engine.renderEffect(
            effect,
            {
              id: 1,
              effectId: effect.id,
              x: w * 0.5,
              y: h * 0.5,
              targetX: 0,
              targetY: 0,
              width: w,
              height: h,
              age,
              duration: effect.defaultDuration,
              progress,
              seed: 1,
              done: false,
              particles: [],
              data: {},
            },
            params,
            true,
          );
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(shared.canvas, 0, 0, w, h);
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(raf);
        renderStaticPreview(c, effect);
      };
    }
  }, [hovered, effect]);

  const quickCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const code = generateCodeSnippet(effect, 'standalone');
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* ignore */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onOpen(effect)}
      className="group rounded-xl border border-studio-border bg-studio-panel hover:border-indigo-500/60 overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/10 flex flex-col"
    >
      {/* Preview Viewport */}
      <div className="relative h-40 stage-bg-dark-grid overflow-hidden">
        <canvas
          ref={canvasRef}
          width={320}
          height={195}
          className="w-full h-full object-cover"
        />

        {/* Top badges */}
        <div className="absolute top-2 left-2 flex items-center gap-1.5">
          <span
            className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded backdrop-blur ${
              effect.renderer === 'webgl'
                ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/35'
                : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
            }`}
          >
            {effect.renderer === 'webgl' ? 'WebGL GLSL' : 'Canvas 2D'}
          </span>
          <span className="text-[10px] font-mono text-zinc-300 bg-black/55 px-1.5 py-0.5 rounded border border-white/10">
            ~{effect.estimatedKB} KB
          </span>
        </div>

        {/* Hover play pill */}
        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition flex items-center gap-1.5">
          <button
            type="button"
            onClick={quickCopy}
            title="Copy Standalone JS"
            className="px-2 py-1 rounded-md bg-black/75 hover:bg-indigo-600 text-zinc-100 border border-white/15 text-[10px] font-medium flex items-center gap-1 backdrop-blur transition"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy JS'}</span>
          </button>
          <span className="px-2 py-1 rounded-md bg-indigo-600 text-white text-[10px] font-semibold flex items-center gap-1 shadow">
            <Play className="w-2.5 h-2.5 fill-current" />
            <span>Mở Studio</span>
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 flex-1 flex flex-col justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold text-zinc-100 group-hover:text-white truncate">
            {effect.nameVi}
          </h3>
          <p className="text-[11px] text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
            {effect.description}
          </p>
        </div>
        <div className="flex flex-wrap gap-1 pt-1">
          {effect.genres.slice(0, 4).map((g) => (
            <span
              key={g}
              className="text-[9px] px-1.5 py-0.5 rounded bg-studio-card text-zinc-400 border border-studio-border/60"
            >
              {g}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GalleryView({
  effects,
  allEffectsCount,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  genre,
  onGenreChange,
  rendererFilter,
  onRendererFilterChange,
  onOpenInStudio,
}: GalleryViewProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-studio-bg">
      <div className="max-w-7xl mx-auto p-6 space-y-5">
        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-studio-panel border border-studio-border rounded-2xl p-4">
          <div>
            <h1 className="text-base font-bold text-white">
              Thư viện VFX Game ({effects.length} / {allEffectsCount})
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Di chuột vào thẻ để chạy preview trực tiếp • Click để tùy chỉnh màu sắc, thông số & lấy code.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm hiệu ứng..."
                className="bg-[#0b0c12] border border-studio-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 w-52"
              />
            </div>

            <select
              value={genre}
              onChange={(e) => onGenreChange(e.target.value as VFXGenre | 'all')}
              className="bg-[#0b0c12] border border-studio-border rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">Mọi thể loại</option>
              {VFX_GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            <div className="flex bg-[#0b0c12] p-0.5 rounded-lg border border-studio-border text-xs font-mono">
              {(['all', 'canvas2d', 'webgl'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onRendererFilterChange(r)}
                  className={`px-2.5 py-1 rounded-md transition ${
                    rendererFilter === r ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {r === 'all' ? 'All' : r === 'canvas2d' ? '2D' : 'WebGL'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {VFX_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                category === cat.id
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/20'
                  : 'bg-studio-panel text-zinc-400 border-studio-border hover:text-zinc-200'
              }`}
            >
              {cat.labelVi}
            </button>
          ))}
        </div>

        {/* Grid */}
        {effects.length === 0 ? (
          <div className="py-20 text-center text-sm text-zinc-500">
            Không có hiệu ứng nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {effects.map((fx) => (
              <GalleryCard key={fx.id} effect={fx} onOpen={onOpenInStudio} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
