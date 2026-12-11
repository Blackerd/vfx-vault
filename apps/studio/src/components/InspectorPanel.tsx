import { useState } from 'react';
import { Code2, Film, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { VFXEffectDef, VFXParamValues } from '@vfx-vault/core';
import { CodeExportTab } from './CodeExportTab';
import { SpritesheetTab } from './SpritesheetTab';

type InspectorTab = 'params' | 'code' | 'spritesheet';

interface InspectorPanelProps {
  effect: VFXEffectDef;
  params: VFXParamValues;
  onChangeParam: (key: string, value: number | string | boolean) => void;
  onApplyVariant: (variantParams: VFXParamValues) => void;
  onReset: () => void;
}

export function InspectorPanel({
  effect,
  params,
  onChangeParam,
  onApplyVariant,
  onReset,
}: InspectorPanelProps) {
  const [tab, setTab] = useState<InspectorTab>('params');

  return (
    <aside className="w-[360px] shrink-0 border-l border-studio-border bg-studio-panel flex flex-col h-full overflow-hidden">
      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-studio-border bg-[#0c0d14] p-1 gap-1 shrink-0">
        {[
          { id: 'params' as const, label: 'Tùy chỉnh', icon: SlidersHorizontal },
          { id: 'code' as const, label: 'Lấy Code', icon: Code2 },
          { id: 'spritesheet' as const, label: 'Xuất Sprite', icon: Film },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-studio-card/70'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden">
        {tab === 'params' && (
          <div className="h-full flex flex-col">
            <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
              {/* Quick Preset Variants */}
              {effect.variants && effect.variants.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-zinc-400 mb-2">
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                    <span>Biến thể nhanh (Presets)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {effect.variants.map((v) => (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => onApplyVariant(v.params)}
                        className="px-2.5 py-1 rounded-md bg-studio-card hover:bg-indigo-500/20 border border-studio-border hover:border-indigo-500/45 text-[11px] font-medium text-zinc-200 transition flex items-center gap-1.5"
                      >
                        {typeof v.params.color === 'string' && (
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/25"
                            style={{ backgroundColor: v.params.color }}
                          />
                        )}
                        <span>{v.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Parameter Controls */}
              <div className="space-y-3.5">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400">
                  Thông số Realtime
                </div>

                {effect.params.map((schema) => {
                  const val = params[schema.key] ?? schema.default;

                  if (schema.type === 'color') {
                    return (
                      <div
                        key={schema.key}
                        className="flex items-center justify-between gap-2 bg-[#0c0d14] border border-studio-border/80 rounded-lg px-2.5 py-2"
                      >
                        <span className="text-xs text-zinc-300 font-medium">{schema.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-zinc-400 uppercase">
                            {String(val)}
                          </span>
                          <input
                            type="color"
                            value={String(val)}
                            onChange={(e) => onChangeParam(schema.key, e.target.value)}
                            className="w-7 h-7 rounded cursor-pointer bg-transparent border border-studio-border p-0.5"
                          />
                        </div>
                      </div>
                    );
                  }

                  if (schema.type === 'number') {
                    const num = Number(val);
                    return (
                      <div key={schema.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-zinc-300 font-medium">{schema.label}</span>
                          <span className="font-mono text-[11px] text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded">
                            {Number.isInteger(num) ? num : num.toFixed(2)}
                            {schema.unit ?? ''}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={schema.min ?? 0}
                          max={schema.max ?? 100}
                          step={schema.step ?? 1}
                          value={num}
                          onChange={(e) => onChangeParam(schema.key, Number(e.target.value))}
                          className="w-full studio-slider"
                        />
                      </div>
                    );
                  }

                  if (schema.type === 'boolean') {
                    const checked = Boolean(val);
                    return (
                      <button
                        key={schema.key}
                        type="button"
                        onClick={() => onChangeParam(schema.key, !checked)}
                        className="w-full flex items-center justify-between bg-[#0c0d14] border border-studio-border/80 rounded-lg px-2.5 py-2 text-xs"
                      >
                        <span className="text-zinc-300 font-medium">{schema.label}</span>
                        <span
                          className={`w-9 h-5 rounded-full p-0.5 transition flex items-center ${
                            checked ? 'bg-indigo-600 justify-end' : 'bg-zinc-700 justify-start'
                          }`}
                        >
                          <span className="w-4 h-4 rounded-full bg-white shadow" />
                        </span>
                      </button>
                    );
                  }

                  if (schema.type === 'select' && schema.options) {
                    return (
                      <div key={schema.key} className="space-y-1.5">
                        <label className="text-xs text-zinc-300 font-medium block">
                          {schema.label}
                        </label>
                        <select
                          value={String(val)}
                          onChange={(e) => onChangeParam(schema.key, e.target.value)}
                          className="w-full bg-[#0c0d14] border border-studio-border rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                        >
                          {schema.options.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  // text input
                  return (
                    <div key={schema.key} className="space-y-1.5">
                      <label className="text-xs text-zinc-300 font-medium block">
                        {schema.label}
                      </label>
                      <input
                        type="text"
                        value={String(val)}
                        onChange={(e) => onChangeParam(schema.key, e.target.value)}
                        className="w-full bg-[#0c0d14] border border-studio-border rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer actions */}
            <div className="p-3 border-t border-studio-border bg-[#0c0d14] flex items-center gap-2">
              <button
                type="button"
                onClick={onReset}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-studio-card hover:bg-[#222638] border border-studio-border text-xs font-medium text-zinc-300 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Mặc định</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('code')}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </button>
            </div>
          </div>
        )}

        {tab === 'code' && <CodeExportTab effect={effect} params={params} />}
        {tab === 'spritesheet' && <SpritesheetTab effect={effect} params={params} />}
      </div>
    </aside>
  );
}
