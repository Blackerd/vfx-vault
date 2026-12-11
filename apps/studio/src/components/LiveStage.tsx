import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Coins,
  Eraser,
  Gauge,
  Grid3X3,
  Moon,
  Play,
  Repeat,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ALL_CANVAS_EFFECTS,
  ALL_SFX_PRESETS,
  coinBurst,
  confettiCelebration,
  createSFX,
  createShaderVFX,
  createVFX,
  fireExplosion,
  hitImpact,
  lightningBolt,
  swordSlash,
  VFX_DEFAULT_SFX,
} from '@vfx-vault/core';
import type {
  CanvasEffectDef,
  VFXEffectDef,
  VFXInstanceState,
  VFXParamValues,
  VFXQuality,
  VFXStats,
  WebGLVFXEngine,
} from '@vfx-vault/core';

export type StageBackground = 'dark-grid' | 'pitch' | 'alpha' | 'light' | 'arena';

interface LiveStageProps {
  effect: VFXEffectDef;
  params: VFXParamValues;
  triggerNonce: number;
}

const COMBO_PAD: Array<{ key: string; label: string; def: CanvasEffectDef; color: string }> = [
  { key: '1', label: 'Slash', def: swordSlash, color: 'text-cyan-300' },
  { key: '2', label: 'Impact', def: hitImpact, color: 'text-yellow-300' },
  { key: '3', label: 'Explosion', def: fireExplosion, color: 'text-orange-300' },
  { key: '4', label: 'Lightning', def: lightningBolt, color: 'text-sky-300' },
  { key: '5', label: 'Coins', def: coinBurst, color: 'text-amber-300' },
  { key: '6', label: 'Confetti', def: confettiCelebration, color: 'text-pink-300' },
];

const BG_OPTIONS: Array<{ id: StageBackground; label: string; icon: typeof Moon }> = [
  { id: 'dark-grid', label: 'Dark Grid', icon: Grid3X3 },
  { id: 'pitch', label: 'Pitch Black', icon: Moon },
  { id: 'alpha', label: 'Alpha', icon: Shield },
  { id: 'light', label: 'Light UI', icon: Sun },
  { id: 'arena', label: 'Game Arena', icon: Swords },
];

const SPEEDS = [0.25, 0.5, 1, 1.5];

