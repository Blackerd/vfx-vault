import type { CanvasEffectDef } from '../types.js';

export const sakuraPetals: CanvasEffectDef = {
  id: 'sakura-petals',
  name: 'Falling Sakura / Leaves',
  nameVi: 'Cánh Hoa Anh Đào / Lá Rơi',
  description: 'Hiệu ứng môi trường liên tục: cánh hoa bay theo luồng gió hình sin và lật cánh 3D nhẹ nhàng khắp khung cảnh.',
  category: 'environment',
  genres: ['Fantasy', 'RPG', 'Casual', 'EdTech', 'UI'],
  renderer: 'canvas2d',
  continuous: true,
  loopable: true,
  defaultDuration: 3.0,
  estimatedKB: 1.4,
  params: [
    { key: 'color', label: 'Petal Color', type: 'color', default: '#f9a8d4' },
    { key: 'color2', label: 'Accent Tint', type: 'color', default: '#fce7f3' },
    { key: 'rate', label: 'Spawn Rate', type: 'number', default: 14, min: 3, max: 40, step: 1 },
    { key: 'wind', label: 'Wind Speed', type: 'number', default: 55, min: -120, max: 140, step: 5 },
    { key: 'size', label: 'Petal Size', type: 'number', default: 9, min: 4, max: 18, step: 1, unit: 'px' },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.0, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Sakura Pink', params: { color: '#f9a8d4', color2: '#fce7f3', wind: 55, size: 9 } },
    { name: 'Autumn Maple', params: { color: '#fb923c', color2: '#ef4444', wind: 75, size: 11 } },
    { name: 'Winter Snow', params: { color: '#e0f2fe', color2: '#ffffff', wind: 25, size: 5 } },
  ],
  init(state, params, h) {
    state.data.emitTimer = 0;
    const color = String(params.color);
    const color2 = String(params.color2);
    const sz = Number(params.size);
    const wind = Number(params.wind);
    // Pre-populate scene immediately
    const initial = Math.round(18 * h.qualityScale);
    for (let i = 0; i < initial; i++) {
      h.spawn({
        x: h.randRange(0, state.width),
        y: h.randRange(0, state.height),
        vx: wind + h.randRange(-25, 25),
        vy: h.randRange(35, 85),
        size: h.randRange(sz * 0.7, sz * 1.25),
        endSize: sz * 0.75,
        alpha: h.randRange(0.7, 1.0),
        rot: h.randRange(0, Math.PI * 2),
        vrot: h.randRange(-2.5, 2.5),
        maxLife: h.randRange(3.2, 5.5),
        color: i % 2 === 0 ? color : color2,
        shape: 'petal',
        drag: 1,
        additive: false,
        custom1: h.randRange(0, Math.PI * 2),
      });
    }
  },
  update(state, dt, params, h) {
    const rate = Math.max(1, Number(params.rate) * h.qualityScale);
    const wind = Number(params.wind);
    const sz = Number(params.size);
    const color = String(params.color);
    const color2 = String(params.color2);

    state.data.emitTimer += dt;
    const interval = 1 / rate;
    while (state.data.emitTimer >= interval) {
      state.data.emitTimer -= interval;
      h.spawn({
        x: h.randRange(-60, state.width + 60),
        y: -20,
        vx: wind + h.randRange(-22, 22),
        vy: h.randRange(40, 92),
        size: h.randRange(sz * 0.7, sz * 1.25),
        endSize: sz * 0.75,
        alpha: h.randRange(0.75, 1.0),
        rot: h.randRange(0, Math.PI * 2),
        vrot: h.randRange(-2.8, 2.8),
        maxLife: h.randRange(4.0, 6.5),
        color: h.rand() > 0.45 ? color : color2,
        shape: 'petal',
        drag: 1,
        additive: false,
        custom1: h.randRange(0, Math.PI * 2),
      });
    }

    // Gentle sinusoidal breeze
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      p.x += Math.sin(state.age * 2.1 + p.custom1) * 26 * dt;
    }
  },
  render(ctx, state, _params, h) {
    h.drawParticles(ctx, state.particles);
  },
};

