import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileAudio,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Volume2,
  Waves,
} from 'lucide-react';
import {
  ALL_SFX_PRESETS,
  createSFX,
  generateSFXSnippet,
  SFX_CATEGORIES,
} from '@vfx-vault/core';
import type {
  SFXCategory,
  SFXExportFormat,
  SFXPreset,
  SFXWavExportResult,
  VFXParamValues,
} from '@vfx-vault/core';

function buildDefaults(preset: SFXPreset): VFXParamValues {
  const out: VFXParamValues = {};
  for (const p of preset.params) out[p.key] = p.default;
  return out;
}

const SOUNDBOARD_IDS = [
  { id: 'ui-click', label: 'Click' },
  { id: 'coin-pickup', label: 'Coin' },
  { id: 'answer-correct', label: 'Đúng!' },
  { id: 'sword-whoosh', label: 'Slash' },
  { id: 'hit-punch', label: 'Crit Hit' },
  { id: 'explosion-boom', label: 'Nổ!' },
];

export function SFXStudioView() {
  const sfxRef = useRef<ReturnType<typeof createSFX> | null>(null);
  const [selectedId, setSelectedId] = useState<string>(ALL_SFX_PRESETS[0].id);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<SFXCategory | 'all'>('all');
  const [tab, setTab] = useState<'params' | 'code'>('params');
  const [exportFmt, setExportFmt] = useState<SFXExportFormat>('standalone');
  const [copied, setCopied] = useState(false);

  const [paramsMap, setParamsMap] = useState<Record<string, VFXParamValues>>(() =>
    Object.fromEntries(ALL_SFX_PRESETS.map((s) => [s.id, buildDefaults(s)])),
  );
  const [comboStep, setComboStep] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [wavInfo, setWavInfo] = useState<SFXWavExportResult | null>(null);

  useEffect(() => {
    const engine = createSFX();
    engine.registerAll(ALL_SFX_PRESETS);
    sfxRef.current = engine;
    return () => {
      engine.destroy();
      sfxRef.current = null;
    };
  }, []);

  const selected = useMemo(
    () => ALL_SFX_PRESETS.find((s) => s.id === selectedId) ?? ALL_SFX_PRESETS[0],
    [selectedId],
  );
  const currentParams = paramsMap[selected.id] ?? buildDefaults(selected);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_SFX_PRESETS.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (q) {
        const hay = `${s.id} ${s.name} ${s.nameVi} ${s.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, category]);

  // Render real offline waveform peaks & WAV blob whenever preset/params/combo change
  useEffect(() => {
    const engine = sfxRef.current;
    if (!engine) return;
    let cancelled = false;
    let prevUrl: string | null = null;

    engine
      .renderOfflineWav(selected, { params: currentParams, comboStep })
      .then((res) => {
        if (cancelled) {
          URL.revokeObjectURL(res.url);
          return;
        }
        prevUrl = res.url;
        setWavInfo(res);
      })
      .catch(() => {
        /* ignore in headless environments without OfflineAudioContext */
      });

    return () => {
      cancelled = true;
      if (prevUrl) URL.revokeObjectURL(prevUrl);
    };
  }, [selected, currentParams, comboStep]);

  const playNow = useCallback(
    (overrideStep?: number, overrideParams?: VFXParamValues) => {
      sfxRef.current?.play(selected, {
        params: overrideParams ?? currentParams,
        comboStep: overrideStep ?? comboStep,
      });
      setPulseKey((k) => k + 1);
    },
    [selected, currentParams, comboStep],
  );

  // Space hotkey to audition current SFX
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        playNow();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playNow]);

  const handleComboTest = () => {
    const next = (comboStep + 1) % 9;
    setComboStep(next);
    playNow(next);
  };

  const handleSelect = (preset: SFXPreset) => {
    setSelectedId(preset.id);
    setComboStep(0);
    const p = paramsMap[preset.id] ?? buildDefaults(preset);
    sfxRef.current?.play(preset, { params: p, comboStep: 0 });
    setPulseKey((k) => k + 1);
  };

  const handleParamChange = (key: string, value: number | string | boolean) => {
    const next = { ...currentParams, [key]: value };
    setParamsMap((prev) => ({ ...prev, [selected.id]: next }));
  };

  const handleApplyVariant = (variantParams: VFXParamValues) => {
    const next = { ...buildDefaults(selected), ...variantParams };
    setParamsMap((prev) => ({ ...prev, [selected.id]: next }));
    playNow(comboStep, next);
  };

  const handleReset = () => {
    const next = buildDefaults(selected);
    setParamsMap((prev) => ({ ...prev, [selected.id]: next }));
    setComboStep(0);
    playNow(0, next);
  };

  const code = useMemo(
    () => generateSFXSnippet(selected, exportFmt, currentParams, comboStep),
    [selected, exportFmt, currentParams, comboStep],
  );
  const codeKB = useMemo(() => (new Blob([code]).size / 1024).toFixed(2), [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* ignore */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1700);
  };

  const handleDownloadWav = () => {
    if (!wavInfo) return;
    const a = document.createElement('a');
    a.href = wavInfo.url;
    a.download = `${selected.id}${comboStep > 0 ? `_combo${comboStep}` : ''}.wav`;
    a.click();
  };

  const handleDownloadCode = () => {
    const ext = exportFmt === 'json' ? 'json' : exportFmt === 'react' ? 'tsx' : 'js';
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selected.id}.sfx.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex min-h-0 overflow-hidden">
      {/* Left Catalog Sidebar */}
      <aside className="w-72 shrink-0 border-r border-studio-border bg-studio-panel flex flex-col h-full overflow-hidden">
        <div className="p-3 border-b border-studio-border space-y-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm SFX (coin, slash, gacha...)"
              className="w-full bg-[#0b0c12] border border-studio-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-1">
            {SFX_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-2 py-1.5 rounded-md text-[11px] font-medium text-left truncate transition border ${
                  category === cat.id
                    ? 'bg-emerald-500/15 text-emerald-200 border-emerald-500/40'
                    : 'bg-studio-card/60 text-zinc-400 border-transparent hover:bg-studio-card hover:text-zinc-200'
                }`}
              >
                {cat.labelVi}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filtered.map((s) => {
            const active = s.id === selected.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelect(s)}
                className={`w-full text-left p-2.5 rounded-lg border transition relative group ${
                  active
                    ? 'bg-emerald-500/12 border-emerald-500/45'
                    : 'bg-transparent border-transparent hover:bg-studio-card/80 hover:border-studio-border'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-emerald-400" />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-zinc-100 truncate">{s.nameVi}</div>
                    <div className="text-[11px] text-zinc-400 truncate mt-0.5">{s.name}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                      SYNTH
                    </span>
                    {s.supportsCombo && (
                      <span className="text-[9px] font-mono text-amber-300">+Combo</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Center Audio Synth Stage */}
      <main className="flex-1 flex flex-col items-center justify-between p-6 stage-bg-dark-grid overflow-y-auto relative">
        {/* Top info bar */}
        <div className="w-full max-w-2xl flex items-start justify-between gap-4 bg-[#0e1018]/90 border border-studio-border rounded-2xl p-4 backdrop-blur">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <h1 className="text-base font-bold text-white">{selected.nameVi}</h1>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Web Audio API • 0 KB MP3
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{selected.description}</p>
          </div>
          {wavInfo && (
            <div className="shrink-0 text-right font-mono text-[11px] text-zinc-400 space-y-0.5">
              <div className="text-emerald-300 font-semibold">{wavInfo.durationSec}s</div>
              <div>44.1kHz PCM</div>
              <div className="text-zinc-500">WAV ~{wavInfo.sizeKB} KB</div>
            </div>
          )}
        </div>

        {/* Waveform Visualizer & Big Trigger */}
        <div className="w-full max-w-2xl my-auto py-6 space-y-6">
          <div
            onClick={() => playNow()}
            className="cursor-pointer rounded-2xl bg-[#0b0c12]/90 border border-studio-border hover:border-emerald-500/50 p-6 transition shadow-2xl relative overflow-hidden group"
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 mb-4">
              <span className="flex items-center gap-1.5">
                <Waves className="w-3.5 h-3.5 text-emerald-400" />
                <span>REALTIME SYNTH WAVEFORM (Click để nghe thử)</span>
              </span>
              {comboStep > 0 && (
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/35">
                  Combo Pitch +{comboStep}
                </span>
              )}
            </div>

            {/* Waveform Bars */}
            <div
              key={pulseKey}
              className="h-36 flex items-center justify-center gap-[3px] px-2"
            >
              {(wavInfo?.peaks ?? Array.from({ length: 64 }, () => 0.12)).map((pk, idx) => {
                const pct = Math.max(6, Math.min(100, pk * 100));
                return (
                  <div
                    key={idx}
                    className="flex-1 rounded-full bg-gradient-to-t from-emerald-600 via-emerald-400 to-cyan-300 transition-all duration-150 group-hover:brightness-110"
                    style={{
                      height: `${pct}%`,
                      opacity: 0.35 + pk * 0.65,
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Primary Play + Combo + WAV Download Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => playNow()}
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/25 transition active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Phát âm thanh (Space)</span>
            </button>

            {selected.supportsCombo && (
              <button
                type="button"
                onClick={handleComboTest}
                className="px-4 py-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95"
              >
                <TrendingUp className="w-4 h-4 text-amber-400" />
                <span>Test Combo Pitch ({comboStep > 0 ? `x${comboStep + 1}` : '+1'})</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadWav}
              disabled={!wavInfo}
              className="px-4 py-3 rounded-xl bg-studio-card hover:bg-[#23273a] border border-studio-border text-zinc-100 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
            >
              <FileAudio className="w-4 h-4 text-cyan-400" />
              <span>Tải .WAV (Unity/Godot)</span>
            </button>
          </div>
        </div>

        {/* Quick Soundboard Footer */}
        <div className="w-full max-w-2xl bg-[#0e1018]/90 border border-studio-border rounded-xl p-2.5 flex items-center justify-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-mono text-zinc-500 uppercase px-1.5">Test nhanh:</span>
          {SOUNDBOARD_IDS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => sfxRef.current?.play(item.id, { pitchJitter: 20 })}
              className="px-2.5 py-1 rounded-md bg-studio-card hover:bg-emerald-500/20 border border-studio-border hover:border-emerald-500/40 text-xs text-zinc-200 transition active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </div>
      </main>

      {/* Right Inspector & Code Export */}
      <aside className="w-[360px] shrink-0 border-l border-studio-border bg-studio-panel flex flex-col h-full overflow-hidden">
        <div className="grid grid-cols-2 border-b border-studio-border bg-[#0c0d14] p-1 gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setTab('params')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition ${
              tab === 'params'
                ? 'bg-emerald-600 text-white'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-studio-card/70'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Tùy chỉnh Synth</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('code')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition ${
              tab === 'code'
                ? 'bg-emerald-600 text-white'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-studio-card/70'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Lấy Code / WAV</span>
          </button>
        </div>

        {tab === 'params' ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
              {selected.variants && selected.variants.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-zinc-400 mb-2">
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                    <span>Biến thể âm thanh</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.variants.map((v) => (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => handleApplyVariant(v.params)}
                        className="px-2.5 py-1 rounded-md bg-studio-card hover:bg-emerald-500/20 border border-studio-border hover:border-emerald-500/45 text-[11px] font-medium text-zinc-200 transition"
                      >
                        {v.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3.5">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400">
                  Thông số tổng hợp (kéo xong tự phát thử)
                </div>

                {selected.params.map((schema) => {
                  const num = Number(currentParams[schema.key] ?? schema.default);
                  return (
                    <div key={schema.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300 font-medium">{schema.label}</span>
                        <span className="font-mono text-[11px] text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                          {num.toFixed(schema.step && schema.step < 0.02 ? 3 : 2)}
                          {schema.unit ?? ''}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={schema.min ?? 0}
                        max={schema.max ?? 2}
                        step={schema.step ?? 0.05}
                        value={num}
                        onChange={(e) => handleParamChange(schema.key, Number(e.target.value))}
                        onMouseUp={() => playNow()}
                        onTouchEnd={() => playNow()}
                        className="w-full studio-slider"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-3 border-t border-studio-border bg-[#0c0d14] flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-studio-card hover:bg-[#222638] border border-studio-border text-xs font-medium text-zinc-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Mặc định</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('code')}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-studio-border space-y-2.5">
              <div className="flex flex-wrap gap-1">
                {(['standalone', 'import', 'react', 'json'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setExportFmt(fmt)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition ${
                      exportFmt === fmt
                        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/45'
                        : 'bg-studio-card text-zinc-400 border-transparent hover:text-zinc-200'
                    }`}
                  >
                    {fmt === 'standalone'
                      ? 'Standalone JS'
                      : fmt === 'import'
                        ? 'Import Core'
                        : fmt === 'react'
                          ? 'React'
                          : 'JSON'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    copied ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Đã copy!' : 'Copy Code'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadWav}
                  className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <FileAudio className="w-3.5 h-3.5" />
                  <span>Tải .WAV</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleDownloadCode}
                className="w-full py-1.5 rounded-lg bg-studio-card hover:bg-[#23273a] border border-studio-border text-zinc-300 text-[11px] font-medium flex items-center justify-center gap-1.5"
              >
                <Download className="w-3 h-3" />
                <span>Tải file code ({codeKB} KB)</span>
              </button>
            </div>

            <pre className="flex-1 overflow-auto p-3 text-[11px] leading-relaxed font-mono text-zinc-300 bg-[#08090e] whitespace-pre">
              <code>{code}</code>
            </pre>
          </div>
        )}
      </aside>
    </div>
  );
}
