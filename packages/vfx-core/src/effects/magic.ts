import type { CanvasEffectDef } from '../types.js';

export const frostShatter: CanvasEffectDef = {
  id: 'frost-shatter',
  name: 'Frost Crystal Shatter',
  nameVi: 'Vỡ Băng Tinh Thể',
  description: 'Tinh thể băng lục giác kết tinh tức thời rồi vỡ tung thành hàng loạt mảnh pha lê và sương lạnh.',
  category: 'magic',
  genres: ['RPG', 'Fantasy', 'MOBA', 'Puzzle'],
  renderer: 'canvas2d',
  defaultDuration: 0.92,
  estimatedKB: 1.9,
  params: [
    { key: 'color', label: 'Ice Primary', type: 'color', default: '#67e8f9' },
    { key: 'color2', label: 'Deep Frost', type: 'color', default: '#0284c7' },
    { key: 'size', label: 'Burst Radius', type: 'number', default: 105, min: 50, max: 200, step: 5, unit: 'px' },
    { key: 'shards', label: 'Crystal Shards', type: 'number', default: 28, min: 8, max: 64, step: 2 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.3, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Glacier Cyan', params: { color: '#67e8f9', color2: '#0284c7' } },
    { name: 'Amethyst Crystal', params: { color: '#e879f9', color2: '#7c3aed' } },
    { name: 'Ruby Shatter', params: { color: '#fda4af', color2: '#be123c' } },
  ],
  init(state, params, h) {
    const count = Math.round(Number(params.shards) * h.qualityScale);
    const size = Number(params.size);
    const color = String(params.color);
    const color2 = String(params.color2);
    state.data.hexRot = h.randRange(0, Math.PI / 3);

    // Cold mist puffs
    const mistCount = Math.max(6, Math.round(count * 0.35));
    for (let i = 0; i < mistCount; i++) {
      const a = h.randRange(0, Math.PI * 2);
      const spd = h.randRange(30, 110);
      h.spawn({
        x: state.x + h.randRange(-12, 12),
        y: state.y + h.randRange(-12, 12),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(18, 34),
        endSize: h.randRange(46, 68),
        alpha: 0.45,
        maxLife: h.randRange(0.5, 0.9),
        color,
        shape: 'smoke',
        drag: 0.94,
        additive: true,
      });
    }

    // Faceted ice shards
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + h.randRange(-0.22, 0.22);
      const spd = h.randRange(140, 390) * (size / 105);
      h.spawn({
        x: state.x + Math.cos(a) * h.randRange(6, 22),
        y: state.y + Math.sin(a) * h.randRange(6, 22),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(5, 12),
        endSize: 1.5,
        rot: a,
        vrot: h.randRange(-9, 9),
        maxLife: h.randRange(0.38, 0.82),
        color: i % 3 === 0 ? '#ffffff' : color,
        color2,
        shape: 'shard',
        drag: 0.92,
        gravity: 120,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const size = Number(params.size);
    const color = String(params.color);
    const color2 = String(params.color2);

    // Expanding frost ring & crystal snowflake sigil
    if (t < 0.55) {
      const ft = t / 0.55;
      const r = h.lerp(14, size * 1.1, h.easeOutCubic(ft));
      const alpha = 1 - h.easeInQuad(ft);
      h.drawGlow(ctx, state.x, state.y, r * 0.9, color2, alpha * 0.65);
      h.drawRing(ctx, state.x, state.y, r, Math.max(1, (1 - ft) * 4), color, alpha * 0.85);

      // 6-spike geometric ice star
      ctx.save();
      ctx.translate(state.x, state.y);
      ctx.rotate(state.data.hexRot + ft * 0.25);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = h.rgba('#ffffff', alpha * 0.9);
      ctx.lineWidth = Math.max(1, 3 * alpha);
      const spikeLen = size * 0.72 * h.easeOutExpo(Math.min(1, ft * 2.5));
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const cx = Math.cos(a) * spikeLen;
        const cy = Math.sin(a) * spikeLen;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(cx, cy);
        ctx.stroke();
      }
      ctx.restore();
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const healAura: CanvasEffectDef = {
  id: 'heal-aura',
  name: 'Healing & Buff Aura',
  nameVi: 'Hào Quang Hồi Máu / Buff',
  description: 'Vòng ánh sáng chân nhân vật, dải mana xoắn ốc đi lên cùng các biểu tượng dấu cộng hồi phục mềm mại.',
  category: 'magic',
  genres: ['RPG', 'MOBA', 'Fantasy', 'Casual'],
  renderer: 'canvas2d',
  defaultDuration: 1.35,
  estimatedKB: 1.8,
  params: [
    { key: 'color', label: 'Aura Color', type: 'color', default: '#34d399' },
    { key: 'color2', label: 'Highlight', type: 'color', default: '#fef08a' },
    { key: 'radius', label: 'Aura Radius', type: 'number', default: 72, min: 36, max: 140, step: 4, unit: 'px' },
    { key: 'height', label: 'Rise Height', type: 'number', default: 140, min: 60, max: 240, step: 10, unit: 'px' },
    { key: 'density', label: 'Particles', type: 'number', default: 28, min: 10, max: 60, step: 2 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Emerald Heal', params: { color: '#34d399', color2: '#fef08a' } },
    { name: 'Holy Blessing', params: { color: '#fbbf24', color2: '#ffffff' } },
    { name: 'Mana Restore', params: { color: '#38bdf8', color2: '#a5f3fc' } },
    { name: 'Attack Buff', params: { color: '#fb7185', color2: '#fde047' } },
  ],
  init(state) {
    state.data.emitTimer = 0;
  },
  update(state, dt, params, h) {
    if (state.progress > 0.78) return;
    const radius = Number(params.radius);
    const height = Number(params.height);
    const color = String(params.color);
    const color2 = String(params.color2);
    const interval = 0.85 / Math.max(8, Number(params.density) * h.qualityScale);

    state.data.emitTimer += dt;
    while (state.data.emitTimer >= interval) {
      state.data.emitTimer -= interval;
      const ox = h.randRange(-radius * 0.85, radius * 0.85);
      const oy = h.randRange(-14, 18);
      const isPlus = h.rand() < 0.48;
      h.spawn({
        x: state.x + ox,
        y: state.y + 42 + oy,
        vx: h.randRange(-18, 18),
        vy: -h.randRange(height * 0.7, height * 1.25),
        size: isPlus ? h.randRange(5.5, 9.5) : h.randRange(3, 6),
        endSize: 1.5,
        maxLife: h.randRange(0.55, 0.95),
        color: isPlus ? color : color2,
        color2,
        shape: isPlus ? 'plus' : 'star',
        drag: 0.985,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const radius = Number(params.radius);
    const height = Number(params.height);
    const color = String(params.color);
    const color2 = String(params.color2);
    const env = Math.sin(Math.min(1, t) * Math.PI);
    const baseY = state.y + 44;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Soft vertical light column
    const colGrad = ctx.createLinearGradient(state.x, baseY, state.x, baseY - height);
    colGrad.addColorStop(0, h.rgba(color, 0.32 * env));
    colGrad.addColorStop(0.65, h.rgba(color, 0.1 * env));
    colGrad.addColorStop(1, h.rgba(color, 0));
    ctx.fillStyle = colGrad;
    ctx.fillRect(state.x - radius * 0.78, baseY - height, radius * 1.56, height);

    // Rising concentric aura rings (perspective ellipses)
    for (let i = 0; i < 3; i++) {
      const rt = (t * 1.6 + i * 0.33) % 1;
      const ry = baseY - rt * height * 0.85;
      const rScale = h.lerp(0.85, 1.15, rt);
      const rAlpha = Math.sin(rt * Math.PI) * env * 0.85;
      ctx.strokeStyle = h.rgba(i === 0 ? color2 : color, rAlpha);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(state.x, ry, radius * rScale, radius * 0.28 * rScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Dual ascending spiral light ribbons
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      const segs = 28;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const a = u * Math.PI * 3.5 + state.age * 5 + s * Math.PI;
        const px = state.x + Math.cos(a) * radius * (0.95 - u * 0.25);
        const py = baseY - u * height * 0.92 + Math.sin(a) * radius * 0.18;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = h.rgba(s === 0 ? color : color2, 0.55 * env);
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    // Ground glow
    h.drawGlow(ctx, state.x, baseY, radius * 1.1, color, env * 0.6);
    ctx.restore();

    h.drawParticles(ctx, state.particles);
  },
};

export const magicCircle: CanvasEffectDef = {
  id: 'magic-circle',
  name: 'Arcane Magic Circle',
  nameVi: 'Vòng Tròn Ma Pháp Cổ Ngữ',
  description: 'Vòng tròn phép thuật hình học xoay ngược chiều, ngôi sao 6 cánh khắc cổ ngữ và tia mana bay bổng.',
  category: 'magic',
  genres: ['Fantasy', 'RPG', 'MOBA', 'Gacha'],
  renderer: 'canvas2d',
  loopable: true,
  defaultDuration: 1.8,
  estimatedKB: 2.2,
  params: [
    { key: 'color', label: 'Rune Color', type: 'color', default: '#a855f7' },
    { key: 'color2', label: 'Inner Core', type: 'color', default: '#38bdf8' },
    { key: 'radius', label: 'Circle Radius', type: 'number', default: 112, min: 55, max: 200, step: 5, unit: 'px' },
    { key: 'points', label: 'Star Vertices', type: 'number', default: 6, min: 3, max: 9, step: 1 },
    { key: 'tilt', label: '3D Ground Tilt', type: 'number', default: 1.0, min: 0.35, max: 1.0, step: 0.05 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.3, max: 2.4, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Arcane Violet', params: { color: '#a855f7', color2: '#38bdf8', points: 6, tilt: 1.0 } },
    { name: 'Summon Ground', params: { color: '#f59e0b', color2: '#fef08a', points: 5, tilt: 0.48 } },
    { name: 'Blood Ritual', params: { color: '#ef4444', color2: '#fb923c', points: 6, tilt: 0.55 } },
    { name: 'Celestial Seal', params: { color: '#38bdf8', color2: '#e0f2fe', points: 8, tilt: 1.0 } },
  ],
  init(state) {
    state.data.emitTimer = 0;
  },
  update(state, dt, params, h) {
    if (state.progress > 0.85) return;
    const radius = Number(params.radius);
    const tilt = Number(params.tilt);
    const color = String(params.color);
    const color2 = String(params.color2);
    state.data.emitTimer += dt;
    if (state.data.emitTimer >= 0.055 / h.qualityScale) {
      state.data.emitTimer = 0;
      const a = h.randRange(0, Math.PI * 2);
      const dist = h.randRange(radius * 0.4, radius * 1.02);
      h.spawn({
        x: state.x + Math.cos(a) * dist,
        y: state.y + Math.sin(a) * dist * tilt,
        vx: h.randRange(-12, 12),
        vy: -h.randRange(40, 110),
        size: h.randRange(2.5, 5.5),
        endSize: 0.4,
        maxLife: h.randRange(0.45, 0.85),
        color: h.rand() > 0.5 ? color : color2,
        shape: 'star',
        drag: 0.98,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const radius = Number(params.radius);
    const pts = Math.round(Number(params.points));
    const tilt = Number(params.tilt);
    const color = String(params.color);
    const color2 = String(params.color2);

    const openScale = h.easeOutBack(Math.min(1, t * 4.5));
    const fade = t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2;
    const r = radius * openScale;
    const rot1 = state.age * 1.15;
    const rot2 = -state.age * 1.6;

    ctx.save();
    ctx.translate(state.x, state.y);
    ctx.scale(1, tilt);
    ctx.globalCompositeOperation = 'lighter';

    // Ambient center glow
    h.drawGlow(ctx, 0, 0, r * 1.15, color, fade * 0.42);

    // Outer double ring + rune tick marks
    ctx.save();
    ctx.rotate(rot1);
    ctx.strokeStyle = h.rgba(color, 0.9 * fade);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.4;
    ctx.strokeStyle = h.rgba(color2, 0.7 * fade);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
    ctx.stroke();

    const ticks = 24;
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * Math.PI * 2;
      const inner = i % 2 === 0 ? r * 0.84 : r * 0.89;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }

    // Polygon 1
    ctx.strokeStyle = h.rgba(color, 0.85 * fade);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const px = Math.cos(a) * r * 0.82;
      const py = Math.sin(a) * r * 0.82;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Counter-rotating inner sigil + star polygon 2
    ctx.save();
    ctx.rotate(rot2);
    ctx.strokeStyle = h.rgba(color2, 0.88 * fade);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2 + Math.PI / pts;
      const px = Math.cos(a) * r * 0.82;
      const py = Math.sin(a) * r * 0.82;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Vertex nodes
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const nx = Math.cos(a) * r * 0.82;
      const ny = Math.sin(a) * r * 0.82;
      ctx.fillStyle = h.rgba('#ffffff', 0.9 * fade);
      ctx.beginPath();
      ctx.arc(nx, ny, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Inner core circle
    ctx.strokeStyle = h.rgba('#ffffff', 0.7 * fade);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    h.drawParticles(ctx, state.particles);
  },
};

export const poisonCloud: CanvasEffectDef = {
  id: 'poison-cloud',
  name: 'Toxic Poison Cloud',
  nameVi: 'Đám Mây Khí Độc',
  description: 'Khí độc lan tỏa cuồn cuộn kèm bong bóng axit nổi vỡ và bào tử phát sáng ma mị.',
  category: 'magic',
  genres: ['RPG', 'MOBA', 'Fantasy', 'Action'],
  renderer: 'canvas2d',
  defaultDuration: 1.5,
  estimatedKB: 1.7,
  params: [
    { key: 'color', label: 'Venom Glow', type: 'color', default: '#84cc16' },
    { key: 'color2', label: 'Toxic Mist', type: 'color', default: '#4d7c0f' },
    { key: 'radius', label: 'Cloud Radius', type: 'number', default: 95, min: 45, max: 180, step: 5, unit: 'px' },
    { key: 'density', label: 'Cloud Density', type: 'number', default: 28, min: 10, max: 60, step: 2 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.3, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Acid Lime', params: { color: '#84cc16', color2: '#3f6212' } },
    { name: 'Venom Purple', params: { color: '#c084fc', color2: '#581c87' } },
    { name: 'Shadow Fog', params: { color: '#64748b', color2: '#0f172a' } },
  ],
  init(state, params, h) {
    const count = Math.round(Number(params.density) * h.qualityScale);
    const radius = Number(params.radius);
    const color = String(params.color);
    const color2 = String(params.color2);

    // Billowing toxic fumes
    for (let i = 0; i < count; i++) {
      const a = h.randRange(0, Math.PI * 2);
      const dist = h.randRange(0, radius * 0.5);
      const spd = h.randRange(25, 95);
      h.spawn({
        x: state.x + Math.cos(a) * dist,
        y: state.y + Math.sin(a) * dist * 0.65,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.6 - h.randRange(15, 45),
        size: h.randRange(20, 40),
        endSize: h.randRange(48, 76),
        alpha: 0.62,
        maxLife: h.randRange(0.75, 1.45),
        color: i % 3 === 0 ? color : color2,
        shape: 'smoke',
        drag: 0.94,
        additive: false,
      });
    }

    // Popping toxic bubbles (ring shape)
    const bubbles = Math.max(6, Math.round(count * 0.55));
    for (let i = 0; i < bubbles; i++) {
      const ox = h.randRange(-radius * 0.85, radius * 0.85);
      const oy = h.randRange(-radius * 0.4, radius * 0.5);
      h.spawn({
        x: state.x + ox,
        y: state.y + oy,
        vx: h.randRange(-14, 14),
        vy: -h.randRange(35, 95),
        size: h.randRange(4, 11),
        endSize: h.randRange(10, 18),
        alpha: 0.9,
        maxLife: h.randRange(0.45, 1.15),
        color,
        shape: 'ring',
        drag: 0.98,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const radius = Number(params.radius);
    const color = String(params.color);
    const env = Math.sin(Math.min(1, t) * Math.PI);
    h.drawGlow(ctx, state.x, state.y, radius * 1.1, color, env * 0.42);
    h.drawParticles(ctx, state.particles);
  },
};

export const magicEffects: CanvasEffectDef[] = [
  frostShatter,
  healAura,
  magicCircle,
  poisonCloud,
];