export const firefliesAmbient: CanvasEffectDef = {
  id: 'fireflies-ambient',
  name: 'Mystic Fireflies & Mana Dust',
  nameVi: 'Đom Đóm & Bụi Ma Thuật',
  description: 'Các đốm sáng đom đóm thở nhịp nhàng và trôi lơ lửng tự nhiên, tạo chiều sâu cho cảnh rừng đêm hoặc menu game.',
  category: 'environment',
  genres: ['Fantasy', 'RPG', 'Casual', 'UI'],
  renderer: 'canvas2d',
  continuous: true,
  loopable: true,
  defaultDuration: 3.0,
  estimatedKB: 1.4,
  params: [
    { key: 'color', label: 'Glow Color', type: 'color', default: '#fde047' },
    { key: 'color2', label: 'Secondary Orb', type: 'color', default: '#34d399' },
    { key: 'count', label: 'Orb Density', type: 'number', default: 28, min: 8, max: 70, step: 2 },
    { key: 'size', label: 'Glow Size', type: 'number', default: 10, min: 4, max: 22, step: 1, unit: 'px' },
    { key: 'speed', label: 'Drift Speed', type: 'number', default: 1, min: 0.3, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Forest Fireflies', params: { color: '#fde047', color2: '#86efac', count: 28 } },
    { name: 'Arcane Spores', params: { color: '#38bdf8', color2: '#c084fc', count: 34 } },
    { name: 'Ember Ash', params: { color: '#fb923c', color2: '#ef4444', count: 32, size: 8 } },
  ],
  init(state, params, h) {
    const target = Math.round(Number(params.count) * h.qualityScale);
    const sz = Number(params.size);
    const color = String(params.color);
    const color2 = String(params.color2);
    for (let i = 0; i < target; i++) {
      h.spawn({
        x: h.randRange(0, state.width),
        y: h.randRange(0, state.height),
        vx: h.randRange(-18, 18),
        vy: h.randRange(-26, -6),
        size: h.randRange(sz * 0.6, sz * 1.3),
        endSize: sz * 0.6,
        alpha: 0.9,
        maxLife: h.randRange(2.8, 5.8),
        color: i % 3 === 0 ? color2 : color,
        shape: 'glow',
        drag: 1,
        additive: true,
        custom1: h.randRange(0, Math.PI * 2),
        custom2: h.randRange(1.5, 4.0),
      });
    }
  },
  update(state, dt, params, h) {
    const target = Math.round(Number(params.count) * h.qualityScale);
    const sz = Number(params.size);
    const color = String(params.color);
    const color2 = String(params.color2);

    while (state.particles.length < target) {
      h.spawn({
        x: h.randRange(0, state.width),
        y: h.randRange(state.height * 0.2, state.height + 20),
        vx: h.randRange(-18, 18),
        vy: h.randRange(-26, -8),
        size: h.randRange(sz * 0.6, sz * 1.3),
        endSize: sz * 0.6,
        alpha: 0.9,
        maxLife: h.randRange(3.0, 6.0),
        color: h.rand() > 0.35 ? color : color2,
        shape: 'glow',
        drag: 1,
        additive: true,
        custom1: h.randRange(0, Math.PI * 2),
        custom2: h.randRange(1.5, 4.0),
      });
    }

    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      p.vx += Math.cos(state.age * 1.4 + p.custom1) * 22 * dt;
      p.vy += Math.sin(state.age * 1.1 + p.custom1) * 14 * dt;
      p.vx = h.clamp(p.vx, -36, 36);
      p.vy = h.clamp(p.vy, -36, 20);
      // Organic breathing pulse
      const env = Math.sin((p.life / p.maxLife) * Math.PI);
      const pulse = 0.45 + 0.55 * Math.sin(state.age * p.custom2 + p.custom1);
      p.alpha = env * pulse;
    }
  },
  render(ctx, state, _params, h) {
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      h.drawGlow(ctx, p.x, p.y, p.size * 2.2, p.color, p.alpha);
    }
  },
};

