import type { CanvasEffectDef } from '../types.js';

export const lineClearSweep: CanvasEffectDef = {
  id: 'line-clear-sweep',
  name: 'Row / Column Line Clear Sweep',
  nameVi: 'Quét Nổ Hàng / Cột (Match-3 / Block)',
  description: 'Luồng sáng năng lượng quét xuyên hàng ngang, cột dọc hoặc chữ thập kèm chớp ô và mưa sao lấp lánh khi ăn dòng.',
  category: 'puzzle',
  genres: ['Puzzle', 'Casual', 'EdTech', 'UI'],
  renderer: 'canvas2d',
  defaultDuration: 0.62,
  estimatedKB: 1.9,
  params: [
    {
      key: 'direction',
      label: 'Sweep Axis',
      type: 'select',
      default: 'horizontal',
      options: [
        { label: 'Horizontal Row', value: 'horizontal' },
        { label: 'Vertical Column', value: 'vertical' },
        { label: 'Cross Bomb (+)', value: 'cross' },
      ],
    },
    { key: 'color', label: 'Beam Color', type: 'color', default: '#38bdf8' },
    { key: 'color2', label: 'Accent Spark', type: 'color', default: '#fde047' },
    { key: 'length', label: 'Sweep Reach', type: 'number', default: 260, min: 100, max: 460, step: 10, unit: 'px' },
    { key: 'thickness', label: 'Band Width', type: 'number', default: 36, min: 14, max: 72, step: 2, unit: 'px' },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.2, step: 0.1, unit: 'x' },
    { key: 'screenShake', label: 'Micro Shake', type: 'boolean', default: true },
  ],
  variants: [
    { name: 'Row Cyan', params: { direction: 'horizontal', color: '#38bdf8', color2: '#fde047', thickness: 36 } },
    { name: 'Column Gold', params: { direction: 'vertical', color: '#facc15', color2: '#fb923c', thickness: 38 } },
    { name: 'Cross Bomb Pink', params: { direction: 'cross', color: '#f472b6', color2: '#38bdf8', thickness: 40 } },
    { name: 'Block Blast Neon', params: { direction: 'horizontal', color: '#a855f7', color2: '#34d399', thickness: 46 } },
  ],
  init(state, params, h) {
    const dir = String(params.direction || 'horizontal');
    const len = Number(params.length);
    const thick = Number(params.thickness);
    const color = String(params.color);
    const color2 = String(params.color2);

    if (params.screenShake) {
      h.shake(dir === 'cross' ? 8 : 5, 0.14);
      h.flash(color, 0.14, 0.08);
    }

    const spawnAxis = (horizontal: boolean) => {
      const count = Math.round(22 * h.qualityScale);
      for (let i = 0; i < count; i++) {
        const pos = h.randRange(-len, len);
        const perp = h.randRange(-thick * 0.45, thick * 0.45);
        const sign = pos >= 0 ? 1 : -1;
        h.spawn({
          x: state.x + (horizontal ? pos : perp),
          y: state.y + (horizontal ? perp : pos),
          vx: horizontal ? sign * h.randRange(60, 220) : h.randRange(-90, 90),
          vy: horizontal ? h.randRange(-90, 90) : sign * h.randRange(60, 220),
          size: h.randRange(3.5, 8.5),
          endSize: 0.4,
          rot: h.randRange(0, Math.PI),
          vrot: h.randRange(-7, 7),
          maxLife: h.randRange(0.24, 0.56),
          color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? color2 : color,
          shape: i % 2 === 0 ? 'star' : 'spark',
          drag: 0.91,
          additive: true,
        });
      }
    };

    if (dir === 'horizontal' || dir === 'cross') spawnAxis(true);
    if (dir === 'vertical' || dir === 'cross') spawnAxis(false);
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const dir = String(params.direction || 'horizontal');
    const len = Number(params.length);
    const thick = Number(params.thickness);
    const color = String(params.color);
    const color2 = String(params.color2);

    const reach = len * h.easeOutExpo(Math.min(1, t * 2.5));
    const env = t < 0.15 ? t / 0.15 : 1 - h.easeInQuad((t - 0.15) / 0.85);
    const bandW = thick * (0.45 + 0.55 * env);

    const drawBand = (horizontal: boolean) => {
      if (env <= 0.01) return;
      ctx.save();
      ctx.translate(state.x, state.y);
      if (!horizontal) ctx.rotate(Math.PI * 0.5);
      ctx.globalCompositeOperation = 'lighter';

      // Soft wide energy ribbon fading at both tips
      const gLen = ctx.createLinearGradient(-reach, 0, reach, 0);
      gLen.addColorStop(0, h.rgba(color, 0));
      gLen.addColorStop(0.18, h.rgba(color, 0.72 * env));
      gLen.addColorStop(0.5, h.rgba(color2, 0.9 * env));
      gLen.addColorStop(0.82, h.rgba(color, 0.72 * env));
      gLen.addColorStop(1, h.rgba(color, 0));
      ctx.fillStyle = gLen;
      ctx.fillRect(-reach, -bandW * 0.55, reach * 2, bandW * 1.1);

      // Blazing white inner sweep core
      const gCore = ctx.createLinearGradient(-reach, 0, reach, 0);
      gCore.addColorStop(0, 'rgba(255,255,255,0)');
      gCore.addColorStop(0.25, `rgba(255,255,255,${(0.95 * env).toFixed(3)})`);
      gCore.addColorStop(0.75, `rgba(255,255,255,${(0.95 * env).toFixed(3)})`);
      gCore.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gCore;
      ctx.fillRect(-reach, -bandW * 0.18, reach * 2, bandW * 0.36);

      // Leading tip flares
      h.drawGlow(ctx, -reach * 0.9, 0, bandW * 1.15, color, env * 0.85);
      h.drawGlow(ctx, reach * 0.9, 0, bandW * 1.15, color, env * 0.85);
      ctx.restore();
    };

    if (dir === 'horizontal' || dir === 'cross') drawBand(true);
    if (dir === 'vertical' || dir === 'cross') drawBand(false);

    if (env > 0.01) {
      h.drawGlow(ctx, state.x, state.y, thick * 2.1, color2, env * 0.85);
      h.drawRing(ctx, state.x, state.y, h.lerp(12, thick * 2.2, h.easeOutCubic(t)), (1 - t) * 4, '#ffffff', env * 0.75);
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const colorBombZap: CanvasEffectDef = {
  id: 'color-bomb-zap',
  name: 'Rainbow Color Bomb Chain Zap',
  nameVi: 'Bom Cầu Vồng Phóng Tia (Color Bomb)',
  description: 'Quả cầu năng lượng 7 sắc xoay tỏa ra hàng loạt tia điện cầu vồng đánh trúng nhiều ô cùng lúc trên bảng puzzle.',
  category: 'puzzle',
  genres: ['Puzzle', 'Casual', 'Gacha'],
  renderer: 'canvas2d',
  defaultDuration: 0.95,
  estimatedKB: 2.1,
  params: [
    { key: 'beams', label: 'Target Beams', type: 'number', default: 6, min: 3, max: 10, step: 1 },
    { key: 'radius', label: 'Zap Reach', type: 'number', default: 175, min: 80, max: 280, step: 10, unit: 'px' },
    { key: 'palette', label: 'Color Theme', type: 'select', default: 'rainbow', options: [
      { label: 'Candy Rainbow', value: 'rainbow' },
      { label: 'Starlight Gold', value: 'gold' },
      { label: 'Neon Plasma', value: 'neon' },
    ] },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.0, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Candy Rainbow', params: { beams: 6, radius: 180, palette: 'rainbow' } },
    { name: 'Gold Supernova', params: { beams: 8, radius: 195, palette: 'gold' } },
    { name: 'Cyber Zap', params: { beams: 7, radius: 170, palette: 'neon' } },
  ],
  init(state, params, h) {
    const beamCount = Math.round(Number(params.beams));
    const reach = Number(params.radius);
    const theme = String(params.palette || 'rainbow');
    const palettes: Record<string, string[]> = {
      rainbow: ['#f43f5e', '#fb923c', '#facc15', '#34d399', '#38bdf8', '#c084fc'],
      gold: ['#fef08a', '#facc15', '#f59e0b', '#fb923c', '#ffffff'],
      neon: ['#22d3ee', '#e879f9', '#818cf8', '#34d399', '#f472b6'],
    };
    const colors = palettes[theme] ?? palettes.rainbow;

    h.shake(7, 0.22);

    const targets: Array<{ x: number; y: number; color: string; delay: number; seed: number }> = [];
    for (let i = 0; i < beamCount; i++) {
      const a = (i / beamCount) * Math.PI * 2 + h.randRange(-0.28, 0.28);
      const dist = h.randRange(reach * 0.58, reach);
      const tx = state.x + Math.cos(a) * dist;
      const ty = state.y + Math.sin(a) * dist;
      const col = colors[i % colors.length];
      targets.push({ x: tx, y: ty, color: col, delay: i * 0.045, seed: h.randRange(0, 100) });

      // Burst sparkles at every zapped puzzle tile
      const pCount = Math.max(3, Math.round(6 * h.qualityScale));
      for (let j = 0; j < pCount; j++) {
        const pa = h.randRange(0, Math.PI * 2);
        const spd = h.randRange(60, 175);
        h.spawn({
          x: tx,
          y: ty,
          vx: Math.cos(pa) * spd,
          vy: Math.sin(pa) * spd,
          size: h.randRange(3.5, 7),
          endSize: 0.4,
          maxLife: h.randRange(0.35, 0.72),
          color: j === 0 ? '#ffffff' : col,
          shape: 'star',
          drag: 0.91,
          additive: true,
        });
      }
    }
    state.data.targets = targets;
  },
  render(ctx, state, _params, h) {
    const t = state.progress;
    const targets: Array<{ x: number; y: number; color: string; delay: number; seed: number }> = state.data.targets;
    const coreEnv = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < targets.length; i++) {
      const tg = targets[i];
      const lt = h.clamp((t - tg.delay) / (1 - tg.delay), 0, 1);
      if (lt <= 0) continue;
      const ext = h.easeOutExpo(Math.min(1, lt * 3.8));
      const fade = 1 - h.easeInQuad(lt);

      const segs = 8;
      ctx.beginPath();
      ctx.moveTo(state.x, state.y);
      for (let s = 1; s <= segs; s++) {
        const u = (s / segs) * ext;
        const env = Math.sin((s / segs) * Math.PI);
        const jitter = Math.sin(state.age * 45 + s * 2.1 + tg.seed) * 16 * env;
        const dx = tg.x - state.x;
        const dy = tg.y - state.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        ctx.lineTo(state.x + dx * u + nx * jitter, state.y + dy * u + ny * jitter);
      }
      ctx.strokeStyle = h.rgba(tg.color, fade * 0.42);
      ctx.lineWidth = 10 * fade;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.strokeStyle = h.rgba(tg.color, fade * 0.92);
      ctx.lineWidth = 4 * fade;
      ctx.stroke();

      ctx.strokeStyle = h.rgba('#ffffff', fade);
      ctx.lineWidth = 1.6 * fade;
      ctx.stroke();

      // Target tile pop ring + glow
      if (ext > 0.7) {
        h.drawGlow(ctx, tg.x, tg.y, 44 * fade, tg.color, fade * 0.85);
        h.drawRing(ctx, tg.x, tg.y, h.lerp(8, 38, h.easeOutCubic(lt)), 2.5 * fade, tg.color, fade * 0.9);
      }
    }
    ctx.restore();

    // Central pulsing rainbow energy orb
    const orbPulse = 1 + Math.sin(state.age * 32) * 0.14;
    h.drawGlow(ctx, state.x, state.y, 68 * orbPulse * coreEnv, '#c084fc', coreEnv * 0.85);
    h.drawGlow(ctx, state.x, state.y, 34 * orbPulse * coreEnv, '#ffffff', coreEnv);
    h.drawRing(ctx, state.x, state.y, 32 * orbPulse, 3 * coreEnv, '#fde047', coreEnv * 0.85);

    h.drawParticles(ctx, state.particles);
  },
};

export const iceLockBreak: CanvasEffectDef = {
  id: 'ice-lock-break',
  name: 'Blocker / Ice / Crate Shatter',
  nameVi: 'Phá Khối Băng / Thùng Gỗ Chắn Ô',
  description: 'Khối cản vuông nứt chớp nhanh rồi vỡ tung thành các mảnh băng/gỗ văng theo trọng lực kèm bụi sáng mở khóa ô.',
  category: 'puzzle',
  genres: ['Puzzle', 'Casual', 'RPG'],
  renderer: 'canvas2d',
  defaultDuration: 0.78,
  estimatedKB: 1.8,
  params: [
    { key: 'color', label: 'Block Primary', type: 'color', default: '#67e8f9' },
    { key: 'color2', label: 'Edge Highlight', type: 'color', default: '#e0f2fe' },
    { key: 'tileSize', label: 'Block Size', type: 'number', default: 76, min: 40, max: 140, step: 4, unit: 'px' },
    { key: 'chunks', label: 'Debris Pieces', type: 'number', default: 22, min: 8, max: 48, step: 2 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Ice Block', params: { color: '#67e8f9', color2: '#e0f2fe', tileSize: 78 } },
    { name: 'Wood Crate', params: { color: '#d97706', color2: '#fde68a', tileSize: 76 } },
    { name: 'Golden Lock', params: { color: '#facc15', color2: '#ffffff', tileSize: 72 } },
    { name: 'Stone Wall', params: { color: '#94a3b8', color2: '#e2e8f0', tileSize: 80 } },
  ],
  init(state, params, h) {
    const count = Math.round(Number(params.chunks) * h.qualityScale);
    const sz = Number(params.tileSize);
    const color = String(params.color);
    const color2 = String(params.color2);

    h.shake(5, 0.12);

    // Debris chunks flying outward with gravity
    for (let i = 0; i < count; i++) {
      const ox = h.randRange(-sz * 0.42, sz * 0.42);
      const oy = h.randRange(-sz * 0.42, sz * 0.42);
      const a = Math.atan2(oy, ox) + h.randRange(-0.4, 0.4);
      const spd = h.randRange(110, 320);
      h.spawn({
        x: state.x + ox,
        y: state.y + oy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - h.randRange(60, 140),
        size: h.randRange(5, 11.5),
        endSize: 2,
        rot: h.randRange(0, Math.PI * 2),
        vrot: h.randRange(-12, 12),
        maxLife: h.randRange(0.36, 0.76),
        color: i % 3 === 0 ? color2 : color,
        shape: i % 2 === 0 ? 'shard' : 'square',
        drag: 0.94,
        gravity: 480,
        additive: false,
      });
    }

    // Unlock sparkle stars
    const stars = Math.round(10 * h.qualityScale);
    for (let i = 0; i < stars; i++) {
      const a = h.randRange(0, Math.PI * 2);
      const spd = h.randRange(70, 190);
      h.spawn({
        x: state.x,
        y: state.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(3.5, 7),
        endSize: 0.4,
        maxLife: h.randRange(0.28, 0.55),
        color: '#ffffff',
        shape: 'star',
        drag: 0.91,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const sz = Number(params.tileSize);
    const color = String(params.color);
    const color2 = String(params.color2);

    // Brief cracking square outline flash right at shatter moment
    if (t < 0.34) {
      const ft = t / 0.34;
      const curSz = h.lerp(sz, sz * 1.24, h.easeOutCubic(ft));
      const alpha = 1 - h.easeInQuad(ft);
      const half = curSz * 0.5;

      ctx.save();
      ctx.translate(state.x, state.y);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = h.rgba(color, alpha * 0.32);
      ctx.fillRect(-half, -half, curSz, curSz);
      ctx.strokeStyle = h.rgba(color2, alpha * 0.95);
      ctx.lineWidth = Math.max(1.5, 4 * alpha);
      ctx.strokeRect(-half, -half, curSz, curSz);

      // Diagonal shatter crack lines
      ctx.beginPath();
      ctx.moveTo(-half, -half * 0.4);
      ctx.lineTo(0, 0);
      ctx.lineTo(half, -half * 0.7);
      ctx.moveTo(0, 0);
      ctx.lineTo(half * 0.6, half);
      ctx.moveTo(0, 0);
      ctx.lineTo(-half * 0.7, half * 0.8);
      ctx.stroke();
      ctx.restore();

      h.drawGlow(ctx, state.x, state.y, sz * 1.25, color, alpha * 0.75);
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const boosterRocket: CanvasEffectDef = {
  id: 'booster-rocket',
  name: 'Twin Booster Rocket Launch',
  nameVi: 'Tên Lửa Đôi Phóng Xuyên Hàng',
  description: 'Cặp tên lửa Booster khai hỏa lao về 2 phía ngược chiều (ngang hoặc dọc), kéo đuôi lửa rực sáng và khói sao.',
  category: 'puzzle',
  genres: ['Puzzle', 'Casual', 'Action'],
  renderer: 'canvas2d',
  defaultDuration: 0.68,
  estimatedKB: 2.0,
  params: [
    {
      key: 'axis',
      label: 'Launch Axis',
      type: 'select',
      default: 'horizontal',
      options: [
        { label: 'Horizontal (Left + Right)', value: 'horizontal' },
        { label: 'Vertical (Up + Down)', value: 'vertical' },
      ],
    },
    { key: 'color', label: 'Rocket Flame', type: 'color', default: '#fb923c' },
    { key: 'color2', label: 'Trail Accent', type: 'color', default: '#facc15' },
    { key: 'distance', label: 'Travel Distance', type: 'number', default: 250, min: 110, max: 420, step: 10, unit: 'px' },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Fire Twin Horizontal', params: { axis: 'horizontal', color: '#fb923c', color2: '#fde047' } },
    { name: 'Fire Twin Vertical', params: { axis: 'vertical', color: '#fb923c', color2: '#fde047' } },
    { name: 'Plasma Jet Cyan', params: { axis: 'horizontal', color: '#38bdf8', color2: '#c084fc' } },
  ],
  init(state, params, h) {
    state.data.emitTimer = 0;
    h.shake(5, 0.14);
    const color = String(params.color);
    // Ignition burst at launch tile
    for (let i = 0; i < Math.round(12 * h.qualityScale); i++) {
      const a = h.randRange(0, Math.PI * 2);
      const spd = h.randRange(60, 180);
      h.spawn({
        x: state.x,
        y: state.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(3, 6),
        endSize: 0.4,
        maxLife: h.randRange(0.18, 0.36),
        color: i % 2 === 0 ? '#ffffff' : color,
        shape: 'star',
        drag: 0.9,
        additive: true,
      });
    }
  },
  update(state, dt, params, h) {
    const t = state.progress;
    if (t > 0.85) return;
    const horiz = params.axis !== 'vertical';
    const dist = Number(params.distance) * h.easeInQuad(Math.min(1, t * 1.25));
    const color = String(params.color);
    const color2 = String(params.color2);

    state.data.emitTimer += dt;
    while (state.data.emitTimer >= 0.018 / h.qualityScale) {
      state.data.emitTimer -= 0.018 / h.qualityScale;
      for (const sign of [-1, 1]) {
        const rx = state.x + (horiz ? sign * dist : 0);
        const ry = state.y + (horiz ? 0 : sign * dist);
        // Flame spark
        h.spawn({
          x: rx + h.randRange(-5, 5),
          y: ry + h.randRange(-5, 5),
          vx: horiz ? -sign * h.randRange(60, 160) : h.randRange(-40, 40),
          vy: horiz ? h.randRange(-40, 40) : -sign * h.randRange(60, 160),
          size: h.randRange(4, 9),
          endSize: 0.6,
          maxLife: h.randRange(0.18, 0.34),
          color: h.rand() > 0.4 ? color : color2,
          shape: h.rand() > 0.35 ? 'glow' : 'star',
          drag: 0.92,
          additive: true,
        });
      }
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const horiz = params.axis !== 'vertical';
    const dist = Number(params.distance) * h.easeInQuad(Math.min(1, t * 1.25));
    const color = String(params.color);
    const color2 = String(params.color2);
    const fade = t < 0.78 ? 1 : 1 - (t - 0.78) / 0.22;

    // Launch flash
    if (t < 0.3) {
      const it = t / 0.3;
      h.drawGlow(ctx, state.x, state.y, 68 * (1 - it * 0.4), color2, (1 - it) * 0.9);
      h.drawRing(ctx, state.x, state.y, h.lerp(10, 56, h.easeOutCubic(it)), 3 * (1 - it), color, (1 - it) * 0.85);
    }

    h.drawParticles(ctx, state.particles);

    // Draw the two flying rocket darts with nose flares
    if (fade > 0.02) {
      for (const sign of [-1, 1]) {
        const rx = state.x + (horiz ? sign * dist : 0);
        const ry = state.y + (horiz ? 0 : sign * dist);
        const rot = horiz ? (sign > 0 ? 0 : Math.PI) : sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;

        h.drawGlow(ctx, rx, ry, 34 * fade, color, fade * 0.9);
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(rot);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade;

        // Tapered exhaust tail
        const tailGrad = ctx.createLinearGradient(-56, 0, 0, 0);
        tailGrad.addColorStop(0, h.rgba(color, 0));
        tailGrad.addColorStop(0.6, h.rgba(color, 0.75));
        tailGrad.addColorStop(1, '#ffffff');
        ctx.fillStyle = tailGrad;
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-56, -8);
        ctx.lineTo(-42, 0);
        ctx.lineTo(-56, 8);
        ctx.closePath();
        ctx.fill();

        // Crisp stylized rocket head
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(-4, -8);
        ctx.lineTo(-10, 0);
        ctx.lineTo(-4, 8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  },
};

export const mergeFusionBurst: CanvasEffectDef = {
  id: 'merge-fusion-burst',
  name: '2048 / Merge Tile Fusion Aura',
  nameVi: 'Hào Quang Hợp Nhất Ô (2048 / Merge)',
  description: 'Hai luồng sáng xoắn ốc hút chặt vào tâm rồi bùng nổ hình thoi kim cương và sao nâng cấp khi gộp ô.',
  category: 'puzzle',
  genres: ['Puzzle', 'Casual', 'Gacha', 'UI'],
  renderer: 'canvas2d',
  defaultDuration: 0.76,
  estimatedKB: 1.8,
  params: [
    { key: 'color', label: 'Primary Glow', type: 'color', default: '#facc15' },
    { key: 'color2', label: 'Fusion Core', type: 'color', default: '#f472b6' },
    { key: 'radius', label: 'Burst Size', type: 'number', default: 96, min: 48, max: 180, step: 4, unit: 'px' },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Golden Merge', params: { color: '#facc15', color2: '#fb923c', radius: 96 } },
    { name: 'Crystal Evolve', params: { color: '#38bdf8', color2: '#c084fc', radius: 108 } },
    { name: 'Emerald Tier Up', params: { color: '#34d399', color2: '#fef08a', radius: 92 } },
  ],
  init(state) {
    state.data.burstSpawned = false;
  },
  update(state, _dt, params, h) {
    if (state.progress >= 0.28 && !state.data.burstSpawned) {
      state.data.burstSpawned = true;
      const color = String(params.color);
      const color2 = String(params.color2);
      const radius = Number(params.radius);
      const count = Math.round(24 * h.qualityScale);

      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + h.randRange(-0.15, 0.15);
        const spd = h.randRange(110, 290) * (radius / 96);
        h.spawn({
          x: state.x,
          y: state.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: h.randRange(4, 9),
          endSize: 0.4,
          rot: h.randRange(0, Math.PI),
          vrot: h.randRange(-6, 6),
          maxLife: h.randRange(0.3, 0.54),
          color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? color : color2,
          shape: i % 2 === 0 ? 'star' : 'spark',
          drag: 0.9,
          additive: true,
        });
      }
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const radius = Number(params.radius);
    const color = String(params.color);
    const color2 = String(params.color2);

    if (t < 0.28) {
      // Phase 1: Two glowing orbs spiraling rapidly into center
      const ct = t / 0.28;
      const dist = h.lerp(radius * 0.95, 0, h.easeInQuad(ct));
      const baseA = ct * Math.PI * 2.4;
      for (let k = 0; k < 2; k++) {
        const a = baseA + k * Math.PI;
        const ox = state.x + Math.cos(a) * dist;
        const oy = state.y + Math.sin(a) * dist;
        h.drawGlow(ctx, ox, oy, 26, k === 0 ? color : color2, 0.95);
        h.drawGlow(ctx, ox, oy, 10, '#ffffff', 1);
      }
      h.drawRing(ctx, state.x, state.y, dist + 8, 2, color, ct * 0.7);
    } else {
      // Phase 2: Fusion burst flash + rounded diamond shockwave
      const bt = (t - 0.28) / 0.72;
      const fade = 1 - h.easeInQuad(bt);
      const r = h.lerp(18, radius * 1.25, h.easeOutCubic(bt));

      h.drawGlow(ctx, state.x, state.y, r * 1.05, color2, fade * 0.75);
      h.drawGlow(ctx, state.x, state.y, r * 0.65, '#ffffff', fade * 0.9);
      h.drawRing(ctx, state.x, state.y, r, Math.max(1, fade * 5), color, fade * 0.9);

      // Expanding rotated fusion diamond
      ctx.save();
      ctx.translate(state.x, state.y);
      ctx.rotate(Math.PI * 0.25 + bt * 0.6);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = h.rgba('#ffffff', fade * 0.85);
      ctx.lineWidth = Math.max(1, fade * 3.5);
      const sq = r * 0.92;
      ctx.strokeRect(-sq * 0.5, -sq * 0.5, sq, sq);
      ctx.restore();
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const tileHintSparkle: CanvasEffectDef = {
  id: 'tile-hint-sparkle',
  name: 'Puzzle Tile Hint Glow & Orbit',
  nameVi: 'Viền Sáng & Sao Gợi Ý Ô (Loop)',
  description: 'Khung ô vuông bo góc thở ánh sáng dịu kèm 2 ngôi sao chạy quanh viền để chỉ dẫn ô gợi ý mà không gây rối mắt.',
  category: 'puzzle',
  genres: ['Puzzle', 'EdTech', 'Casual', 'UI'],
  renderer: 'canvas2d',
  continuous: true,
  loopable: true,
  defaultDuration: 2.0,
  estimatedKB: 1.6,
  params: [
    { key: 'color', label: 'Glow Frame', type: 'color', default: '#fde047' },
    { key: 'color2', label: 'Orbit Star', type: 'color', default: '#ffffff' },
    { key: 'tileSize', label: 'Tile Size', type: 'number', default: 96, min: 48, max: 180, step: 4, unit: 'px' },
    { key: 'speed', label: 'Orbit Speed', type: 'number', default: 1, min: 0.3, max: 2.5, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Warm Gold Hint', params: { color: '#fde047', color2: '#ffffff', tileSize: 96 } },
    { name: 'Magic Cyan', params: { color: '#38bdf8', color2: '#e0f2fe', tileSize: 96 } },
    { name: 'EdTech Emerald', params: { color: '#34d399', color2: '#fef08a', tileSize: 104 } },
  ],
  init(state) {
    state.data.emitTimer = 0;
  },
  update(state, dt, params, h) {
    const sz = Number(params.tileSize);
    const half = sz * 0.5;
    const color = String(params.color);
    state.data.emitTimer += dt;
    if (state.data.emitTimer >= 0.12 / h.qualityScale) {
      state.data.emitTimer = 0;
      const side = h.randInt(0, 3);
      const u = h.randRange(-half, half);
      const px = state.x + (side === 0 || side === 2 ? u : side === 1 ? half : -half);
      const py = state.y + (side === 1 || side === 3 ? u : side === 0 ? -half : half);
      h.spawn({
        x: px,
        y: py,
        vx: h.randRange(-14, 14),
        vy: -h.randRange(18, 46),
        size: h.randRange(2.5, 5.5),
        endSize: 0.3,
        maxLife: h.randRange(0.45, 0.85),
        color: h.rand() > 0.4 ? color : '#ffffff',
        shape: 'star',
        drag: 0.97,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const sz = Number(params.tileSize);
    const speed = Number(params.speed);
    const color = String(params.color);
    const color2 = String(params.color2);
    const pulse = 0.72 + 0.28 * Math.sin(state.age * 4.5 * speed);
    const half = sz * 0.5;
    const rad = Math.min(20, sz * 0.22);

    const roundedRectPath = (x: number, y: number, w: number, hh: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + hh - r);
      ctx.quadraticCurveTo(x + w, y + hh, x + w - r, y + hh);
      ctx.lineTo(x + r, y + hh);
      ctx.quadraticCurveTo(x, y + hh, x, y + hh - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Soft outer glowing frame
    roundedRectPath(state.x - half, state.y - half, sz, sz, rad);
    ctx.strokeStyle = h.rgba(color, 0.3 * pulse);
    ctx.lineWidth = 12;
    ctx.stroke();

    ctx.strokeStyle = h.rgba(color, 0.9 * pulse);
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.strokeStyle = h.rgba(color2, 0.75 * pulse);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Two orbiting twinkle stars gliding around the perimeter
    const perimeterPoint = (pNorm: number): [number, number] => {
      const u = ((pNorm % 1) + 1) % 1;
      const seg = u * 4;
      if (seg < 1) return [state.x - half + sz * seg, state.y - half];
      if (seg < 2) return [state.x + half, state.y - half + sz * (seg - 1)];
      if (seg < 3) return [state.x + half - sz * (seg - 2), state.y + half];
      return [state.x - half, state.y + half - sz * (seg - 3)];
    };

    for (let k = 0; k < 2; k++) {
      const [ox, oy] = perimeterPoint(state.age * 0.42 * speed + k * 0.5);
      h.drawGlow(ctx, ox, oy, 22, color, 0.95);
      ctx.fillStyle = color2;
      h.drawStar(ctx, ox, oy, 4, 10, 3, state.age * 4);
      ctx.fill();
    }
    ctx.restore();

    h.drawParticles(ctx, state.particles);
  },
};

export const starRatingBurst: CanvasEffectDef = {
  id: 'star-rating-burst',
  name: '3-Star Level Clear Burst',
  nameVi: 'Nổ Sao Đánh Giá Thắng Màn (1–3 Sao)',
  description: '1 đến 3 ngôi sao vàng đập lần lượt theo nhịp đàn hồi, kèm sóng ánh sáng và mưa sao chúc mừng qua màn Puzzle.',
  category: 'puzzle',
  genres: ['Puzzle', 'Casual', 'EdTech', 'UI'],
  renderer: 'canvas2d',
  defaultDuration: 1.55,
  estimatedKB: 2.0,
  params: [
    { key: 'stars', label: 'Star Count', type: 'number', default: 3, min: 1, max: 3, step: 1 },
    { key: 'color', label: 'Star Gold', type: 'color', default: '#facc15' },
    { key: 'color2', label: 'Rim Glow', type: 'color', default: '#f97316' },
    { key: 'scale', label: 'Size Scale', type: 'number', default: 1.0, min: 0.6, max: 1.6, step: 0.1 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.0, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: '3-Star Perfect', params: { stars: 3, color: '#facc15', color2: '#f97316', scale: 1.0 } },
    { name: '2-Star Great', params: { stars: 2, color: '#facc15', color2: '#38bdf8', scale: 1.0 } },
    { name: 'Diamond 3-Star', params: { stars: 3, color: '#38bdf8', color2: '#c084fc', scale: 1.1 } },
  ],
  init(state) {
    state.data.triggered = [false, false, false];
  },
  update(state, _dt, params, h) {
    const count = Math.round(Number(params.stars));
    const scale = Number(params.scale);
    const color = String(params.color);
    const color2 = String(params.color2);
    const spacing = 78 * scale;

    for (let i = 0; i < count; i++) {
      const startAt = i * 0.16;
      if (state.progress >= startAt && !state.data.triggered[i]) {
        state.data.triggered[i] = true;
        const offsetX = (i - (count - 1) * 0.5) * spacing;
        const offsetY = count === 3 && i === 1 ? -22 * scale : 0;
        const sx = state.x + offsetX;
        const sy = state.y + offsetY;

        h.shake(4, 0.1);
        const sparks = Math.round(14 * h.qualityScale);
        for (let j = 0; j < sparks; j++) {
          const a = h.randRange(0, Math.PI * 2);
          const spd = h.randRange(80, 230) * scale;
          h.spawn({
            x: sx,
            y: sy,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: h.randRange(3, 6.5) * scale,
            endSize: 0.4,
            maxLife: h.randRange(0.35, 0.7),
            color: j % 3 === 0 ? '#ffffff' : j % 2 === 0 ? color : color2,
            shape: 'star',
            drag: 0.91,
            gravity: 160,
            additive: true,
          });
        }
      }
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const count = Math.round(Number(params.stars));
    const scale = Number(params.scale);
    const color = String(params.color);
    const color2 = String(params.color2);
    const spacing = 78 * scale;
    const fadeOut = t < 0.78 ? 1 : 1 - (t - 0.78) / 0.22;

    h.drawParticles(ctx, state.particles);

    for (let i = 0; i < count; i++) {
      const startAt = i * 0.16;
      if (t < startAt) continue;
      const lt = h.clamp((t - startAt) / 0.32, 0, 1);
      const offsetX = (i - (count - 1) * 0.5) * spacing;
      const offsetY = count === 3 && i === 1 ? -22 * scale : 0;
      const isCenter = count === 3 && i === 1;
      const baseR = (isCenter ? 36 : 29) * scale;
      const sx = state.x + offsetX;
      const sy = state.y + offsetY;

      const pop = h.easeOutBack(lt);

      // Impact ring when each star slams in
      if (lt < 0.95) {
        h.drawRing(ctx, sx, sy, h.lerp(12, baseR * 2.1, h.easeOutCubic(lt)), (1 - lt) * 4, color, (1 - lt) * 0.85);
      }

      h.drawGlow(ctx, sx, sy, baseR * 1.9 * pop, color2, fadeOut * 0.65);

      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(pop, pop);
      ctx.globalAlpha = h.clamp(fadeOut, 0, 1);

      // Stylized 5-point golden star
      const grad = ctx.createLinearGradient(0, -baseR, 0, baseR);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.28, color);
      grad.addColorStop(1, color2);

      h.drawStar(ctx, 0, 0, 5, baseR, baseR * 0.46, 0);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 3 * scale;
      ctx.strokeStyle = '#ffffff';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
  },
};

export const puzzleEffects: CanvasEffectDef[] = [
  lineClearSweep,
  colorBombZap,
  iceLockBreak,
  boosterRocket,
  mergeFusionBurst,
  tileHintSparkle,
  starRatingBurst,
];
