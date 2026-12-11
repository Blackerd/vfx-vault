import { Flame, Gift, Grid3X3, Layers, Search, Sparkles, Swords, Trees, Zap } from 'lucide-react';
import { VFX_CATEGORIES, VFX_GENRES } from '@vfx-vault/core';
import type { VFXCategory, VFXEffectDef, VFXGenre, VFXRenderer } from '@vfx-vault/core';

interface CatalogSidebarProps {
  effects: VFXEffectDef[];
  allEffectsCount: number;
  selectedId: string;
  onSelect: (effect: VFXEffectDef) => void;
  search: string;
  onSearchChange: (q: string) => void;
  category: VFXCategory | 'all';
  onCategoryChange: (c: VFXCategory | 'all') => void;
  genre: VFXGenre | 'all';
  onGenreChange: (g: VFXGenre | 'all') => void;
  rendererFilter: VFXRenderer | 'all';
  onRendererFilterChange: (r: VFXRenderer | 'all') => void;
}

const CAT_ICONS: Record<VFXCategory | 'all', typeof Sparkles> = {
  all: Layers,
  puzzle: Grid3X3,
  combat: Swords,
  magic: Flame,
  rewards: Gift,
  feedback: Zap,
  environment: Trees,
};

export function CatalogSidebar({
  effects,
  allEffectsCount,
  selectedId,
  onSelect,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  genre,
  onGenreChange,
  rendererFilter,
  onRendererFilterChange,
}: CatalogSidebarProps) {
  return (
    <aside className="w-72 shrink-0 border-r border-studio-border bg-studio-panel flex flex-col h-full overflow-hidden">
      {/* Search & Filters */}
      <div className="p-3 border-b border-studio-border space-y-2.5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm VFX (slash, nổ, gacha, shader...)"
            className="w-full bg-[#0b0c12] border border-studio-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 transition"
          />
        </div>

        {/* Category Pills */}
        <div className="grid grid-cols-2 gap-1">
          {VFX_CATEGORIES.map((cat) => {
            const Icon = CAT_ICONS[cat.id];
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md text-[11px] font-medium transition truncate ${
                  active
                    ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/40'
                    : 'bg-studio-card/60 text-zinc-400 border border-transparent hover:bg-studio-card hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span className="truncate">{cat.labelVi}</span>
              </button>
            );
          })}
        </div>

        {/* Renderer + Genre row */}
        <div className="flex items-center gap-1.5">
          <div className="flex bg-[#0b0c12] p-0.5 rounded-md border border-studio-border text-[10px] font-mono">
            {(['all', 'canvas2d', 'webgl'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onRendererFilterChange(r)}
                className={`px-2 py-1 rounded transition ${
                  rendererFilter === r
                    ? 'bg-zinc-700 text-white'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {r === 'all' ? 'All' : r === 'canvas2d' ? '2D' : 'GLSL'}
              </button>
            ))}
          </div>

          <select
            value={genre}
            onChange={(e) => onGenreChange(e.target.value as VFXGenre | 'all')}
            aria-label="Lọc theo thể loại game"
            className="flex-1 bg-[#0b0c12] border border-studio-border rounded-md px-2 py-1 text-[11px] text-zinc-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Mọi thể loại game</option>
            {VFX_GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Effect List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        <div className="px-2 py-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
          <span>Danh sách hiệu ứng</span>
          <span>
            {effects.length} / {allEffectsCount}
          </span>
        </div>

        {effects.length === 0 ? (
          <div className="py-10 px-4 text-center text-xs text-zinc-500">
            Không tìm thấy hiệu ứng phù hợp bộ lọc.
          </div>
        ) : (
          effects.map((fx) => {
            const active = fx.id === selectedId;
            return (
              <button
                key={fx.id}
                type="button"
                onClick={() => onSelect(fx)}
                className={`w-full text-left p-2.5 rounded-lg border transition group relative ${
                  active
                    ? 'bg-indigo-500/15 border-indigo-500/50 shadow-sm shadow-indigo-500/10'
                    : 'bg-transparent border-transparent hover:bg-studio-card/80 hover:border-studio-border'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-indigo-400" />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-semibold truncate ${
                        active ? 'text-white' : 'text-zinc-200 group-hover:text-white'
                      }`}
                    >
                      {fx.nameVi}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate mt-0.5">{fx.name}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className={`text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded ${
                        fx.renderer === 'webgl'
                          ? 'bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30'
                          : 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20'
                      }`}
                    >
                      {fx.renderer === 'webgl' ? 'GLSL' : '2D'}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500">
                      ~{fx.estimatedKB}KB
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {fx.genres.slice(0, 3).map((g) => (
                    <span
                      key={g}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-[#0b0c12]/80 text-zinc-400 border border-studio-border/60"
                    >
                      {g}
                    </span>
                  ))}
                  {fx.continuous && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                      Ambient
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