export const weatherRain: CanvasEffectDef = {
  id: 'weather-rain',
  name: 'Stylized Storm Rain & Ripples',
  nameVi: 'Mưa Bão & Gợn Nước Mặt Đất',
  description: 'Hạt mưa chéo tạo vệt mượt mà kết hợp vòng nước bắn tung tóe khi chạm đất cho khung cảnh kịch tính.',
  category: 'environment',
  genres: ['Action', 'RPG', 'Sci-Fi', 'Fantasy'],
  renderer: 'canvas2d',
  continuous: true,
  loopable: true,
  defaultDuration: 2.0,
  estimatedKB: 1.5,
  params: [
    { key: 'color', label: 'Rain Tint', type: 'color', default: '#93c5fd' },
    { key: 'intensity', label: 'Rain Density', type: 'number', default: 55, min: 15, max: 110, step: 5 },
    { key: 'slant', label: 'Wind Slant', type: 'number', default: -130, min: -280, max: 280, step: 10 },
    { key: 'speed', label: 'Fall Speed', type: 'number', default: 1, min: 0.4, max: 2.0, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Midnight Storm', params: { color: '#93c5fd', intensity: 60, slant: -140 } },
    { name: 'Cyber Neon Rain', params: { color: '#38bdf8', intensity: 70, slant: -90 } },
    { name: 'Acid Drizzle', params: { color: '#86efac', intensity: 45, slant: -60 } },
  ],
  init(state, params, h) {
    state.data.emitTimer = 0;
    state.data.drops = [];
    const count = Math.round(Number(params.intensity) * h.qualityScale);
    const slant = Number(params.slant);
    for (let i = 0; i < count; i++) {
      state.data.drops.push({
        x: h.randRange(-100, state.width + 100),
        y: h.randRange(0, state.height),
        vy: h.randRange(560, 880),
        vx: slant,
        len: h.randRange(18, 36),
        groundY: h.randRange(state.height * 0.72, state.height * 0.96),
        alpha: h.randRange(0.28, 0.72),
      });
    }
  },
  update(state, dt, params, h) {
    const color = String(params.color);
    const slant = Number(params.slant);
    const drops: Array<{ x: number; y: number; vx: number; vy: number; len: number; groundY: number; alpha: number }> = state.data.drops;

    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      d.vx = slant;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y >= d.groundY) {
        // Spawn splash ripple
        if (h.rand() < 0.45) {
          h.spawn({
            x: d.x,
            y: d.groundY,
            vx: 0,
            vy: 0,
            size: 3,
            endSize: h.randRange(14, 24),
            alpha: 0.65,
            maxLife: 0.32,
            color,
            shape: 'ring',
            drag: 1,
            additive: true,
          });
        }
        d.x = h.randRange(-120, state.width + 120);
        d.y = h.randRange(-80, -10);
        d.groundY = h.randRange(state.height * 0.72, state.height * 0.96);
      }
    }
  },
  render(ctx, state, params, h) {
    const color = String(params.color);
    const drops: Array<{ x: number; y: number; vx: number; vy: number; len: number; groundY: number; alpha: number }> = state.data.drops;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      const mag = Math.hypot(d.vx, d.vy) || 1;
      const dx = (d.vx / mag) * d.len;
      const dy = (d.vy / mag) * d.len;
      ctx.strokeStyle = h.rgba(color, d.alpha);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - dx, d.y - dy);
      ctx.stroke();
    }
    ctx.restore();

    // Draw perspective-squashed ground ripples
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      const t = h.clamp(p.life / p.maxLife, 0, 1);
      const r = h.lerp(p.size, p.endSize, h.easeOutQuad(t));
      const alpha = (1 - t) * p.alpha;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = h.rgba(p.color, alpha);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, r, r * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  },
};

export const environmentEffects: CanvasEffectDef[] = [
  sakuraPetals,
  firefliesAmbient,
  weatherRain,
];
