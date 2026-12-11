/**
 * Ultra-light (~1.8 KB) Zero-Dependency Game Feel Runtime Primitives.
 * Import straight into any Web / React / Canvas / Mini-App game!
 */

/** Springy Squash & Stretch using Web Animations API (0 layout thrash, GPU composite) */
export function triggerSquashStretch(
  el: HTMLElement | null,
  options: { squashX?: number; squashY?: number; duration?: number } = {},
): Animation | null {
  if (!el || typeof el.animate !== 'function') return null;
  const sx = options.squashX ?? 1.28;
  const sy = options.squashY ?? 0.74;
  const dur = options.duration ?? 420;
  const stretchX = 1 / Math.sqrt(sx);
  const stretchY = 1 / Math.sqrt(sy);

  return el.animate(
    [
      { transform: 'scale(1, 1)' },
      { transform: `scale(${sx}, ${sy})`, offset: 0.22 },
      { transform: `scale(${stretchX.toFixed(3)}, ${stretchY.toFixed(3)})`, offset: 0.52 },
      { transform: `scale(${(1 + (sx - 1) * 0.25).toFixed(3)}, ${(1 - (1 - sy) * 0.25).toFixed(3)})`, offset: 0.76 },
      { transform: 'scale(1, 1)' },
    ],
    { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
}

/** Hit-Stop + White Hit-Flash + Knockback impulse on any DOM/UI/Sprite element */
export function triggerHitFeedback(
  el: HTMLElement | null,
  options: { hitStopMs?: number; flashMs?: number; knockback?: number; dirX?: number } = {},
): void {
  if (!el || typeof el.animate !== 'function') return;
  const hitStop = options.hitStopMs ?? 55;
  const flashMs = options.flashMs ?? 95;
  const kb = (options.knockback ?? 28) * (options.dirX ?? 1);

  // Brief bright hit flash
  el.animate(
    [
      { filter: 'brightness(4) contrast(1.4)' },
      { filter: 'brightness(2.2)', offset: 0.5 },
      { filter: 'brightness(1)' },
    ],
    { duration: flashMs, easing: 'ease-out' },
  );

  // Micro freeze then springy knockback recoil
  window.setTimeout(() => {
    el.animate(
      [
        { transform: 'translate3d(0,0,0) rotate(0deg)' },
        { transform: `translate3d(${kb}px, -4px, 0) rotate(${kb * 0.28}deg)`, offset: 0.2 },
        { transform: `translate3d(${-kb * 0.22}px, 0, 0) rotate(${-kb * 0.08}deg)`, offset: 0.65 },
        { transform: 'translate3d(0,0,0) rotate(0deg)' },
      ],
      { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  }, hitStop);
}

/** Odometer Rolling Number animator (easeOutExpo) for coins, scores, XP */
export function animateRollingNumber(
  from: number,
  to: number,
  durationMs: number,
  onUpdate: (value: number) => void,
  onDone?: () => void,
): () => void {
  const start = performance.now();
  let raf = 0;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / Math.max(16, durationMs));
    const eased = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
    onUpdate(Math.round(from + (to - from) * eased));
    if (t < 1) {
      raf = requestAnimationFrame(tick);
    } else if (onDone) {
      onDone();
    }
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

/** Frame-independent Hit-Stop helper for Canvas / WebGL game loops */
export function createHitStopController() {
  let remainingSec = 0;
  return {
    freeze(ms: number) {
      remainingSec = Math.max(remainingSec, ms / 1000);
    },
    /** Returns effective dt (0 while frozen, original dt otherwise) */
    step(dt: number): number {
      if (remainingSec > 0) {
        remainingSec = Math.max(0, remainingSec - dt);
        return 0;
      }
      return dt;
    },
    get isFrozen(): boolean {
      return remainingSec > 0;
    },
  };
}
