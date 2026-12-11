import type { CanvasEffectDef } from '../types.js';

export const tapRipple: CanvasEffectDef = {
  id: 'tap-ripple',
  name: 'Juicy Tap / Click Burst',
  nameVi: 'Chạm Nút / Click Tương Tác',
  description: 'Vòng sóng đồng tâm mượt mà kèm các tia chấm nhỏ cho thao tác chạm màn hình, game mobile và UI.',
  category: 'feedback',
  genres: ['UI', 'Casual', 'EdTech', 'Puzzle'],
  renderer: 'canvas2d',
  defaultDuration: 0.45,
  estimatedKB: 1.2,
  params: [
    { key: 'color', label: 'Ripple Color', type: 'color', default: '#38bdf8' },
    { key: 'radius', label: 'Max Radius', type: 'number', default: 62, min: 25, max: 140, step: 4, unit: 'px' },
    { key: 'dots', label: 'Spark Dots', type: 'number', default: 10, min: 0, max: 24, step: 2 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Sky Touch', params: { color: '#38bdf8', radius: 60, dots: 10 } },
    { name: 'Rhythm Neon', params: { color: '#f472b6', radius: 85, dots: 16 } },
    { name: 'Gold Tap', params: { color: '#facc15', radius: 68, dots: 12 } },
  ],
  init(state, params, h) {
    const dots = Math.round(Number(params.dots) * h.qualityScale);
    const radius = Number(params.radius);
    const color = String(params.color);
    for (let i = 0; i < dots; i++) {
      const a = (i / Math.max(1, dots)) * Math.PI * 2 + h.randRange(-0.18, 0.18);
      const spd = h.randRange(radius * 2.1, radius * 3.8);
      h.spawn({
        x: state.x,
        y: state.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(2.2, 4.2),
        endSize: 0.2,
        maxLife: h.randRange(0.2, 0.4),
        color: i % 2 === 0 ? '#ffffff' : color,
        shape: 'circle',
        drag: 0.89,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const radius = Number(params.radius);
    const color = String(params.color);

    const r1 = h.lerp(6, radius, h.easeOutCubic(t));
    h.drawRing(ctx, state.x, state.y, r1, Math.max(1, (1 - t) * 4.5), color, (1 - t) * 0.9);

    if (t > 0.1) {
      const t2 = (t - 0.1) / 0.9;
      const r2 = h.lerp(4, radius * 0.72, h.easeOutQuad(t2));
      h.drawRing(ctx, state.x, state.y, r2, Math.max(0.8, (1 - t2) * 2.5), '#ffffff', (1 - t2) * 0.65);
    }

    if (t < 0.35) {
      h.drawGlow(ctx, state.x, state.y, radius * 0.6 * (1 - t / 0.35), color, (1 - t / 0.35) * 0.7);
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const tileMatch: CanvasEffectDef = {
  id: 'tile-match',
  name: 'Match-3 / Puzzle Tile Pop',
  nameVi: 'Nổ Ô Puzzle / Match-3',
  description: 'Hiệu ứng ăn ô cực nảy với khung kim cương bật sáng, mảnh pha lê và vòng sao combo cho game giải đố.',
  category: 'feedback',
  genres: ['Puzzle', 'Casual', 'EdTech', 'UI'],
  renderer: 'canvas2d',
  defaultDuration: 0.58,
  estimatedKB: 1.6,
  params: [
    { key: 'color', label: 'Gem Color', type: 'color', default: '#ec4899' },
    { key: 'color2', label: 'Sparkle', type: 'color', default: '#fde047' },
    { key: 'tileSize', label: 'Tile Size', type: 'number', default: 72, min: 36, max: 140, step: 4, unit: 'px' },
    { key: 'particles', label: 'Shards', type: 'number', default: 20, min: 8, max: 48, step: 2 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Ruby Gem', params: { color: '#ec4899', color2: '#fde047' } },
    { name: 'Emerald Tile', params: { color: '#10b981', color2: '#a7f3d0' } },
    { name: 'Sapphire Candy', params: { color: '#3b82f6', color2: '#bae6fd' } },
    { name: 'Amber Combo', params: { color: '#f59e0b', color2: '#ffffff', tileSize: 88 } },
  ],
  init(state, params, h) {
    const count = Math.round(Number(params.particles) * h.qualityScale);
    const tile = Number(params.tileSize);
    const color = String(params.color);
    const color2 = String(params.color2);

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + h.randRange(-0.2, 0.2);
      const spd = h.randRange(120, 310) * (tile / 72);
      h.spawn({
        x: state.x + h.randRange(-tile * 0.2, tile * 0.2),
        y: state.y + h.randRange(-tile * 0.2, tile * 0.2),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(4, 9),
        endSize: 0.4,
        rot: h.randRange(0, Math.PI),
        vrot: h.randRange(-8, 8),
        maxLife: h.randRange(0.28, 0.56),
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? color2 : color,
        shape: i % 2 === 0 ? 'star' : 'shard',
        drag: 0.9,
        gravity: 110,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const tile = Number(params.tileSize);
    const color = String(params.color);
    const color2 = String(params.color2);

    // Popping rotated diamond tile outline
    if (t < 0.52) {
      const dt = t / 0.52;
      const sz = h.lerp(tile * 0.35, tile * 1.15, h.easeOutBack(Math.min(1, dt * 1.35)));
      const alpha = 1 - h.easeInQuad(dt);

      ctx.save();
      ctx.translate(state.x, state.y);
      ctx.rotate(Math.PI * 0.25 + dt * 0.45);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = h.rgba(color, alpha * 0.95);
      ctx.lineWidth = Math.max(1.5, (1 - dt) * 6);
      ctx.strokeRect(-sz * 0.5, -sz * 0.5, sz, sz);

      ctx.fillStyle = h.rgba(color2, alpha * 0.35);
      ctx.fillRect(-sz * 0.38, -sz * 0.38, sz * 0.76, sz * 0.76);
      ctx.restore();
    }

    if (t < 0.35) {
      h.drawGlow(ctx, state.x, state.y, tile * 1.25 * (1 - t / 0.35), color, (1 - t / 0.35) * 0.85);
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const answerFeedback: CanvasEffectDef = {
  id: 'answer-feedback',
  name: 'EdTech Correct / Wrong Feedback',
  nameVi: 'Phản Hồi Đúng / Sai (EdTech & Quiz)',
  description: 'Huy hiệu dấu tích xanh phát sáng bắn sao khi trả lời đúng, hoặc dấu X đỏ rung nhẹ khi trả lời sai.',
  category: 'feedback',
  genres: ['EdTech', 'UI', 'Casual', 'Puzzle'],
  renderer: 'canvas2d',
  defaultDuration: 0.95,
  estimatedKB: 1.7,
  params: [
    {
      key: 'mode',
      label: 'Result Mode',
      type: 'select',
      default: 'correct',
      options: [
        { label: 'Correct (Checkmark)', value: 'correct' },
        { label: 'Wrong (Cross Shake)', value: 'wrong' },
      ],
    },
    { key: 'size', label: 'Badge Size', type: 'number', default: 56, min: 28, max: 110, step: 4, unit: 'px' },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.0, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Correct Answer', params: { mode: 'correct', size: 58 } },
    { name: 'Wrong Answer', params: { mode: 'wrong', size: 58 } },
  ],
  init(state, params, h) {
    const isCorrect = params.mode !== 'wrong';
    const primary = isCorrect ? '#22c55e' : '#ef4444';
    const secondary = isCorrect ? '#fef08a' : '#fca5a5';
    const count = Math.round((isCorrect ? 22 : 14) * h.qualityScale);

    if (!isCorrect) {
      h.shake(6, 0.18);
    }

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + h.randRange(-0.2, 0.2);
      const spd = h.randRange(95, isCorrect ? 260 : 190);
      h.spawn({
        x: state.x,
        y: state.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(3.5, 7.5),
        endSize: 0.4,
        maxLife: h.randRange(0.35, 0.78),
        color: i % 2 === 0 ? primary : secondary,
        shape: isCorrect ? 'star' : 'spark',
        drag: 0.91,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const isCorrect = params.mode !== 'wrong';
    const size = Number(params.size);
    const primary = isCorrect ? '#22c55e' : '#ef4444';
    const glowCol = isCorrect ? '#4ade80' : '#f87171';

    const scale = h.easeOutBack(Math.min(1, t * 4.2));
    const fade = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;
    const shakeX = !isCorrect && t < 0.45 ? Math.sin(t * 75) * 9 * (1 - t / 0.45) : 0;

    // Expanding outer aura ring
    if (t < 0.6) {
      const rt = t / 0.6;
      h.drawRing(ctx, state.x + shakeX, state.y, h.lerp(size * 0.7, size * 1.9, h.easeOutCubic(rt)), (1 - rt) * 4, glowCol, (1 - rt) * 0.85);
    }

    h.drawGlow(ctx, state.x + shakeX, state.y, size * 1.45, glowCol, fade * 0.55);
    h.drawParticles(ctx, state.particles);

    ctx.save();
    ctx.translate(state.x + shakeX, state.y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = h.clamp(fade, 0, 1);

    // Badge disc
    ctx.fillStyle = h.rgba(primary, 0.22);
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = primary;
    ctx.lineWidth = Math.max(3, size * 0.1);
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.stroke();

    // Animated stroke draw for Check or X
    const drawT = h.easeOutCubic(Math.min(1, t * 3.4));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(4, size * 0.15);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (isCorrect) {
      const p1x = -size * 0.42;
      const p1y = size * 0.02;
      const p2x = -size * 0.1;
      const p2y = size * 0.34;
      const p3x = size * 0.44;
      const p3y = -size * 0.32;

      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      if (drawT <= 0.45) {
        const u = drawT / 0.45;
        ctx.lineTo(h.lerp(p1x, p2x, u), h.lerp(p1y, p2y, u));
      } else {
        const u = (drawT - 0.45) / 0.55;
        ctx.lineTo(p2x, p2y);
        ctx.lineTo(h.lerp(p2x, p3x, u), h.lerp(p2y, p3y, u));
      }
      ctx.stroke();
    } else {
      const d = size * 0.36;
      const u1 = Math.min(1, drawT * 2);
      const u2 = Math.max(0, (drawT - 0.5) * 2);
      ctx.beginPath();
      ctx.moveTo(-d, -d);
      ctx.lineTo(h.lerp(-d, d, u1), h.lerp(-d, d, u1));
      ctx.stroke();
      if (u2 > 0) {
        ctx.beginPath();
        ctx.moveTo(d, -d);
        ctx.lineTo(h.lerp(d, -d, u2), h.lerp(-d, d, u2));
        ctx.stroke();
      }
    }
    ctx.restore();
  },
};

export const feedbackEffects: CanvasEffectDef[] = [
  tapRipple,
  tileMatch,
  answerFeedback,
];