export function LiveStage({ effect, params, triggerNonce }: LiveStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvas2dRef = useRef<HTMLCanvasElement | null>(null);
  const canvasGlRef = useRef<HTMLCanvasElement | null>(null);

  const engine2dRef = useRef<ReturnType<typeof createVFX> | null>(null);
  const engineGlRef = useRef<WebGLVFXEngine | null>(null);
  const sfxRef = useRef<ReturnType<typeof createSFX> | null>(null);
  const comboStepRef = useRef(0);

  const [bg, setBg] = useState<StageBackground>('dark-grid');
  const [autoLoop, setAutoLoop] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [timeScale, setTimeScale] = useState(1);
  const [quality, setQuality] = useState<VFXQuality>('high');
  const [stats, setStats] = useState<VFXStats>({
    fps: 60,
    activeEffects: 0,
    activeParticles: 0,
    poolCapacity: 3000,
  });
  const [hasInteracted, setHasInteracted] = useState(false);

  // Refs for latest values inside animation / loop timers
  const effectRef = useRef(effect);
  const paramsRef = useRef(params);
  const timeScaleRef = useRef(timeScale);
  const autoLoopRef = useRef(autoLoop);
  const soundOnRef = useRef(soundOn);
  effectRef.current = effect;
  paramsRef.current = params;
  timeScaleRef.current = timeScale;
  autoLoopRef.current = autoLoop;
  soundOnRef.current = soundOn;

  useEffect(() => {
    const sfx = createSFX();
    sfx.registerAll(ALL_SFX_PRESETS);
    sfxRef.current = sfx;
    return () => {
      sfx.destroy();
      sfxRef.current = null;
    };
  }, []);

  const playPairedSfx = useCallback((effectId: string, curParams?: VFXParamValues) => {
    if (!soundOnRef.current || !sfxRef.current) return;
    let sfxId = VFX_DEFAULT_SFX[effectId];
    if (effectId === 'answer-feedback' && curParams?.mode === 'wrong') {
      sfxId = 'answer-wrong';
    }
    if (!sfxId) return;
    const step = effectId === 'coin-burst' || effectId === 'tile-match' ? (comboStepRef.current++ % 7) : 0;
    sfxRef.current.play(sfxId, { comboStep: step, pitchJitter: 25 });
  }, []);

  // WebGL playback state
  const glStateRef = useRef<{
    age: number;
    x: number;
    y: number;
    active: boolean;
  }>({ age: 0, x: 0.5, y: 0.5, active: true });

  // Mount Canvas 2D Engine once
  useEffect(() => {
    const c2d = canvas2dRef.current;
    const stage = stageRef.current;
    if (!c2d || !stage) return;

    const engine = createVFX({
      canvas: c2d,
      poolSize: 3000,
      maxDpr: 2,
      quality: 'high',
      autoLoop: true,
    });
    engine.registerAll(ALL_CANVAS_EFFECTS);
    engine2dRef.current = engine;

    const ro = new ResizeObserver(() => {
      engine.syncCanvasSize();
      const cgl = canvasGlRef.current;
      if (cgl) {
        const rect = stage.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cgl.width = Math.max(1, Math.round(rect.width * dpr));
        cgl.height = Math.max(1, Math.round(rect.height * dpr));
      }
    });
    ro.observe(stage);

    const statsTimer = window.setInterval(() => {
      setStats(engine.getStats());
    }, 250);

    return () => {
      window.clearInterval(statsTimer);
      ro.disconnect();
      engine.destroy();
      engine2dRef.current = null;
    };
  }, []);

  // Mount WebGL Engine once
  useEffect(() => {
    const cgl = canvasGlRef.current;
    const stage = stageRef.current;
    if (!cgl || !stage) return;

    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cgl.width = Math.max(1, Math.round(rect.width * dpr));
    cgl.height = Math.max(1, Math.round(rect.height * dpr));

    const glEngine = createShaderVFX(cgl);
    engineGlRef.current = glEngine;

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000) * timeScaleRef.current;
      last = now;

      const cur = effectRef.current;
      if (cur.renderer === 'webgl' && glEngine.supported) {
        const speed = Number(paramsRef.current.speed ?? 1);
        const dur = cur.defaultDuration / Math.max(0.15, speed);
        const st = glStateRef.current;

        if (st.active) {
          st.age += dt;
          if (!cur.continuous && st.age >= dur) {
            if (autoLoopRef.current) {
              st.age = 0;
            } else {
              st.active = false;
              glEngine.clear();
            }
          }
        }

        if (st.active) {
          const progress = cur.continuous ? (st.age % dur) / dur : Math.min(1, st.age / dur);
          const inst: VFXInstanceState = {
            id: 1,
            effectId: cur.id,
            x: st.x * cgl.width,
            y: st.y * cgl.height,
            targetX: 0,
            targetY: 0,
            width: cgl.width,
            height: cgl.height,
            age: st.age,
            duration: dur,
            progress,
            seed: 1,
            done: false,
            particles: [],
            data: {},
          };
          glEngine.renderEffect(cur, inst, paramsRef.current, true);
        }
      } else {
        glEngine.clear();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      glEngine.destroy();
      engineGlRef.current = null;
    };
  }, []);

  // Sync speed & quality onto Canvas 2D engine
  useEffect(() => {
    if (engine2dRef.current) engine2dRef.current.timeScale = timeScale;
  }, [timeScale]);

  useEffect(() => {
    if (engine2dRef.current) engine2dRef.current.quality = quality;
  }, [quality]);

  const fireCurrentAt = useCallback(
    (clientX?: number, clientY?: number, withSound = false) => {
      const cur = effectRef.current;
      const stage = stageRef.current;
      const eng2d = engine2dRef.current;
      if (!stage || !eng2d) return;

      const rect = stage.getBoundingClientRect();
      const x = clientX !== undefined ? clientX - rect.left : rect.width * 0.5;
      const y = clientY !== undefined ? clientY - rect.top : rect.height * 0.5;

      if (cur.renderer === 'canvas2d') {
        if (cur.continuous) {
          eng2d.clear();
        }
        eng2d.play(cur, { x, y, params: paramsRef.current });
      } else {
        glStateRef.current = {
          age: 0,
          x: Math.max(0.05, Math.min(0.95, x / Math.max(1, rect.width))),
          y: Math.max(0.05, Math.min(0.95, y / Math.max(1, rect.height))),
          active: true,
        };
      }

      if (withSound) {
        playPairedSfx(cur.id, paramsRef.current);
      }
    },
    [playPairedSfx],
  );

  const fireCombo = useCallback(
    (def: CanvasEffectDef) => {
      const eng2d = engine2dRef.current;
      const stage = stageRef.current;
      if (!eng2d || !stage) return;
      const rect = stage.getBoundingClientRect();
      const x = rect.width * (0.35 + Math.random() * 0.3);
      const y = rect.height * (0.35 + Math.random() * 0.3);
      eng2d.play(def, { x, y });
      playPairedSfx(def.id);
    },
    [playPairedSfx],
  );

  const handleClear = useCallback(() => {
    engine2dRef.current?.clear();
    engineGlRef.current?.clear();
    glStateRef.current.active = false;
  }, []);

  // Trigger whenever effect, params, or explicit triggerNonce changes
  useEffect(() => {
    const eng2d = engine2dRef.current;
    if (!eng2d) return;

    if (effect.renderer === 'canvas2d') {
      engineGlRef.current?.clear();
      if (effect.continuous) {
        eng2d.clear();
      }
      const stage = stageRef.current;
      const w = stage?.clientWidth || 600;
      const h = stage?.clientHeight || 400;
      eng2d.play(effect, { x: w * 0.5, y: h * 0.5, params });
    } else {
      eng2d.clear();
      glStateRef.current = { age: 0, x: 0.5, y: 0.5, active: true };
    }
  }, [effect, params, triggerNonce]);

  // Auto-loop interval for burst Canvas 2D effects
  useEffect(() => {
    if (!autoLoop || effect.renderer !== 'canvas2d' || effect.continuous) return;
    const speed = Number(params.speed ?? 1);
    const intervalMs = Math.max(
      450,
      Math.round(((effect.defaultDuration / Math.max(0.15, speed)) / Math.max(0.25, timeScale) + 0.45) * 1000),
    );
    const id = window.setInterval(() => {
      fireCurrentAt();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [autoLoop, effect, params, timeScale, fireCurrentAt]);

  // Global hotkeys (Space = play, C = clear, 1-6 = combo pad)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        fireCurrentAt(undefined, undefined, true);
      } else if (e.key === 'c' || e.key === 'C') {
        handleClear();
      } else {
        const combo = COMBO_PAD.find((c) => c.key === e.key);
        if (combo) {
          fireCombo(combo.def);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fireCurrentAt, fireCombo, handleClear]);

  const bgClass =
    bg === 'dark-grid'
      ? 'stage-bg-dark-grid'
      : bg === 'pitch'
        ? 'stage-bg-pitch'
        : bg === 'alpha'
          ? 'stage-bg-alpha'
          : bg === 'light'
            ? 'stage-bg-light'
            : 'stage-bg-arena';

  const isLight = bg === 'light';

  return (
    <main className="flex-1 flex flex-col relative overflow-hidden select-none">
      {/* Interactive Stage Surface */}
      <div
        ref={stageRef}
        onPointerDown={(e) => {
          setHasInteracted(true);
          fireCurrentAt(e.clientX, e.clientY, true);
        }}
        className={`flex-1 relative cursor-crosshair overflow-hidden transition-colors duration-300 ${bgClass}`}
      >
        {/* Optional Scene Mockups behind VFX */}
        {bg === 'arena' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-[440px] h-[160px] mt-44 rounded-full border border-indigo-400/20 bg-indigo-500/5 shadow-[0_0_80px_rgba(99,102,241,0.18)]" />
          </div>
        )}
        {bg === 'light' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-72 rounded-2xl bg-white/85 border border-slate-200/90 shadow-xl p-5 text-center backdrop-blur-sm">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-500">
                Mockup Game UI Card
              </div>
              <div className="text-sm font-bold text-slate-800 mt-1">
                Click để test độ nổi VFX trên nền sáng
              </div>
              <div className="mt-3 inline-flex px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold shadow-sm">
                Tap Target
              </div>
            </div>
          </div>
        )}

        {/* Coin Magnet HUD Target Mockup */}
        {effect.id === 'coin-burst' && Boolean(params.magnetToHud) && (
          <div className="pointer-events-none absolute top-4 right-4 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-mono font-bold shadow-lg backdrop-blur">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>HUD TARGET</span>
          </div>
        )}

        {/* WebGL Canvas Layer */}
        <canvas
          ref={canvasGlRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Canvas 2D Layer */}
        <canvas
          ref={canvas2dRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Top-Left HUD: Effect Title + Perf Telemetry */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-3 left-3 z-20 flex flex-col gap-2 max-w-[60%]"
        >
          <div
            className={`px-3 py-2 rounded-xl border backdrop-blur-md shadow-lg ${
              isLight
                ? 'bg-white/85 border-slate-200 text-slate-900'
                : 'bg-[#0e1018]/85 border-studio-border text-zinc-100'
            }`}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-sm font-bold tracking-tight">{effect.nameVi}</h1>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                  effect.renderer === 'webgl'
                    ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                    : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/25'
                }`}
              >
                {effect.renderer === 'webgl' ? 'WebGL GLSL' : 'Canvas 2D'}
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                ~{effect.estimatedKB} KB
              </span>
            </div>
            <p className={`text-[11px] mt-1 leading-relaxed ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>
              {effect.description}
            </p>
          </div>

          {/* Live Performance Bar */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-3 px-2.5 py-1 rounded-lg bg-[#0b0c12]/85 border border-studio-border backdrop-blur text-[11px] font-mono text-zinc-300">
              <span className="flex items-center gap-1">
                <Activity className="w-3 h-3 text-emerald-400" />
                <strong className="text-emerald-300">{stats.fps}</strong> FPS
              </span>
              <span className="text-zinc-600">|</span>
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                <strong className="text-zinc-100">{stats.activeParticles}</strong>
                <span className="text-zinc-500">/ {stats.poolCapacity}</span>
              </span>
            </div>

            {/* Quality simulator */}
            <div className="flex items-center bg-[#0b0c12]/85 p-0.5 rounded-lg border border-studio-border backdrop-blur text-[10px] font-mono">
              <Gauge className="w-3 h-3 text-zinc-500 mx-1.5" />
              {(['low', 'medium', 'high'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuality(q)}
                  title={`Giả lập mật độ hạt mức ${q}`}
                  className={`px-1.5 py-0.5 rounded uppercase transition ${
                    quality === q
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {q === 'medium' ? 'Med' : q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Top-Right Background Switcher */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-3 right-3 z-20 flex items-center bg-[#0b0c12]/85 p-1 rounded-xl border border-studio-border backdrop-blur-md shadow-lg"
          style={{
            marginTop: effect.id === 'coin-burst' && Boolean(params.magnetToHud) ? '42px' : 0,
          }}
        >
          {BG_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = bg === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBg(opt.id)}
                title={`Nền: ${opt.label}`}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span className="hidden xl:inline">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Hint Pill */}
        {!hasInteracted && (
          <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full bg-black/55 border border-white/10 backdrop-blur text-[11px] text-zinc-300">
            Click bất kỳ đâu trên sân khấu hoặc nhấn <kbd className="px-1 py-0.5 rounded bg-white/10 font-mono text-[10px]">Space</kbd> để bắn VFX • Phím <kbd className="px-1 py-0.5 rounded bg-white/10 font-mono text-[10px]">1–6</kbd> test Combo
          </div>
        )}

        {/* Bottom Floating Playback + Combo Dock */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 flex-wrap justify-center max-w-[96%]"
        >
          {/* Main Controls */}
          <div className="flex items-center gap-1.5 bg-[#0e1018]/92 border border-studio-border rounded-xl px-2 py-1.5 backdrop-blur-md shadow-2xl">
            <button
              type="button"
              onClick={() => fireCurrentAt(undefined, undefined, true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/25 transition active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Bắn VFX</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              title="Bật/tắt âm thanh SFX tổng hợp đi kèm khi click hoặc nhấn Space"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                soundOn
                  ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
                  : 'bg-studio-card text-zinc-500 border-studio-border hover:text-zinc-300'
              }`}
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">SFX</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoLoop((v) => !v)}
              title="Tự động lặp lại hiệu ứng"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                autoLoop
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                  : 'bg-studio-card text-zinc-400 border-studio-border hover:text-zinc-200'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Loop</span>
            </button>

            <div className="h-5 w-px bg-studio-border mx-0.5" />

            {/* Slow-mo speed buttons */}
            <div className="flex items-center bg-[#090a10] p-0.5 rounded-lg border border-studio-border text-[11px] font-mono">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTimeScale(s)}
                  className={`px-2 py-1 rounded-md transition ${
                    timeScale === s
                      ? 'bg-zinc-700 text-white font-semibold'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleClear}
              title="Xóa sân khấu (Phím C)"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-studio-card transition"
            >
              <Eraser className="w-4 h-4" />
            </button>
          </div>

          {/* Combo Quick Pad */}
          <div className="hidden lg:flex items-center gap-1 bg-[#0e1018]/90 border border-studio-border rounded-xl px-2 py-1.5 backdrop-blur-md shadow-xl">
            <span className="text-[10px] font-mono text-zinc-500 uppercase px-1">Combo:</span>
            {COMBO_PAD.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => fireCombo(c.def)}
                className="flex items-center gap-1 px-2 py-1 rounded-md bg-studio-card hover:bg-[#222638] border border-studio-border/80 text-[11px] transition active:scale-95"
              >
                <span className="text-[9px] font-mono text-zinc-500">{c.key}</span>
                <span className={`font-medium ${c.color}`}>{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
