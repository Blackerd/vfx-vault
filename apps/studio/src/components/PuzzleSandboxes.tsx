import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Diamond, Flame, Gem, Grid3X3, Heart, RotateCcw, Sparkles, Star, Triangle, XCircle } from 'lucide-react';
import {
  triggerBoardRipple,
  triggerGravityDrop,
  triggerInvalidShake,
  triggerTileSwap,
} from '@vfx-vault/core';
import type { SFXEngine, VFXParamValues } from '@vfx-vault/core';

interface PuzzleSandboxesProps {
  presetId: string;
  params: VFXParamValues;
  sfx: SFXEngine | null;
}

const GEM_PALETTE = [
  { bg: 'from-pink-500 to-rose-600', border: 'border-pink-300/60', icon: Heart },
  { bg: 'from-sky-400 to-blue-600', border: 'border-sky-200/60', icon: Diamond },
  { bg: 'from-amber-400 to-orange-500', border: 'border-amber-200/60', icon: Star },
  { bg: 'from-emerald-400 to-green-600', border: 'border-emerald-200/60', icon: Gem },
  { bg: 'from-violet-400 to-purple-600', border: 'border-violet-200/60', icon: Triangle },
];

const MERGE_LEVELS = [
  { value: 2, bg: 'from-sky-500 to-blue-600' },
  { value: 4, bg: 'from-emerald-500 to-teal-600' },
  { value: 8, bg: 'from-amber-400 to-orange-500' },
  { value: 16, bg: 'from-orange-500 to-rose-600' },
  { value: 32, bg: 'from-pink-500 to-fuchsia-600' },
  { value: 64, bg: 'from-violet-500 to-indigo-600' },
  { value: 128, bg: 'from-yellow-400 to-amber-500' },
  { value: 256, bg: 'from-cyan-400 to-indigo-500' },
  { value: 512, bg: 'from-rose-500 to-purple-600' },
  { value: 1024, bg: 'from-amber-300 to-rose-500' },
  { value: 2048, bg: 'from-yellow-300 via-amber-400 to-orange-500' },
];

const COMBO_TIERS = [
  { label: 'NICE!', mult: 'x2', accent: '#38bdf8' },
  { label: 'SWEET!', mult: 'x3', accent: '#34d399' },
  { label: 'AMAZING!', mult: 'x4', accent: '#facc15' },
  { label: 'DIVINE!', mult: 'x5', accent: '#f472b6' },
  { label: 'UNBELIEVABLE!', mult: 'x6', accent: '#fb923c' },
];

