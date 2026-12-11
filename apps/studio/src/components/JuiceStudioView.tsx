import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Coins,
  Copy,
  Download,
  Heart,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  ALL_SFX_PRESETS,
  animateRollingNumber,
  createSFX,
  generateJuiceSnippet,
  JUICE_CATEGORIES,
  JUICE_PRESETS,
  triggerHitFeedback,
  triggerSquashStretch,
} from '@vfx-vault/core';
import type {
  JuiceCategory,
  JuiceExportFormat,
  JuicePreset,
  VFXParamValues,
} from '@vfx-vault/core';
import { PuzzleSandboxes } from './PuzzleSandboxes';

function buildDefaults(preset: JuicePreset): VFXParamValues {
  const out: VFXParamValues = {};
  for (const p of preset.params) out[p.key] = p.default;
  return out;
}

export function JuiceStudioView() {
  const sfxRef = useRef<ReturnType<typeof createSFX> | null>(null);
  const [selectedId, setSelectedId] = useState<string>(JUICE_PRESETS[0].id);
  const [category, setCategory] = useState<JuiceCategory | 'all'>('all');
  const [tab, setTab] = useState<'params' | 'code'>('params');
  const [exportFmt, setExportFmt] = useState<JuiceExportFormat>('standalone');
  const [copied, setCopied] = useState(false);

  const [paramsMap, setParamsMap] = useState<Record<string, VFXParamValues>>(() =>
    Object.fromEntries(JUICE_PRESETS.map((j) => [j.id, buildDefaults(j)])),
  );

  // Sandbox interactive states
  const squashElRef = useRef<HTMLButtonElement | null>(null);
  const hitDummyRef = useRef<HTMLDivElement | null>(null);
  const chestRef = useRef<HTMLDivElement | null>(null);
  const counterElRef = useRef<HTMLDivElement | null>(null);
  const glitchElRef = useRef<HTMLDivElement | null>(null);
  const speedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const transitionBoxRef = useRef<HTMLDivElement | null>(null);

  const [hp, setHp] = useState(100);
  const [score, setScore] = useState(1250);
  const [displayScore, setDisplayScore] = useState(1250);
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [chestOpened, setChestOpened] = useState(false);
  const [hitCount, setHitCount] = useState(0);
  const [typedLen, setTypedLen] = useState(0);
  const [typeRunId, setTypeRunId] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);

  useEffect(() => {
    const sfx = createSFX();
    sfx.registerAll(ALL_SFX_PRESETS);
    sfxRef.current = sfx;
    return () => {
      sfx.destroy();
      sfxRef.current = null;
    };
  }, []);

  const selected = useMemo(
    () => JUICE_PRESETS.find((j) => j.id === selectedId) ?? JUICE_PRESETS[0],
    [selectedId],
  );
  const params = paramsMap[selected.id] ?? buildDefaults(selected);

  const filtered = useMemo(
    () => JUICE_PRESETS.filter((j) => category === 'all' || j.category === category),
    [category],
  );

  // Typewriter live loop when active
  const dialogueFull = 'Chiến binh! Hãy đón lấy [SỨC MẠNH HUYỀN THOẠI] để đánh bại Boss Hư Không!';
  useEffect(() => {
    if (selected.id !== 'typewriter-fx') return;
    setTypedLen(0);
    const cps = Math.max(8, Number(params.cps ?? 32));
    const timer = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev >= dialogueFull.length) {
          window.clearInterval(timer);
          return prev;
        }
        if (params.blipAudio && prev % 2 === 0) {
          sfxRef.current?.play('ui-hover', { pitchJitter: 120, volume: 0.35 });
        }
        return prev + 1;
      });
    }, Math.round(1000 / cps));
    return () => window.clearInterval(timer);
  }, [selected.id, params.cps, params.blipAudio, typeRunId]);

  // Anime Speed Lines live Canvas loop when active
  useEffect(() => {
    if (selected.id !== 'anime-speed-lines') return;
    const canvas = speedCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.hypot(cx, cy);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = String(params.color ?? '#e0f2fe');
      const count = Number(params.lineCount ?? 46);
      const inner = Number(params.innerRadius ?? 0.52);
      const opacity = Number(params.opacity ?? 0.75);

      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.05;
        const rIn = maxR * (inner + Math.random() * 0.14);
        const spread = 0.008 + Math.random() * 0.016;
        ctx.globalAlpha = opacity * (0.35 + Math.random() * 0.65);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a - spread) * maxR, Math.sin(a - spread) * maxR);
        ctx.lineTo(Math.cos(a + spread) * maxR, Math.sin(a + spread) * maxR);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [selected.id, params.color, params.lineCount, params.innerRadius, params.opacity]);

  const handleParamChange = (key: string, value: number | string | boolean) => {
    setParamsMap((prev) => ({
      ...prev,
      [selected.id]: { ...params, [key]: value },
    }));
  };

  const handleApplyVariant = (variantParams: VFXParamValues) => {
    setParamsMap((prev) => ({
      ...prev,
      [selected.id]: { ...buildDefaults(selected), ...variantParams },
    }));
  };

  const handleReset = () => {
    setParamsMap((prev) => ({
      ...prev,
      [selected.id]: buildDefaults(selected),
    }));
  };

  const addCoins = (delta: number) => {
    const next = score + delta;
    setScore(next);
    sfxRef.current?.play('coin-pickup', { comboStep: delta > 500 ? 4 : 1 });
    if (counterElRef.current) {
      const punch = Number(params.punchScale ?? 1.18);
      counterElRef.current.animate(
        [
          { transform: 'scale(1)' },
          { transform: `scale(${punch})`, offset: 0.25 },
          { transform: 'scale(1)' },
        ],
        { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    }
    animateRollingNumber(displayScore, next, Number(params.duration ?? 650), setDisplayScore);
  };

  const runChestOpen = () => {
    const el = chestRef.current;
    if (!el) return;
    setChestOpened(false);
    sfxRef.current?.play('ui-popup');
    const chargeMs = Number(params.chargeMs ?? 520);
    const amp = Number(params.shakeAmp ?? 12);
    const pop = Number(params.popScale ?? 1.32);

    const shake = el.animate(
      [
        { transform: 'scale(1, 1) rotate(0deg)' },
        { transform: `scale(1.08, 0.88) rotate(-${amp}deg)`, offset: 0.25 },
        { transform: `scale(1.13, 0.83) rotate(${amp}deg)`, offset: 0.5 },
        { transform: `scale(1.18, 0.78) rotate(-${amp * 1.2}deg)`, offset: 0.75 },
        { transform: 'scale(1.22, 0.74) rotate(0deg)' },
      ],
      { duration: chargeMs, easing: 'ease-in' },
    );

    shake.onfinish = () => {
      setChestOpened(true);
      sfxRef.current?.play('gacha-ssr');
      el.animate(
        [
          { transform: 'scale(1.22, 0.74)' },
          { transform: `scale(${pop}, ${pop})`, offset: 0.35 },
          { transform: 'scale(0.95, 0.95)', offset: 0.72 },
          { transform: 'scale(1, 1)' },
        ],
        { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    };
  };

  const runTransition = () => {
    const box = transitionBoxRef.current;
    if (!box) return;
    const style = String(params.style ?? 'iris');
    const dur = Number(params.duration ?? 650);
    const col = String(params.color ?? '#09090d');
    const edge = String(params.edgeColor ?? '#6366f1');

    sfxRef.current?.play('sword-whoosh');
    const curtain = document.createElement('div');
    Object.assign(curtain.style, {
      position: 'absolute',
      inset: '0',
      zIndex: '30',
      background: col,
      boxShadow: `inset 0 0 0 3px ${edge}`,
      pointerEvents: 'none',
    });
    box.appendChild(curtain);

    const frames: Keyframe[] =
      style === 'iris'
        ? [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(85% at 50% 50%)' }]
        : style === 'diagonal'
          ? [
              { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)' },
              { clipPath: 'polygon(0 0, 125% 0, 100% 100%, 0 100%)' },
            ]
          : style === 'diamond'
            ? [
                { clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)' },
                { clipPath: 'polygon(50% -60%, 160% 50%, 50% 160%, -60% 50%)' },
              ]
            : [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }];

    const closeAnim = curtain.animate(frames, {
      duration: dur,
      easing: 'cubic-bezier(0.7, 0, 0.2, 1)',
      fill: 'forwards',
    });
    closeAnim.onfinish = () => {
      setSceneIdx((i) => (i + 1) % 2);
      const openAnim = curtain.animate([...frames].reverse(), {
        duration: dur,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      });
      openAnim.onfinish = () => curtain.remove();
    };
  };

  const runGlitch = () => {
    const el = glitchElRef.current;
    if (!el) return;
    sfxRef.current?.play('lightning-zap', { volume: 0.6 });
    const px = Number(params.offsetPx ?? 8);
    el.animate(
      [
        { transform: 'translate(0,0)', filter: 'none' },
        {
          transform: `translate(${-px}px, 2px) skewX(4deg)`,
          filter: `drop-shadow(${px}px 0 0 rgba(255,0,90,0.9)) drop-shadow(${-px}px 0 0 rgba(0,240,255,0.9))`,
          offset: 0.2,
        },
        {
          transform: `translate(${px}px, -2px) skewX(-5deg)`,
          filter: `drop-shadow(${-px}px 0 0 rgba(255,0,90,0.9)) drop-shadow(${px}px 0 0 rgba(0,240,255,0.9))`,
          offset: 0.55,
        },
        { transform: 'translate(0,0)', filter: 'none' },
      ],
      { duration: Number(params.duration ?? 320), easing: 'steps(4, end)' },
    );
  };

  const code = useMemo(
    () => generateJuiceSnippet(selected, exportFmt, params),
    [selected, exportFmt, params],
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

  const handleDownloadCode = () => {
    const ext = exportFmt === 'json' ? 'json' : exportFmt === 'react' ? 'tsx' : 'js';
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selected.id}.juice.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex min-h-0 overflow-hidden">
      {/* Left Sidebar */}
      <aside className="w-72 shrink-0 border-r border-studio-border bg-studio-panel flex flex-col h-full overflow-hidden">
        <div className="p-3 border-b border-studio-border grid grid-cols-2 gap-1">
          {JUICE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-2 py-1.5 rounded-md text-[11px] font-medium text-left truncate transition border ${
                category === cat.id
                  ? 'bg-amber-500/15 text-amber-200 border-amber-500/40'
                  : 'bg-studio-card/60 text-zinc-400 border-transparent hover:bg-studio-card hover:text-zinc-200'
              }`}
            >
              {cat.labelVi}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filtered.map((item) => {
            const active = item.id === selected.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-2.5 rounded-lg border transition relative ${
                  active
                    ? 'bg-amber-500/15 border-amber-500/45'
                    : 'bg-transparent border-transparent hover:bg-studio-card/80 hover:border-studio-border'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-amber-400" />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-zinc-100 truncate">{item.nameVi}</div>
                    <div className="text-[11px] text-zinc-400 truncate mt-0.5">{item.name}</div>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25 shrink-0 uppercase">
                    {item.category}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Center Interactive Game Feel Sandbox */}
      <main className="flex-1 flex flex-col p-6 stage-bg-dark-grid overflow-y-auto relative">
        {/* Top info */}
        <div className="max-w-2xl w-full mx-auto bg-[#0e1018]/90 border border-studio-border rounded-2xl p-4 backdrop-blur z-10">
          <div className="flex items-center gap-2 flex-wrap">
            <Zap className="w-4 h-4 text-amber-400" />
            <h1 className="text-base font-bold text-white">{selected.nameVi}</h1>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
              ~{selected.estimatedKB} KB • Zero-Dep
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{selected.description}</p>
        </div>

        {/* Live Interactive Playground per Preset */}
        <div className="flex-1 flex items-center justify-center py-6">
          {/* 2D Puzzle Motions (8 interactive puzzle sandboxes) */}
          {selected.category === 'puzzle' && (
            <PuzzleSandboxes presetId={selected.id} params={params} sfx={sfxRef.current} />
          )}

          {/* 1. Squash & Stretch */}
          {selected.id === 'squash-stretch' && (
            <div className="text-center space-y-5">
              <button
                ref={squashElRef}
                type="button"
                onClick={() => {
                  triggerSquashStretch(squashElRef.current, {
                    squashX: Number(params.squashX),
                    squashY: Number(params.squashY),
                    duration: Number(params.duration),
                  });
                  sfxRef.current?.play('tile-pop', { pitchJitter: 60 });
                }}
                style={{
                  background: `linear-gradient(135deg, ${params.color}, #1e1b4b)`,
                  boxShadow: `0 18px 45px -10px ${params.color}88`,
                }}
                className="w-36 h-36 rounded-3xl border-2 border-white/25 text-white font-black text-lg flex flex-col items-center justify-center gap-1 cursor-pointer select-none"
              >
                <Sparkles className="w-8 h-8" />
                <span>TAP ME!</span>
              </button>
              <p className="text-xs text-zinc-400">
                Nhấn liên tục vào khối trên để cảm nhận độ nảy đàn hồi + tiếng Pop tổng hợp.
              </p>
            </div>
          )}

          {/* 2. Idle Breathing */}
          {selected.id === 'idle-breathing' && (
            <div className="grid grid-cols-2 gap-10 items-center">
              <div className="text-center space-y-3 opacity-60">
                <div className="w-32 h-32 mx-auto rounded-3xl bg-zinc-800 border border-zinc-700 flex flex-col items-center justify-center text-zinc-400">
                  <Shield className="w-9 h-9 mb-1" />
                  <span className="text-xs font-bold">Tĩnh (Chết cứng)</span>
                </div>
                <div className="text-[11px] text-zinc-500">Không có Idle Motion</div>
              </div>

              <div className="text-center space-y-3">
                <style>{`
                  @keyframes vfx-live-breath {
                    0%, 100% { transform: translateY(0px) scale(1, 1) rotate(-${params.tiltDeg}deg); }
                    50% { transform: translateY(-${params.floatY}px) scale(${(1 + Number(params.breathScale)).toFixed(3)}, ${(1 - Number(params.breathScale) * 0.45).toFixed(3)}) rotate(${params.tiltDeg}deg); }
                  }
                `}</style>
                <div
                  style={{
                    animation: `vfx-live-breath ${params.period}s ease-in-out infinite`,
                    boxShadow: `0 20px 50px -12px ${params.color}77`,
                    borderColor: String(params.color),
                  }}
                  className="w-32 h-32 mx-auto rounded-3xl bg-gradient-to-br from-studio-card to-[#0b0c12] border-2 flex flex-col items-center justify-center text-white"
                >
                  <Shield className="w-9 h-9 mb-1" style={{ color: String(params.color) }} />
                  <span className="text-xs font-bold">Đang "Thở"</span>
                </div>
                <div className="text-[11px] text-emerald-400 font-medium">Có sức sống hơn hẳn!</div>
              </div>
            </div>
          )}

          {/* 3. Hit-Stop + Flash + Knockback */}
          {selected.id === 'hit-stop-flash' && (
            <div className="text-center space-y-6">
              <div
                ref={hitDummyRef}
                onClick={() => {
                  setHitCount((c) => c + 1);
                  sfxRef.current?.play('hit-punch', { pitchJitter: 45 });
                  triggerHitFeedback(hitDummyRef.current, {
                    hitStopMs: Number(params.hitStopMs),
                    flashMs: Number(params.flashMs),
                    knockback: Number(params.knockback),
                    dirX: hitCount % 2 === 0 ? 1 : -1,
                  });
                }}
                className="w-40 h-40 mx-auto rounded-3xl bg-gradient-to-br from-rose-600 to-purple-900 border-2 border-rose-400/50 shadow-2xl flex flex-col items-center justify-center cursor-pointer select-none"
              >
                <Swords className="w-10 h-10 text-white mb-1" />
                <span className="text-sm font-black text-white">BOSS DUMMY</span>
                <span className="text-[11px] font-mono text-rose-200 mt-0.5">Hits: {hitCount}</span>
              </div>
              <button
                type="button"
                onClick={() => hitDummyRef.current?.click()}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/25 active:scale-95 transition"
              >
                Đánh Chí Mạng (Hit-Stop + Flash + Knockback)
              </button>
            </div>
          )}

          {/* 4. 3D Tilt Holographic Card */}
          {selected.id === 'card-3d-holo' && (
            <div className="text-center space-y-4">
              <div
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  const px = (e.clientX - r.left) / r.width;
                  const py = (e.clientY - r.top) / r.height;
                  const maxT = Number(params.maxTilt ?? 18);
                  setCardTilt({
                    rx: (0.5 - py) * maxT * 2,
                    ry: (px - 0.5) * maxT * 2,
                    gx: px * 100,
                    gy: py * 100,
                    active: true,
                  });
                }}
                onMouseLeave={() => setCardTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })}
                style={{
                  transform: `perspective(850px) rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
                  transition: cardTilt.active ? 'transform 70ms linear' : 'transform 400ms ease-out',
                  borderColor: String(params.color),
                  boxShadow: cardTilt.active
                    ? `0 25px 60px -15px ${params.color}70`
                    : `0 12px 30px -12px rgba(0,0,0,0.7)`,
                }}
                className="w-60 h-80 rounded-2xl bg-gradient-to-br from-[#1b1e30] via-[#111320] to-[#0a0b12] border-2 relative overflow-hidden p-5 flex flex-col justify-between cursor-pointer select-none"
              >
                <div className="flex items-center justify-between z-10">
                  <span
                    className="text-[10px] font-black px-2 py-0.5 rounded-full text-black"
                    style={{ backgroundColor: String(params.color) }}
                  >
                    SSR LEGENDARY
                  </span>
                  <span className="text-xs font-mono text-zinc-400">ATK 9,400</span>
                </div>

                <div className="my-auto z-10 flex flex-col items-center">
                  <div
                    className="w-24 h-24 rounded-full flex items-center justify-center mb-3 border-2"
                    style={{
                      borderColor: String(params.color2),
                      background: `radial-gradient(circle, ${params.color}44, transparent 70%)`,
                    }}
                  >
                    <Sparkles className="w-11 h-11 text-white" />
                  </div>
                  <div className="text-base font-black text-white tracking-wide">AETHER KNIGHT</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">Di chuột lên thẻ để thấy 3D Holo</div>
                </div>

                <div className="text-[10px] font-mono text-zinc-500 flex justify-between z-10">
                  <span>#001 / VAULT</span>
                  <span style={{ color: String(params.color2) }}>★ ★ ★ ★ ★</span>
                </div>

                {/* Holographic rainbow glare */}
                <div
                  style={{
                    opacity: cardTilt.active ? Number(params.glareOpacity) : 0,
                    background: `radial-gradient(circle at ${cardTilt.gx}% ${cardTilt.gy}%, rgba(255,255,255,0.9), ${params.color2} 30%, ${params.color}55 55%, transparent 78%)`,
                    mixBlendMode: 'color-dodge',
                  }}
                  className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                />
              </div>
            </div>
          )}

          {/* 5. Chest Anticipation Shake & Reveal */}
          {selected.id === 'anticipation-pop' && (
            <div className="text-center space-y-5">
              <div
                ref={chestRef}
                onClick={runChestOpen}
                style={{
                  boxShadow: chestOpened ? `0 0 65px ${params.color}88` : 'none',
                  borderColor: chestOpened ? String(params.color) : '#3f445c',
                }}
                className="w-40 h-40 mx-auto rounded-3xl bg-gradient-to-br from-amber-500/20 to-studio-card border-2 flex flex-col items-center justify-center cursor-pointer transition-shadow"
              >
                <Sparkles
                  className="w-12 h-12 mb-1"
                  style={{ color: chestOpened ? String(params.color) : '#d4d4d8' }}
                />
                <span className="text-xs font-black text-white">
                  {chestOpened ? 'SSR UNLOCKED!' : 'RƯƠNG BÁU'}
                </span>
              </div>
              <button
                type="button"
                onClick={runChestOpen}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold shadow-lg shadow-amber-500/25 active:scale-95 transition"
              >
                Lắc Lấy Đà & Bật Mở Rương!
              </button>
            </div>
          )}

          {/* 6. AAA Delayed Damage HP Bar */}
          {selected.id === 'delayed-hp-bar' && (
            <div className="w-full max-w-md space-y-5 bg-[#0e1018] border border-studio-border p-6 rounded-2xl shadow-xl">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-white">
                  <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                  <span>DRAGON BOSS HP</span>
                </span>
                <span className="font-mono text-zinc-300">{hp} / 100%</span>
              </div>

              <div className="relative h-6 rounded-full bg-zinc-900 border border-white/15 overflow-hidden shadow-inner">
                {/* Delayed trailing damage bar */}
                <div
                  style={{
                    width: `${hp}%`,
                    backgroundColor: String(params.trailColor),
                    transition: `width ${params.trailMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${params.delayMs}ms`,
                  }}
                  className="absolute inset-y-0 left-0 rounded-full"
                />
                {/* Instant primary bar */}
                <div
                  style={{
                    width: `${hp}%`,
                    backgroundColor: String(params.hpColor),
                    transition: 'width 85ms ease-out',
                  }}
                  className="absolute inset-y-0 left-0 rounded-full"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sfxRef.current?.play('hit-punch');
                    setHp((v) => Math.max(0, v - 18));
                  }}
                  className="py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                >
                  Đánh -18%
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfxRef.current?.play('explosion-boom');
                    setHp((v) => Math.max(0, v - 36));
                  }}
                  className="py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
                >
                  Crit -36%
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfxRef.current?.play('heal-chime');
                    setHp(100);
                  }}
                  className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  Hồi 100%
                </button>
              </div>
            </div>
          )}

          {/* 7. Rolling Counter */}
          {selected.id === 'rolling-counter' && (
            <div className="w-full max-w-md space-y-5 bg-[#0e1018] border border-studio-border p-6 rounded-2xl text-center">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                HUD Coin / Score Counter
              </div>
              <div
                ref={counterElRef}
                style={{ color: String(params.color) }}
                className="inline-flex items-center gap-2.5 text-4xl font-black font-mono px-6 py-3 rounded-2xl bg-[#090a10] border border-studio-border"
              >
                <Coins className="w-8 h-8" />
                <span>{displayScore.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                {[150, 1250, 9999].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => addCoins(amt)}
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold active:scale-95 transition"
                  >
                    +{amt.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 8. Typewriter Dialogue FX */}
          {selected.id === 'typewriter-fx' && (
            <div className="w-full max-w-lg space-y-4">
              <style>{`
                @keyframes vfx-char-wave {
                  0%, 100% { transform: translateY(0px); }
                  50% { transform: translateY(-${params.waveAmp}px); }
                }
              `}</style>
              <div className="rounded-2xl bg-[#0e1018] border-2 border-indigo-500/40 p-5 shadow-2xl space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                  NPC HƯỚNG DẪN
                </div>
                <p className="text-base leading-relaxed font-medium text-zinc-100 min-h-[56px]">
                  {(() => {
                    const visible = dialogueFull.slice(0, typedLen);
                    const startKw = dialogueFull.indexOf('[');
                    const endKw = dialogueFull.indexOf(']');
                    return visible.split('').map((ch, idx) => {
                      if (ch === '[' || ch === ']') return null;
                      const isKw = idx > startKw && idx < endKw;
                      return (
                        <span
                          key={idx}
                          style={
                            isKw
                              ? {
                                  display: 'inline-block',
                                  color: String(params.accentColor),
                                  fontWeight: 800,
                                  animation: 'vfx-char-wave 0.7s ease-in-out infinite',
                                  animationDelay: `${idx * 45}ms`,
                                }
                              : undefined
                          }
                        >
                          {ch === ' ' ? '\u00A0' : ch}
                        </span>
                      );
                    });
                  })()}
                </p>
              </div>
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setTypeRunId((n) => n + 1)}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                >
                  Chạy lại hội thoại
                </button>
              </div>
            </div>
          )}

          {/* 9. Scene Transition */}
          {selected.id === 'scene-transition' && (
            <div className="w-full max-w-lg space-y-4 text-center">
              <div
                ref={transitionBoxRef}
                className={`relative h-64 rounded-2xl border border-studio-border overflow-hidden flex flex-col items-center justify-center transition-colors ${
                  sceneIdx === 0
                    ? 'bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900'
                    : 'bg-gradient-to-br from-purple-950 via-indigo-950 to-rose-950'
                }`}
              >
                <div className="text-xs font-mono uppercase tracking-widest text-white/60">
                  Màn chơi hiện tại
                </div>
                <div className="text-2xl font-black text-white mt-1">
                  {sceneIdx === 0 ? 'CẢNH 1: RỪNG PHÉP THUẬT' : 'CẢNH 2: HẦM NGỤC BOSS'}
                </div>
              </div>
              <button
                type="button"
                onClick={runTransition}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg"
              >
                Chạy Chuyển Cảnh ({String(params.style).toUpperCase()})
              </button>
            </div>
          )}

          {/* 10. Low-HP Vignette */}
          {selected.id === 'low-hp-vignette' && (
            <div className="relative w-full max-w-xl h-72 rounded-2xl border border-studio-border overflow-hidden bg-gradient-to-b from-slate-900 to-zinc-950 flex items-center justify-center">
              <style>{`
                @keyframes live-vig-pulse {
                  0%, 100% { opacity: ${(Number(params.intensity) * 0.42).toFixed(2)}; }
                  45% { opacity: ${params.intensity}; }
                }
              `}</style>
              <div className="text-center z-0">
                <div className="text-xs font-mono text-zinc-400">GAME VIEWPORT MOCKUP</div>
                <div className="text-xl font-black text-white mt-1">HP: 12% — CẢNH BÁO!</div>
              </div>
              <div
                style={{
                  background: `radial-gradient(circle at 50% 50%, transparent 42%, ${params.color} 100%)`,
                  animation: `live-vig-pulse ${(60 / Math.max(20, Number(params.bpm))).toFixed(2)}s ease-in-out infinite`,
                }}
                className="absolute inset-0 pointer-events-none"
              />
            </div>
          )}

          {/* 11. Anime Speed Lines */}
          {selected.id === 'anime-speed-lines' && (
            <div className="relative w-full max-w-xl h-72 rounded-2xl border border-studio-border overflow-hidden bg-[#080a12] flex items-center justify-center">
              <canvas
                ref={speedCanvasRef}
                width={580}
                height={288}
                className="absolute inset-0 w-full h-full pointer-events-none"
              />
              <div className="relative z-10 text-center">
                <div className="text-2xl font-black italic tracking-wider text-white drop-shadow-lg">
                  HYPER DASH!!
                </div>
                <div className="text-xs text-cyan-300 mt-1">Chỉnh mật độ tia & khoảng trống tâm</div>
              </div>
            </div>
          )}

          {/* 12. Chromatic Glitch */}
          {selected.id === 'chromatic-glitch' && (
            <div className="text-center space-y-5">
              <div
                ref={glitchElRef}
                onClick={runGlitch}
                className="relative w-72 h-44 mx-auto rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-black border border-cyan-400/40 flex flex-col items-center justify-center cursor-pointer overflow-hidden shadow-2xl"
              >
                <div className="text-2xl font-black font-mono text-white tracking-widest">
                  SYSTEM HIT
                </div>
                <div className="text-xs font-mono text-cyan-300 mt-1">RGB SPLIT • CYBER FX</div>
                {Boolean(params.scanlines) && (
                  <div
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 1px, transparent 1px, transparent 3px)',
                    }}
                    className="absolute inset-0 pointer-events-none"
                  />
                )}
              </div>
              <button
                type="button"
                onClick={runGlitch}
                className="px-5 py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold shadow-lg"
              >
                Kích hoạt Chromatic Glitch!
              </button>
            </div>
          )}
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
                ? 'bg-amber-600 text-white'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-studio-card/70'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Tùy chỉnh</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('code')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition ${
              tab === 'code'
                ? 'bg-amber-600 text-white'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-studio-card/70'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Lấy Code</span>
          </button>
        </div>

        {tab === 'params' ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
              {selected.variants && selected.variants.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-zinc-400 mb-2">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Biến thể nhanh</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.variants.map((v) => (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => handleApplyVariant(v.params)}
                        className="px-2.5 py-1 rounded-md bg-studio-card hover:bg-amber-500/20 border border-studio-border hover:border-amber-500/45 text-[11px] font-medium text-zinc-200 transition"
                      >
                        {v.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3.5">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400">
                  Thông số Realtime
                </div>

                {selected.params.map((schema) => {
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
                            onChange={(e) => handleParamChange(schema.key, e.target.value)}
                            className="w-7 h-7 rounded cursor-pointer bg-transparent border border-studio-border p-0.5"
                          />
                        </div>
                      </div>
                    );
                  }
                  if (schema.type === 'boolean') {
                    const checked = Boolean(val);
                    return (
                      <button
                        key={schema.key}
                        type="button"
                        onClick={() => handleParamChange(schema.key, !checked)}
                        className="w-full flex items-center justify-between bg-[#0c0d14] border border-studio-border/80 rounded-lg px-2.5 py-2 text-xs"
                      >
                        <span className="text-zinc-300 font-medium">{schema.label}</span>
                        <span
                          className={`w-9 h-5 rounded-full p-0.5 transition flex items-center ${
                            checked ? 'bg-amber-600 justify-end' : 'bg-zinc-700 justify-start'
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
                          onChange={(e) => handleParamChange(schema.key, e.target.value)}
                          className="w-full bg-[#0c0d14] border border-studio-border rounded-lg px-2.5 py-1.5 text-xs text-zinc-100"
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
                  const num = Number(val);
                  return (
                    <div key={schema.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300 font-medium">{schema.label}</span>
                        <span className="font-mono text-[11px] text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded">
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
                        onChange={(e) => handleParamChange(schema.key, Number(e.target.value))}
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
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-studio-border space-y-2.5">
              <div className="flex gap-1">
                {(['standalone', 'react', 'json'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setExportFmt(fmt)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition ${
                      exportFmt === fmt
                        ? 'bg-amber-500/20 text-amber-200 border-amber-500/45'
                        : 'bg-studio-card text-zinc-400 border-transparent hover:text-zinc-200'
                    }`}
                  >
                    {fmt === 'standalone' ? 'Standalone JS/CSS' : fmt === 'react' ? 'React' : 'JSON'}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    copied ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Đã copy!' : 'Copy Code'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCode}
                  className="px-3 py-2 rounded-lg bg-studio-card hover:bg-[#23273a] border border-studio-border text-zinc-200 text-xs font-medium flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{codeKB} KB</span>
                </button>
              </div>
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
