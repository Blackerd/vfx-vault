import type { VFXParamValues } from '../types.js';
import type { JuicePreset } from './juice-presets.js';

export type JuiceExportFormat = 'standalone' | 'react' | 'json';

function getMerged(preset: JuicePreset, params?: VFXParamValues): VFXParamValues {
  const out: VFXParamValues = {};
  for (const p of preset.params) out[p.key] = p.default;
  if (params) Object.assign(out, params);
  return out;
}

export function generateJuiceSnippet(
  preset: JuicePreset,
  format: JuiceExportFormat,
  params?: VFXParamValues,
): string {
  const p = getMerged(preset, params);

  if (format === 'json') {
    return JSON.stringify(
      { juiceId: preset.id, name: preset.name, category: preset.category, params: p },
      null,
      2,
    );
  }

  switch (preset.id) {
    case 'squash-stretch':
      return format === 'react'
        ? `// Drop-in React Squash & Stretch handler (0 dependency!)
import { useRef } from 'react';

export function JuicyButton({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const handlePress = () => {
    ref.current?.animate([
      { transform: 'scale(1, 1)' },
      { transform: 'scale(${p.squashX}, ${p.squashY})', offset: 0.22 },
      { transform: 'scale(${(1 / Math.sqrt(Number(p.squashX))).toFixed(2)}, ${(1 / Math.sqrt(Number(p.squashY))).toFixed(2)})', offset: 0.55 },
      { transform: 'scale(1, 1)' },
    ], { duration: ${p.duration}, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    onClick?.();
  };
  return <button ref={ref} onClick={handlePress}>{children}</button>;
}`
        : `/** Standalone Squash & Stretch (Web Animations API — 0 dependencies) */
export function squashStretch(el) {
  return el.animate([
    { transform: 'scale(1, 1)' },
    { transform: 'scale(${p.squashX}, ${p.squashY})', offset: 0.22 },
    { transform: 'scale(${(1 / Math.sqrt(Number(p.squashX))).toFixed(2)}, ${(1 / Math.sqrt(Number(p.squashY))).toFixed(2)})', offset: 0.55 },
    { transform: 'scale(1, 1)' },
  ], { duration: ${p.duration}, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
}`;

    case 'idle-breathing':
      return format === 'react'
        ? `/* Add to your CSS file: */
@keyframes game-idle-breath {
  0%, 100% { transform: translateY(0px) scale(1, 1) rotate(-${p.tiltDeg}deg); }
  50%      { transform: translateY(-${p.floatY}px) scale(${(1 + Number(p.breathScale)).toFixed(3)}, ${(1 - Number(p.breathScale) * 0.45).toFixed(3)}) rotate(${p.tiltDeg}deg); }
}

// React usage:
export function LivingCharacter({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ animation: 'game-idle-breath ${p.period}s ease-in-out infinite', willChange: 'transform' }}>
      {children}
    </div>
  );
}`
        : `/* Pure CSS Living Idle Breathing + Float (0 KB JS!) */
@keyframes game-idle-breath {
  0%, 100% { transform: translateY(0px) scale(1, 1) rotate(-${p.tiltDeg}deg); }
  50%      { transform: translateY(-${p.floatY}px) scale(${(1 + Number(p.breathScale)).toFixed(3)}, ${(1 - Number(p.breathScale) * 0.45).toFixed(3)}) rotate(${p.tiltDeg}deg); }
}
.game-idle-living {
  animation: game-idle-breath ${p.period}s ease-in-out infinite;
  will-change: transform;
}`;

    case 'hit-stop-flash':
      return format === 'react'
        ? `import { triggerHitFeedback, createHitStopController } from '@vfx-vault/core';

// 1) For DOM / Sprite UI targets:
triggerHitFeedback(targetRef.current, {
  hitStopMs: ${p.hitStopMs},
  flashMs: ${p.flashMs},
  knockback: ${p.knockback},
});

// 2) For HTML5 Canvas / WebGL game loops:
const hitStop = createHitStopController();
// On crit hit: hitStop.freeze(${p.hitStopMs});
// Inside gameLoop(rawDt): const dt = hitStop.step(rawDt);`
        : `/** Standalone Hit-Stop + White Hit-Flash + Knockback (0 dependencies) */
export function triggerHitJuice(el, dirX = 1) {
  el.animate([
    { filter: 'brightness(4) contrast(1.4)' },
    { filter: 'brightness(1)' },
  ], { duration: ${p.flashMs}, easing: 'ease-out' });

  setTimeout(() => {
    const kb = ${p.knockback} * dirX;
    el.animate([
      { transform: 'translate3d(0,0,0)' },
      { transform: \`translate3d(\${kb}px, -4px, 0) rotate(\${kb * 0.28}deg)\`, offset: 0.2 },
      { transform: \`translate3d(\${-kb * 0.22}px, 0, 0)\`, offset: 0.65 },
      { transform: 'translate3d(0,0,0)' },
    ], { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }, ${p.hitStopMs});
}`;

    case 'card-3d-holo':
      return format === 'react'
        ? `import { useState } from 'react';

export function HoloCard({ children }: { children: React.ReactNode }) {
  const [style, setStyle] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        setStyle({ rx: (0.5 - py) * ${Number(p.maxTilt) * 2}, ry: (px - 0.5) * ${Number(p.maxTilt) * 2}, gx: px * 100, gy: py * 100, active: true });
      }}
      onMouseLeave={() => setStyle({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })}
      style={{
        transform: \`perspective(800px) rotateX(\${style.rx}deg) rotateY(\${style.ry}deg)\`,
        transition: style.active ? 'transform 80ms linear' : 'transform 400ms ease-out',
        border: '1px solid ${p.color}',
        position: 'relative', overflow: 'hidden', borderRadius: 16,
      }}
    >
      {children}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'color-dodge',
        opacity: style.active ? ${p.glareOpacity} : 0, transition: 'opacity 250ms',
        background: \`radial-gradient(circle at \${style.gx}% \${style.gy}%, rgba(255,255,255,0.9), ${p.color2} 35%, transparent 72%)\`,
      }} />
    </div>
  );
}`
        : `/** Standalone 3D Tilt + Holographic Foil Glare (0 dependencies) */
export function attachHoloCard(cardEl) {
  const glare = document.createElement('div');
  Object.assign(glare.style, { position: 'absolute', inset: '0', pointerEvents: 'none', mixBlendMode: 'color-dodge', opacity: '0', transition: 'opacity 240ms' });
  cardEl.style.position = 'relative'; cardEl.style.overflow = 'hidden';
  cardEl.appendChild(glare);

  cardEl.addEventListener('pointermove', (e) => {
    const r = cardEl.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    cardEl.style.transition = 'transform 70ms linear';
    cardEl.style.transform = \`perspective(800px) rotateX(\${(0.5 - py) * ${Number(p.maxTilt) * 2}}deg) rotateY(\${(px - 0.5) * ${Number(p.maxTilt) * 2}}deg)\`;
    glare.style.opacity = '${p.glareOpacity}';
    glare.style.background = \`radial-gradient(circle at \${px * 100}% \${py * 100}%, rgba(255,255,255,0.9), ${p.color2} 35%, transparent 72%)\`;
  });
  cardEl.addEventListener('pointerleave', () => {
    cardEl.style.transition = 'transform 400ms ease-out';
    cardEl.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)';
    glare.style.opacity = '0';
  });
}`;

    case 'anticipation-pop':
      return `/** Standalone Chest Anticipation Shake -> Explosive Reveal (0 dependencies) */
export function playAnticipationPop(el, onReveal) {
  const shake = el.animate([
    { transform: 'scale(1, 1) rotate(0deg)' },
    { transform: 'scale(1.08, 0.88) rotate(-${p.shakeAmp}deg)', offset: 0.25 },
    { transform: 'scale(1.12, 0.84) rotate(${p.shakeAmp}deg)', offset: 0.5 },
    { transform: 'scale(1.18, 0.78) rotate(-${Number(p.shakeAmp) * 1.2}deg)', offset: 0.75 },
    { transform: 'scale(1.22, 0.74) rotate(0deg)' },
  ], { duration: ${p.chargeMs}, easing: 'ease-in' });

  shake.onfinish = () => {
    onReveal?.();
    el.animate([
      { transform: 'scale(1.22, 0.74)' },
      { transform: 'scale(${p.popScale}, ${p.popScale})', offset: 0.35 },
      { transform: 'scale(0.95, 0.95)', offset: 0.72 },
      { transform: 'scale(1, 1)' },
    ], { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  };
}`;

    case 'delayed-hp-bar':
      return `/** AAA 2-Layer Delayed Damage HP Bar (React / CSS) */
// Layer 1 (Instant): background '${p.hpColor}', width: \`\${hpPercent}%\`, transition: 'width 80ms ease-out'
// Layer 2 (Trail):   background '${p.trailColor}', width: \`\${trailPercent}%\`, transition: 'width ${p.trailMs}ms ease-out ${p.delayMs}ms'
export function DelayedHPBar({ hp, maxHp }: { hp: number; maxHp: number }) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return (
    <div style={{ position: 'relative', height: 22, borderRadius: 999, background: '#18181b', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)' }}>
      {/* Delayed trailing damage bar */}
      <div style={{ position: 'absolute', inset: 0, width: \`\${pct}%\`, background: '${p.trailColor}', transition: 'width ${p.trailMs}ms cubic-bezier(0.22,1,0.36,1) ${p.delayMs}ms' }} />
      {/* Instant primary HP bar */}
      <div style={{ position: 'absolute', inset: 0, width: \`\${pct}%\`, background: '${p.hpColor}', transition: 'width 90ms ease-out' }} />
    </div>
  );
}`;

    case 'rolling-counter':
      return `/** Standalone Odometer Rolling Counter with Punch Scale (0 dependencies) */
export function rollCounter(el, fromVal, toVal) {
  const start = performance.now();
  el.animate([
    { transform: 'scale(1)', color: '${p.color}' },
    { transform: 'scale(${p.punchScale})', color: '${p.color}', offset: 0.25 },
    { transform: 'scale(1)' },
  ], { duration: Math.min(350, ${p.duration}) });

  function tick(now) {
    const t = Math.min(1, (now - start) / ${p.duration});
    const eased = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
    el.textContent = Math.round(fromVal + (toVal - fromVal) * eased).toLocaleString();
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}`;

    case 'typewriter-fx':
      return `/** Standalone Typewriter Dialogue with Audio Blip (0 dependencies) */
export function runTypewriter(text, onChar, onDone) {
  let idx = 0;
  const intervalMs = Math.round(1000 / ${p.cps});
  const timer = setInterval(() => {
    idx++;
    onChar(text.slice(0, idx));
    if (idx >= text.length) { clearInterval(timer); onDone?.(); }
  }, intervalMs);
  return () => clearInterval(timer);
}
/* Add CSS keyframe for waving keywords:
@keyframes text-wave { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-${p.waveAmp}px); } } */`;

    case 'scene-transition':
      return `/** Procedural Scene Transition (${p.style}) — 0 dependencies */
export function playSceneTransition(container, onMidpoint) {
  const el = document.createElement('div');
  Object.assign(el.style, {
    position: 'absolute', inset: '0', zIndex: '999', background: '${p.color}',
    border: '3px solid ${p.edgeColor}', pointerEvents: 'none',
  });
  container.appendChild(el);
  const frames = ${
    p.style === 'iris'
      ? `[{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(85% at 50% 50%)' }]`
      : p.style === 'diagonal'
        ? `[{ clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)' }, { clipPath: 'polygon(0 0, 120% 0, 100% 100%, 0 100%)' }]`
        : p.style === 'diamond'
          ? `[{ clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)' }, { clipPath: 'polygon(50% -60%, 160% 50%, 50% 160%, -60% 50%)' }]`
          : `[{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }]`
  };
  const closeAnim = el.animate(frames, { duration: ${p.duration}, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', fill: 'forwards' });
  closeAnim.onfinish = () => {
    onMidpoint?.();
    const openAnim = el.animate([...frames].reverse(), { duration: ${p.duration}, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    openAnim.onfinish = () => el.remove();
  };
}`;

    case 'low-hp-vignette':
      return `/* Pure CSS Heartbeat Low-HP / Focus Vignette Overlay (0 KB JS!) */
@keyframes vignette-pulse {
  0%, 100% { opacity: ${(Number(p.intensity) * 0.45).toFixed(2)}; }
  45%      { opacity: ${p.intensity}; }
}
.game-vignette-overlay {
  position: fixed; inset: 0; pointer-events: none; z-index: 90;
  background: radial-gradient(circle at 50% 50%, transparent 45%, ${p.color} 100%);
  animation: vignette-pulse ${(60 / Number(p.bpm)).toFixed(2)}s ease-in-out infinite;
}`;

    case 'anime-speed-lines':
      return `/** Standalone Canvas Anime Speed Lines Overlay (0 dependencies) */
export function mountSpeedLines(canvas) {
  const ctx = canvas.getContext('2d');
  let raf = 0;
  function draw() {
    const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2, maxR = Math.hypot(cx, cy);
    ctx.clearRect(0, 0, w, h);
    ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '${p.color}';
    for (let i = 0; i < ${p.lineCount}; i++) {
      const a = (i / ${p.lineCount}) * Math.PI * 2 + (Math.random() - 0.5) * 0.04;
      const rIn = maxR * (${p.innerRadius} + Math.random() * 0.14);
      const spread = 0.008 + Math.random() * 0.015;
      ctx.globalAlpha = ${p.opacity} * (0.4 + Math.random() * 0.6);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      ctx.lineTo(Math.cos(a - spread) * maxR, Math.sin(a - spread) * maxR);
      ctx.lineTo(Math.cos(a + spread) * maxR, Math.sin(a + spread) * maxR);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    raf = requestAnimationFrame(draw);
  }
  raf = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf);
}`;

    default: // chromatic-glitch
      return `/** Standalone RGB Chromatic Glitch Impulse (0 dependencies) */
export function triggerGlitch(el) {
  const px = ${p.offsetPx};
  return el.animate([
    { transform: 'translate(0,0)', filter: 'none' },
    { transform: \`translate(\${-px}px, 1px) skewX(3deg)\`, filter: 'drop-shadow(${p.offsetPx}px 0 0 rgba(255,0,90,0.85)) drop-shadow(-${p.offsetPx}px 0 0 rgba(0,240,255,0.85))', offset: 0.2 },
    { transform: \`translate(\${px}px, -1px) skewX(-4deg)\`, filter: 'drop-shadow(-${p.offsetPx}px 0 0 rgba(255,0,90,0.85)) drop-shadow(${p.offsetPx}px 0 0 rgba(0,240,255,0.85))', offset: 0.55 },
    { transform: 'translate(0,0)', filter: 'none' },
  ], { duration: ${p.duration}, easing: 'steps(4, end)' });
}`;
  }
}