export function PuzzleSandboxes({ presetId, params, sfx }: PuzzleSandboxesProps) {
  // 1. Tile Swap state
  const tileARef = useRef<HTMLDivElement | null>(null);
  const tileBRef = useRef<HTMLDivElement | null>(null);
  const [swapped, setSwapped] = useState(false);

  // 2. Gravity Cascade state
  const cascadeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [cascadeSeed, setCascadeSeed] = useState(1);

  // 3. Tile Merge state
  const mergeLeftRef = useRef<HTMLDivElement | null>(null);
  const mergeRightRef = useRef<HTMLDivElement | null>(null);
  const mergeCenterRef = useRef<HTMLDivElement | null>(null);
  const [mergeIdx, setMergeIdx] = useState(0);
  const [merging, setMerging] = useState(false);

  // 5. Drag & Snap state
  const snapBlockRef = useRef<HTMLDivElement | null>(null);
  const [snappedCell, setSnappedCell] = useState(4);
  const [hoverCell, setHoverCell] = useState<number | null>(null);
  const [isHolding, setIsHolding] = useState(false);

  // 6. Invalid Shake state
  const rejectRowRef = useRef<HTMLDivElement | null>(null);

  // 7. Board Domino Wave state
  const waveRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // 8. Combo Banner state
  const comboElRef = useRef<HTMLDivElement | null>(null);
  const [comboTierIdx, setComboTierIdx] = useState(0);

  // Auto trigger cascade once when entering gravity preset
  useEffect(() => {
    if (presetId !== 'puzzle-gravity-cascade') return;
    runCascade();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetId]);

  const runSwap = (invalid: boolean) => {
    const dur = Number(params.duration ?? 260);
    const arcLift = Number(params.arcLift ?? 16);
    const liftScale = Number(params.liftScale ?? 1.14);

    if (invalid) {
      sfx?.play('answer-wrong', { volume: 0.65 });
      triggerTileSwap(tileARef.current, tileBRef.current, {
        dx: 108,
        dy: 0,
        duration: dur,
        arcLift,
        liftScale,
        invalid: true,
      });
      return;
    }

    sfx?.play('tile-pop', { pitchJitter: 40 });
    triggerTileSwap(tileARef.current, tileBRef.current, {
      dx: 108,
      dy: 0,
      duration: dur,
      arcLift,
      liftScale,
      invalid: false,
    });
    window.setTimeout(() => {
      setSwapped((s) => !s);
    }, Math.round(dur * 0.92));
  };

  const runCascade = (onlyCol?: number) => {
    const dropHeight = Number(params.dropHeight ?? 165);
    const duration = Number(params.duration ?? 520);
    const staggerMs = Number(params.staggerMs ?? 55);
    const landSquash = Number(params.landSquash ?? 1.2);

    if (onlyCol === undefined) setCascadeSeed((s) => s + 1);

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (onlyCol !== undefined && c !== onlyCol) continue;
        const idx = r * 4 + c;
        const el = cascadeRefs.current[idx];
        const delay = (onlyCol !== undefined ? 0 : c * staggerMs) + (3 - r) * 35;
        triggerGravityDrop(el, { dropHeight, duration, delay, landSquash });
        if (r === 3) {
          window.setTimeout(() => {
            sfx?.play('tile-pop', { comboStep: c, volume: 0.45 });
          }, delay + Math.round(duration * 0.52));
        }
      }
    }
  };

  const runMerge = () => {
    if (merging) return;
    setMerging(true);
    const pullMs = Number(params.pullMs ?? 160);
    const popScale = Number(params.popScale ?? 1.34);
    const glow = String(params.glowColor ?? '#facc15');

    sfx?.play('ui-click', { volume: 0.4 });
    mergeLeftRef.current?.animate(
      [
        { transform: 'translateX(0) scale(1)', opacity: 1 },
        { transform: 'translateX(64px) scale(0.85)', opacity: 0.9 },
      ],
      { duration: pullMs, easing: 'cubic-bezier(0.55, 0, 1, 0.45)' },
    );
    mergeRightRef.current?.animate(
      [
        { transform: 'translateX(0) scale(1)', opacity: 1 },
        { transform: 'translateX(-64px) scale(0.85)', opacity: 0.9 },
      ],
      { duration: pullMs, easing: 'cubic-bezier(0.55, 0, 1, 0.45)' },
    );

    window.setTimeout(() => {
      const nextIdx = (mergeIdx + 1) % MERGE_LEVELS.length;
      setMergeIdx(nextIdx);
      sfx?.play('coin-pickup', { comboStep: nextIdx % 8 });
      mergeCenterRef.current?.animate(
        [
          { transform: 'scale(0.68)', boxShadow: `0 0 0 0 ${glow}` },
          { transform: `scale(${popScale})`, boxShadow: `0 0 38px ${glow}`, offset: 0.38 },
          { transform: 'scale(0.94)', boxShadow: `0 0 12px ${glow}55`, offset: 0.72 },
          { transform: 'scale(1)', boxShadow: '0 0 0 0 transparent' },
        ],
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
      setMerging(false);
    }, pullMs);
  };

  const snapToCell = (cellIdx: number) => {
    setSnappedCell(cellIdx);
    setIsHolding(false);
    sfx?.play('ui-click', { pitchJitter: 30, volume: 0.75 });
    const snapMs = Number(params.snapMs ?? 220);
    const lift = Number(params.liftScale ?? 1.14);
    const tilt = Number(params.tiltDeg ?? 6);
    window.requestAnimationFrame(() => {
      snapBlockRef.current?.animate(
        [
          { transform: `scale(${lift}) rotate(${tilt}deg)` },
          { transform: 'scale(1.13, 0.87) rotate(0deg)', offset: 0.45 },
          { transform: 'scale(0.97, 1.03)', offset: 0.78 },
          { transform: 'scale(1, 1)' },
        ],
        { duration: snapMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    });
  };

  const runRejectShake = () => {
    sfx?.play('answer-wrong', { volume: 0.7 });
    triggerInvalidShake(rejectRowRef.current, {
      amplitude: Number(params.amplitude ?? 12),
      duration: Number(params.duration ?? 360),
      flashColor: String(params.flashColor ?? '#ef4444'),
    });
  };

  const runWaveFrom = (originRow: number, originCol: number) => {
    sfx?.play('tile-pop', { comboStep: (originRow + originCol) % 7, volume: 0.75 });
    const tiles = Array.from({ length: 25 }, (_, i) => ({
      el: waveRefs.current[i],
      row: Math.floor(i / 5),
      col: i % 5,
    }));
    triggerBoardRipple(tiles, originRow, originCol, {
      waveSpeedMs: Number(params.waveSpeedMs ?? 65),
      popScale: Number(params.popScale ?? 1.24),
      liftPx: Number(params.liftPx ?? 10),
      color: String(params.color ?? '#38bdf8'),
    });
  };

  const runComboBanner = () => {
    const next = (comboTierIdx + 1) % COMBO_TIERS.length;
    setComboTierIdx(next);
    sfx?.play(next >= 3 ? 'gacha-ssr' : 'answer-correct', { comboStep: next, volume: 0.7 });
    const pop = Number(params.popScale ?? 1.32);
    const tilt = Number(params.tiltDeg ?? -6);
    const dur = Number(params.duration ?? 950);
    comboElRef.current?.animate(
      [
        { transform: `scale(0.35) rotate(${tilt * 2}deg)`, opacity: 0 },
        { transform: `scale(${pop}) rotate(${tilt}deg)`, opacity: 1, offset: 0.24 },
        { transform: `scale(0.96) rotate(${tilt}deg)`, opacity: 1, offset: 0.42 },
        { transform: `scale(1.03) rotate(${tilt}deg)`, opacity: 1, offset: 0.76 },
        { transform: `translateY(-22px) scale(1.08) rotate(${tilt}deg)`, opacity: 0.15 },
      ],
      { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  };

  // ==================== RENDER PER PRESET ====================

  if (presetId === 'puzzle-tile-swap') {
    const colA = swapped ? String(params.color2) : String(params.color);
    const colB = swapped ? String(params.color) : String(params.color2);
    return (
      <div className="text-center space-y-6">
        <div className="inline-flex items-center gap-6 p-6 rounded-3xl bg-[#0e1018] border border-studio-border shadow-2xl">
          <div
            ref={tileARef}
            onClick={() => runSwap(false)}
            style={{ backgroundColor: colA, boxShadow: `0 12px 28px -6px ${colA}88` }}
            className="w-20 h-20 rounded-2xl border-2 border-white/40 flex items-center justify-center cursor-pointer select-none"
          >
            {swapped ? <Diamond className="w-9 h-9 text-white drop-shadow" /> : <Star className="w-9 h-9 text-white drop-shadow" />}
          </div>

          <ArrowLeftRight className="w-5 h-5 text-zinc-500" />

          <div
            ref={tileBRef}
            onClick={() => runSwap(false)}
            style={{ backgroundColor: colB, boxShadow: `0 12px 28px -6px ${colB}88` }}
            className="w-20 h-20 rounded-2xl border-2 border-white/40 flex items-center justify-center cursor-pointer select-none"
          >
            {swapped ? <Star className="w-9 h-9 text-white drop-shadow" /> : <Diamond className="w-9 h-9 text-white drop-shadow" />}
          </div>
        </div>

        <div className="flex items-center justify-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => runSwap(false)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg active:scale-95 transition"
          >
            Hoán đổi hợp lệ (Swap Arc)
          </button>
          <button
            type="button"
            onClick={() => runSwap(true)}
            className="px-4 py-2.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold shadow-lg active:scale-95 transition"
          >
            Đổi sai (Bounce Back!)
          </button>
        </div>
      </div>
    );
  }

  if (presetId === 'puzzle-gravity-cascade') {
    return (
      <div className="text-center space-y-5">
        <div className="inline-grid grid-cols-4 gap-2.5 p-4 rounded-2xl bg-[#0e1018] border border-studio-border shadow-2xl overflow-hidden">
          {Array.from({ length: 16 }, (_, idx) => {
            const col = idx % 4;
            const gem = GEM_PALETTE[(idx + cascadeSeed * 2 + col) % GEM_PALETTE.length];
            const Icon = gem.icon;
            return (
              <div
                key={idx}
                ref={(el) => {
                  cascadeRefs.current[idx] = el;
                }}
                onClick={() => runCascade(col)}
                title={`Click thả lại cột ${col + 1}`}
                className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gem.bg} border-2 ${gem.border} flex items-center justify-center cursor-pointer shadow-lg`}
              >
                <Icon className="w-6 h-6 text-white drop-shadow" />
              </div>
            );
          })}
        </div>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => runCascade()}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold shadow-lg active:scale-95 transition"
          >
            Thả Cascade Mới Toàn Bảng!
          </button>
          <p className="text-[11px] text-zinc-400">Hoặc click từng cột riêng để thả cột đó.</p>
        </div>
      </div>
    );
  }

  if (presetId === 'puzzle-tile-merge') {
    const cur = MERGE_LEVELS[mergeIdx];
    const next = MERGE_LEVELS[(mergeIdx + 1) % MERGE_LEVELS.length];
    return (
      <div className="text-center space-y-6">
        <div className="flex items-center justify-center gap-4 p-6 rounded-3xl bg-[#0e1018] border border-studio-border shadow-2xl relative">
          <div
            ref={mergeLeftRef}
            className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${cur.bg} border border-white/30 flex items-center justify-center font-black text-xl text-white opacity-80`}
          >
            {cur.value}
          </div>

          <div
            ref={mergeCenterRef}
            onClick={runMerge}
            className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${next.bg} border-2 border-white/50 flex flex-col items-center justify-center cursor-pointer select-none shadow-xl z-10`}
          >
            <span className="text-[10px] font-mono text-white/80 uppercase">Merged</span>
            <span className="font-black text-3xl text-white drop-shadow">{next.value}</span>
          </div>

          <div
            ref={mergeRightRef}
            className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${cur.bg} border border-white/30 flex items-center justify-center font-black text-xl text-white opacity-80`}
          >
            {cur.value}
          </div>
        </div>

        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={runMerge}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold shadow-lg active:scale-95 transition flex items-center gap-1.5"
          >
            <Flame className="w-4 h-4" />
            <span>Hợp Nhất ({cur.value} + {cur.value} → {next.value})</span>
          </button>
          <button
            type="button"
            onClick={() => setMergeIdx(0)}
            title="Reset về 2"
            className="p-2.5 rounded-xl bg-studio-card border border-studio-border text-zinc-400 hover:text-white"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (presetId === 'puzzle-hint-wiggle') {
    const hintIndices = new Set([1, 4]);
    return (
      <div className="text-center space-y-4">
        <style>{`
          @keyframes live-puzzle-hint {
            0%, 58%, 100% { transform: translateY(0) rotate(0deg) scale(1); box-shadow: 0 0 0 0 transparent; }
            66% { transform: translateY(-${params.hopPx}px) rotate(-${params.wiggleDeg}deg) scale(1.08); box-shadow: 0 0 24px ${params.glowColor}cc; }
            74% { transform: translateY(-${params.hopPx}px) rotate(${params.wiggleDeg}deg) scale(1.1); box-shadow: 0 0 28px ${params.glowColor}; }
            82% { transform: translateY(-${Math.round(Number(params.hopPx) * 0.5)}px) rotate(-${Math.round(Number(params.wiggleDeg) * 0.6)}deg) scale(1.05); }
            90% { transform: translateY(0) rotate(${Math.round(Number(params.wiggleDeg) * 0.3)}deg) scale(1.02); }
          }
        `}</style>
        <div className="inline-grid grid-cols-3 gap-3 p-5 rounded-3xl bg-[#0e1018] border border-studio-border shadow-2xl">
          {Array.from({ length: 9 }, (_, idx) => {
            const isHint = hintIndices.has(idx);
            const gem = isHint ? GEM_PALETTE[2] : GEM_PALETTE[idx % GEM_PALETTE.length];
            const Icon = gem.icon;
            return (
              <div
                key={idx}
                style={
                  isHint
                    ? {
                        animation: `live-puzzle-hint ${params.cycleSec}s ease-in-out infinite`,
                        borderColor: String(params.glowColor),
                      }
                    : undefined
                }
                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gem.bg} border-2 ${gem.border} flex items-center justify-center shadow-md ${
                  isHint ? 'z-10' : 'opacity-70'
                }`}
              >
                <Icon className="w-7 h-7 text-white drop-shadow" />
              </div>
            );
          })}
        </div>
        <p className="text-xs text-zinc-400">
          2 ô gợi ý định kỳ bật nhẹ & phát vòng sáng dịu, các ô xung quanh giữ yên để dẫn mắt người chơi.
        </p>
      </div>
    );
  }

  if (presetId === 'puzzle-drag-snap') {
    const col = String(params.color ?? '#6366f1');
    const lift = Number(params.liftScale ?? 1.14);
    const tilt = Number(params.tiltDeg ?? 6);
    return (
      <div className="text-center space-y-5">
        <div className="inline-grid grid-cols-3 gap-2.5 p-4 rounded-3xl bg-[#0e1018] border border-studio-border shadow-2xl">
          {Array.from({ length: 9 }, (_, idx) => {
            const occupied = snappedCell === idx;
            const ghost = hoverCell === idx && !occupied;
            return (
              <div
                key={idx}
                onMouseEnter={() => setHoverCell(idx)}
                onMouseLeave={() => setHoverCell(null)}
                onMouseDown={() => setIsHolding(true)}
                onClick={() => snapToCell(idx)}
                style={
                  ghost
                    ? { borderColor: col, backgroundColor: `${col}22` }
                    : undefined
                }
                className="w-20 h-20 rounded-2xl border-2 border-dashed border-studio-border bg-[#090a10] flex items-center justify-center cursor-pointer transition-colors relative"
              >
                {occupied && (
                  <div
                    ref={snapBlockRef}
                    style={{
                      backgroundColor: col,
                      transform: isHolding ? `scale(${lift}) rotate(${tilt}deg)` : 'scale(1)',
                      boxShadow: isHolding
                        ? `0 22px 40px rgba(0,0,0,0.6), 0 0 24px ${col}88`
                        : `0 6px 16px ${col}44`,
                    }}
                    className="w-[70px] h-[70px] rounded-xl border-2 border-white/40 flex flex-col items-center justify-center text-white font-bold text-xs transition-transform"
                  >
                    <Grid3X3 className="w-6 h-6 mb-0.5" />
                    <span>SNAP</span>
                  </div>
                )}
                {ghost && (
                  <span className="text-[10px] font-mono text-zinc-300 opacity-80">DROP HERE</span>
                )}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-zinc-400">
          Di chuột qua ô bất kỳ để xem bóng mờ (Ghost Preview) → Click ô để nhấc khối và hít khóa vào lưới!
        </p>
      </div>
    );
  }

  if (presetId === 'puzzle-invalid-shake') {
    const letters = ['P', 'U', 'Z', 'Z', 'L'];
    return (
      <div className="text-center space-y-6">
        <div
          ref={rejectRowRef}
          onClick={runRejectShake}
          className="inline-flex gap-2.5 p-4 rounded-2xl bg-[#0e1018] border border-studio-border cursor-pointer shadow-2xl"
        >
          {letters.map((ch, idx) => (
            <div
              key={idx}
              className="w-14 h-14 rounded-xl bg-studio-card border-2 border-zinc-600 flex items-center justify-center text-2xl font-black text-white select-none"
            >
              {ch}
            </div>
          ))}
        </div>
        <div>
          <button
            type="button"
            onClick={runRejectShake}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg active:scale-95 transition inline-flex items-center gap-1.5"
          >
            <XCircle className="w-4 h-4" />
            <span>Thử Nước Đi Sai (Reject Shake!)</span>
          </button>
        </div>
      </div>
    );
  }

  if (presetId === 'puzzle-board-wave') {
    return (
      <div className="text-center space-y-4">
        <div className="inline-grid grid-cols-5 gap-2 p-4 rounded-3xl bg-[#0e1018] border border-studio-border shadow-2xl">
          {Array.from({ length: 25 }, (_, idx) => {
            const r = Math.floor(idx / 5);
            const c = idx % 5;
            const gem = GEM_PALETTE[(r + c) % GEM_PALETTE.length];
            const Icon = gem.icon;
            return (
              <button
                key={idx}
                ref={(el) => {
                  waveRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => runWaveFrom(r, c)}
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gem.bg} border border-white/35 flex items-center justify-center cursor-pointer shadow-md hover:brightness-110`}
              >
                <Icon className="w-5 h-5 text-white drop-shadow" />
              </button>
            );
          })}
        </div>
        <p className="text-xs text-zinc-400">
          Click vào <strong className="text-white">bất kỳ ô nào</strong> trên bảng 5×5 để kích hoạt sóng Domino lan tỏa từ đúng ô đó!
        </p>
      </div>
    );
  }

  // 8. puzzle-combo-banner
  const tier = COMBO_TIERS[comboTierIdx];
  const primaryCol = comboTierIdx === 0 ? String(params.color ?? '#facc15') : tier.accent;
  return (
    <div className="text-center space-y-6">
      <div className="w-80 h-44 mx-auto rounded-3xl bg-[#0e1018] border border-studio-border flex items-center justify-center relative overflow-hidden shadow-2xl">
        <div
          style={{ background: `radial-gradient(circle, ${primaryCol}35, transparent 68%)` }}
          className="absolute inset-0 pointer-events-none"
        />
        <div
          ref={comboElRef}
          onClick={runComboBanner}
          style={{
            transform: `rotate(${params.tiltDeg}deg)`,
            textShadow: `0 6px 24px ${primaryCol}aa`,
          }}
          className="cursor-pointer select-none z-10 text-center"
        >
          <div className="text-4xl font-black italic tracking-tight" style={{ color: primaryCol }}>
            {tier.label}
          </div>
          <div className="inline-block mt-1 px-3 py-0.5 rounded-full bg-white/10 border border-white/25 text-xs font-mono font-bold text-white">
            COMBO {tier.mult}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={runComboBanner}
        className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold shadow-lg active:scale-95 transition inline-flex items-center gap-1.5"
      >
        <Sparkles className="w-4 h-4" />
        <span>Nổ Chuỗi Combo Tiếp ({tier.mult})!</span>
      </button>
    </div>
  );
}
