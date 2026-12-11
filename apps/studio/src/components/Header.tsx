import { BookOpen, Grid2X2, Sparkles, Wand2 } from 'lucide-react';

export type StudioView = 'studio' | 'gallery';

interface HeaderProps {
  view: StudioView;
  onViewChange: (v: StudioView) => void;
  totalCount: number;
  webglCount: number;
  onOpenGuide: () => void;
}

export function Header({
  view,
  onViewChange,
  totalCount,
  webglCount,
  onOpenGuide,
}: HeaderProps) {
  return (
    <header className="h-14 shrink-0 border-b border-studio-border bg-studio-panel/95 backdrop-blur flex items-center justify-between px-4 z-30">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="leading-tight">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm tracking-tight text-white">VFX Vault</span>
            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
              v1.0
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 hidden sm:block">
            Kho VFX Game Procedural • 0 KB Ảnh • Copy / Import / Spritesheet
          </p>
        </div>
      </div>

      {/* View Switcher */}
      <div className="flex items-center bg-[#0b0c12] p-1 rounded-lg border border-studio-border">
        <button
          type="button"
          onClick={() => onViewChange('studio')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition ${
            view === 'studio'
              ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>Studio Stage</span>
        </button>
        <button
          type="button"
          onClick={() => onViewChange('gallery')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition ${
            view === 'gallery'
              ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Grid2X2 className="w-3.5 h-3.5" />
          <span>Thư viện ({totalCount})</span>
        </button>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2.5">
        <div className="hidden lg:flex items-center gap-2 text-[11px] font-mono text-zinc-400 bg-studio-card px-2.5 py-1 rounded-md border border-studio-border">
          <span className="text-cyan-400">{totalCount - webglCount} Canvas2D</span>
          <span className="text-zinc-600">•</span>
          <span className="text-fuchsia-400">{webglCount} WebGL</span>
        </div>
        <button
          type="button"
          onClick={onOpenGuide}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-studio-card hover:bg-[#1f2230] text-zinc-200 border border-studio-border transition"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden sm:inline">Cách tích hợp</span>
        </button>
      </div>
    </header>
  );
}
