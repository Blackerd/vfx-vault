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

/** 2D Puzzle: Curved Arc Swap between two DOM/UI tiles (or invalid bounce-back!) */
export function triggerTileSwap(
  elA: HTMLElement | null,
  elB: HTMLElement | null,
  options: { dx: number; dy: number; duration?: number; arcLift?: number; liftScale?: number; invalid?: boolean },
): void {
  if (!elA || !elB || typeof elA.animate !== 'function') return;
  const dur = options.duration ?? 260;
  const lift = options.arcLift ?? 16;
  const sc = options.liftScale ?? 1.14;
  const { dx, dy } = options;

  if (options.invalid) {
    elA.animate(
      [
        { transform: 'translate(0, 0) scale(1)' },
        { transform: `translate(${dx * 0.42}px, ${dy * 0.42}px) scale(${sc})`, offset: 0.42 },
        { transform: `translate(${-dx * 0.08}px, ${-dy * 0.08}px) scale(0.96)`, offset: 0.78 },
        { transform: 'translate(0, 0) scale(1)' },
      ],
      { duration: Math.round(dur * 1.15), easing: 'cubic-bezier(0.36, 0.07, 0.19, 0.97)' },
    );
    elB.animate(
      [
        { transform: 'translate(0, 0) scale(1)' },
        { transform: `translate(${-dx * 0.42}px, ${-dy * 0.42}px) scale(0.95)`, offset: 0.42 },
        { transform: `translate(${dx * 0.08}px, ${dy * 0.08}px) scale(1.02)`, offset: 0.78 },
        { transform: 'translate(0, 0) scale(1)' },
      ],
      { duration: Math.round(dur * 1.15), easing: 'cubic-bezier(0.36, 0.07, 0.19, 0.97)' },
    );
    return;
  }

  elA.animate(
    [
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) scale(${sc})`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(1)` },
    ],
    { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
  elB.animate(
    [
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${-dx * 0.5}px, ${-dy * 0.5 + lift * 0.6}px) scale(0.92)`, offset: 0.5 },
      { transform: `translate(${-dx}px, ${-dy}px) scale(1)` },
    ],
    { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
}

/** 2D Puzzle: Gravity Fall + Impact Squash Bounce */
export function triggerGravityDrop(
  el: HTMLElement | null,
  options: { dropHeight?: number; duration?: number; delay?: number; landSquash?: number } = {},
): Animation | null {
  if (!el || typeof el.animate !== 'function') return null;
  const h = options.dropHeight ?? 165;
  const dur = options.duration ?? 520;
  const sq = options.landSquash ?? 1.2;
  const invSq = Number((1 / Math.sqrt(sq)).toFixed(3));

  return el.animate(
    [
      { transform: `translateY(${-h}px) scale(0.92, 1.12)`, opacity: 0 },
      { transform: `translateY(${-h * 0.65}px) scale(0.94, 1.08)`, opacity: 1, offset: 0.14 },
      { transform: `translateY(0px) scale(${sq}, ${invSq})`, opacity: 1, offset: 0.58 },
      { transform: `translateY(-14px) scale(${invSq}, ${sq})`, opacity: 1, offset: 0.76 },
      { transform: 'translateY(0px) scale(1.06, 0.95)', opacity: 1, offset: 0.89 },
      { transform: 'translateY(0px) scale(1, 1)', opacity: 1 },
    ],
    { duration: dur, delay: options.delay ?? 0, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' },
  );
}

/** 2D Puzzle: Invalid Move Damped Horizontal Shake */
export function triggerInvalidShake(
  el: HTMLElement | null,
  options: { amplitude?: number; duration?: number; flashColor?: string } = {},
): Animation | null {
  if (!el || typeof el.animate !== 'function') return null;
  const a = options.amplitude ?? 12;
  const dur = options.duration ?? 360;
  const col = options.flashColor ?? '#ef4444';

  return el.animate(
    [
      { transform: 'translateX(0)', boxShadow: `0 0 0 0 ${col}00` },
      { transform: `translateX(${-a}px)`, boxShadow: `0 0 0 2px ${col}`, offset: 0.18 },
      { transform: `translateX(${a * 0.85}px)`, boxShadow: `0 0 0 2px ${col}`, offset: 0.38 },
      { transform: `translateX(${-a * 0.6}px)`, boxShadow: `0 0 0 2px ${col}aa`, offset: 0.58 },
      { transform: `translateX(${a * 0.35}px)`, boxShadow: `0 0 0 1px ${col}55`, offset: 0.78 },
      { transform: 'translateX(0)', boxShadow: `0 0 0 0 ${col}00` },
    ],
    { duration: dur, easing: 'ease-out' },
  );
}

/** 2D Puzzle: Radial Domino Ripple Wave across an array of grid tile elements */
export function triggerBoardRipple(
  tiles: Array<{ el: HTMLElement | null; row: number; col: number }>,
  originRow: number,
  originCol: number,
  options: { waveSpeedMs?: number; popScale?: number; liftPx?: number; color?: string } = {},
): void {
  const stepMs = options.waveSpeedMs ?? 65;
  const pop = options.popScale ?? 1.24;
  const lift = options.liftPx ?? 10;
  const color = options.color ?? '#38bdf8';

  for (const t of tiles) {
    if (!t.el || typeof t.el.animate !== 'function') continue;
    const dist = Math.hypot(t.row - originRow, t.col - originCol);
    const delay = Math.round(dist * stepMs);
    t.el.animate(
      [
        { transform: 'translateY(0) scale(1)', boxShadow: '0 0 0 0 transparent' },
        { transform: `translateY(${-lift}px) scale(${pop})`, boxShadow: `0 0 20px ${color}99`, offset: 0.38 },
        { transform: 'translateY(2px) scale(0.95)', offset: 0.72 },
        { transform: 'translateY(0) scale(1)', boxShadow: '0 0 0 0 transparent' },
      ],
      { duration: 420, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  }
}
