import { useMemo, useState } from 'react';
import { Check, Code2, Copy, Download, FileJson, Layers, Sparkles } from 'lucide-react';
import { generateCodeSnippet } from '@vfx-vault/core';
import type { CodeExportFormat, VFXEffectDef, VFXParamValues } from '@vfx-vault/core';

interface CodeExportTabProps {
  effect: VFXEffectDef;
  params: VFXParamValues;
}

const FORMATS: Array<{ id: CodeExportFormat; label: string; hint: string }> = [
  {
    id: 'standalone',
    label: 'Standalone',
    hint: '1 file JS tự chạy 100%, 0 dependency — copy thả thẳng vào dự án game là chạy ngay!',
  },
  {
    id: 'import',
    label: 'Import Core',
    hint: 'Import siêu nhẹ từ @vfx-vault/core (tree-shakeable, phù hợp khi dùng nhiều VFX).',
  },
  {
    id: 'react',
    label: 'React Hook',
    hint: 'Hook useVFX() gắn lớp phủ canvas tự động cho dự án React / Vite / Zalo Mini App.',
  },
  {
    id: 'engine',
    label: 'Game Engine',
    hint: 'Tích hợp vào Game Loop Canvas 2D hoặc ShaderMaterial cho Three.js / PixiJS / Phaser.',
  },
  {
    id: 'json',
    label: 'JSON Preset',
    hint: 'Lưu cấu hình thông số đã tinh chỉnh dưới dạng JSON gọn nhẹ.',
  },
];

export function CodeExportTab({ effect, params }: CodeExportTabProps) {
  const [format, setFormat] = useState<CodeExportFormat>('standalone');
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => generateCodeSnippet(effect, format, params), [effect, format, params]);
  const kb = useMemo(() => (new Blob([code]).size / 1024).toFixed(2), [code]);
  const activeMeta = FORMATS.find((f) => f.id === format)!;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const ext = format === 'json' ? 'json' : format === 'react' ? 'tsx' : 'js';
    const filename = `${effect.id}.${format}.${ext}`;
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Format tabs */}
      <div className="p-3 border-b border-studio-border space-y-2.5">
        <div className="flex flex-wrap gap-1">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormat(f.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition border ${
                format === f.id
                  ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/45'
                  : 'bg-studio-card/70 text-zinc-400 border-transparent hover:text-zinc-200 hover:bg-studio-card'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="p-2.5 rounded-lg bg-[#0b0c12] border border-studio-border text-[11px] text-zinc-400 flex items-start gap-2">
          {format === 'json' ? (
            <FileJson className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
          ) : format === 'standalone' ? (
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
          ) : format === 'engine' ? (
            <Layers className="w-3.5 h-3.5 text-fuchsia-400 shrink-0 mt-0.5" />
          ) : (
            <Code2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{activeMeta.hint}</span>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Đã copy vào Clipboard!' : 'Copy Code'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            title="Tải xuống file"
            className="px-3 py-2 rounded-lg bg-studio-card hover:bg-[#222638] border border-studio-border text-zinc-200 text-xs font-medium flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải file</span>
          </button>
        </div>
      </div>

      {/* Code viewer */}
      <div className="flex-1 flex flex-col min-h-0 bg-[#08090e]">
        <div className="px-3 py-1.5 border-b border-studio-border/60 flex items-center justify-between text-[10px] font-mono text-zinc-500">
          <span>
            {effect.id}.{format}.{format === 'json' ? 'json' : format === 'react' ? 'tsx' : 'js'}
          </span>
          <span className="text-emerald-400">{kb} KB (raw)</span>
        </div>
        <pre className="flex-1 overflow-auto p-3 text-[11px] leading-relaxed font-mono text-zinc-300 whitespace-pre">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
