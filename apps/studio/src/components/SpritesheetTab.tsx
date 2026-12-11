import { useEffect, useState } from 'react';
import { Download, FileJson, Film, RefreshCw } from 'lucide-react';
import { exportSpritesheet } from '@vfx-vault/core';
import type { SpritesheetResult, VFXEffectDef, VFXParamValues } from '@vfx-vault/core';

interface SpritesheetTabProps {
  effect: VFXEffectDef;
  params: VFXParamValues;
}

export function SpritesheetTab({ effect, params }: SpritesheetTabProps) {
  const [frameSize, setFrameSize] = useState(128);
  const [frameCount, setFrameCount] = useState(16);
  const [fps, setFps] = useState(24);
  const [result, setResult] = useState<SpritesheetResult | null>(null);
  const [rendering, setRendering] = useState(false);

  // Clear stale preview when switching effect
  useEffect(() => {
    setResult(null);
  }, [effect.id]);

  const handleRender = () => {
    setRendering(true);
    window.setTimeout(() => {
      try {
        const res = exportSpritesheet(effect, {
          frameSize,
          frameCount,
          fps,
          params,
        });
        setResult(res);
      } finally {
        setRendering(false);
      }
    }, 20);
  };

  const downloadPng = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result.dataUrl;
    a.download = `${effect.id}_sheet_${result.columns}x${result.rows}_${result.frameSize}px.png`;
    a.click();
  };

  const downloadAtlas = () => {
    if (!result) return;
    const blob = new Blob([result.atlasJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${effect.id}_atlas.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-3.5 space-y-4 overflow-y-auto h-full">
      <div className="p-2.5 rounded-lg bg-[#0b0c12] border border-studio-border text-[11px] text-zinc-400 leading-relaxed">
        Render hiệu ứng hiện tại (kèm màu & thông số bạn đã chỉnh) thành{' '}
        <strong className="text-zinc-200">Spritesheet PNG nền trong suốt</strong> +{' '}
        <strong className="text-zinc-200">JSON Atlas</strong> để kéo thẳng vào{' '}
        <span className="text-indigo-300">Unity, Godot, Cocos Creator, Phaser</span>.
      </div>

      {/* Config controls */}
      <div className="space-y-3">
        <div>
          <label className="text-[11px] font-medium text-zinc-300 block mb-1.5">
            Kích thước mỗi frame
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[128, 256, 512].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFrameSize(sz)}
                className={`py-1.5 rounded-lg text-xs font-mono border transition ${
                  frameSize === sz
                    ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/50'
                    : 'bg-studio-card text-zinc-400 border-studio-border hover:text-zinc-200'
                }`}
              >
                {sz}×{sz}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[11px] font-medium text-zinc-300 block mb-1.5">
            Số lượng frame
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {[8, 12, 16, 24].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setFrameCount(cnt)}
                className={`py-1.5 rounded-lg text-xs font-mono border transition ${
                  frameCount === cnt
                    ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/50'
                    : 'bg-studio-card text-zinc-400 border-studio-border hover:text-zinc-200'
                }`}
              >
                {cnt}f
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-zinc-300 font-medium">Metadata FPS</span>
            <span className="font-mono text-indigo-300">{fps} fps</span>
          </div>
          <input
            type="range"
            min={12}
            max={60}
            step={6}
            value={fps}
            onChange={(e) => setFps(Number(e.target.value))}
            className="w-full studio-slider"
          />
        </div>

        <button
          type="button"
          onClick={handleRender}
          disabled={rendering}
          className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition"
        >
          {rendering ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Film className="w-3.5 h-3.5" />
          )}
          <span>{rendering ? 'Đang render frames...' : 'Render Spritesheet PNG'}</span>
        </button>
      </div>

      {/* Preview & Download */}
      {result && (
        <div className="space-y-3 pt-2 border-t border-studio-border">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span>
              {result.width}×{result.height} px
            </span>
            <span>
              Grid {result.columns}×{result.rows} ({result.frameCount} frames)
            </span>
          </div>

          <div className="rounded-xl overflow-hidden border border-studio-border stage-bg-alpha p-2">
            <img
              src={result.dataUrl}
              alt={`${effect.name} spritesheet preview`}
              className="w-full h-auto rounded object-contain max-h-64 mx-auto"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={downloadPng}
              className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải PNG</span>
            </button>
            <button
              type="button"
              onClick={downloadAtlas}
              className="py-2 px-3 rounded-lg bg-studio-card hover:bg-[#23273a] border border-studio-border text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition"
            >
              <FileJson className="w-3.5 h-3.5 text-amber-400" />
              <span>JSON Atlas</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
