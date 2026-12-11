import { Activity, BookOpen, Grid2X2, Sparkles, Volume2, Wand2 } from 'lucide-react';

export type StudioView = 'studio' | 'sfx' | 'juice' | 'gallery';

interface HeaderProps {
  view: StudioView;
  onViewChange: (v: StudioView) => void;
  vfxCount: number;
  sfxCount: number;
  juiceCount: number;
  onOpenGuide: () => void;
}

export function Header({
  view,
  onViewChange,
  vfxCount,
  sfxCount,
  juiceCount,
  onOpenGuide,
}: HeaderProps) {
  const totalAssets = vfxCount + sfxCount + juiceCount;

  return (
    <header className="h-14 shrink-0 border-b border-studio-border bg-studio-panel/95 backdrop-blur flex items-center justify-between px-4 z-30 gap-3">
      {/* Brand */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="leading-tight">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm tracking-tight text-white">VFX & Juice Vault</span>
            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
              v2.0
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 hidden xl:block">
            Kho Game Feel Toàn Diện • VFX + SFX Synth + Motion/UI • 0 KB Ảnh/MP3
          </p>
        </div>
      </div>

      {/* 4-Mode Navigation Switcher */}
      <nav className="flex items-center bg-[#0b0c12] p-1 rounded-xl border border-studio-border overflow-x-auto">
        <button
          type="button"
          onClick={() => onViewChange('studio')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
            view === 'studio'
              ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>VFX ({vfxCount})</span>
        </button>

        <button
          type="button"
          onClick={() => onViewChange('sfx')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
            view === 'sfx'
              ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/30'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>SFX Synth ({sfxCount})</span>
        </button>

        <button
          type="button"
          onClick={() => onViewChange('juice')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
            view === 'juice'
              ? 'bg-amber-600 text-white shadow-sm shadow-amber-500/30'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Motion & UI ({juiceCount})</span>
        </button>

        <button
          type="button"
          onClick={() => onViewChange('gallery')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
            view === 'gallery'
              ? 'bg-zinc-700 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Grid2X2 className="w-3.5 h-3.5" />
          <span>Thư viện VFX</span>
        </button>
      </nav>

      {/* Right actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 bg-studio-card px-2.5 py-1 rounded-md border border-studio-border">
          <span className="text-emerald-400 font-semibold">{totalAssets} Assets</span>
          <span className="text-zinc-600">•</span>
          <span>Zero-Dep</span>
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
