import type { CanvasEffectDef } from '../types.js';

export const swordSlash: CanvasEffectDef = {
  id: 'sword-slash',
  name: 'Sword Slash Arc',
  nameVi: 'Chém Kiếm Năng Lượng',
  description: 'Lưỡi chém vòng cung sắc nét kèm lõi sáng trắng, vệt năng lượng và tia lửa văng theo hướng chém.',
  category: 'combat',
  genres: ['RPG', 'Action', 'MOBA', 'Fantasy'],
  renderer: 'canvas2d',
  defaultDuration: 0.48,
  estimatedKB: 1.8,
  params: [
    { key: 'color', label: 'Primary Color', type: 'color', default: '#38bdf8' },
    { key: 'color2', label: 'Outer Glow', type: 'color', default: '#6366f1' },
    { key: 'radius', label: 'Arc Radius', type: 'number', default: 115, min: 50, max: 220, step: 5, unit: 'px' },
    { key: 'thickness', label: 'Blade Width', type: 'number', default: 28, min: 8, max: 60, step: 2, unit: 'px' },
    { key: 'angle', label: 'Rotation', type: 'number', default: -25, min: -180, max: 180, step: 5, unit: '°' },
    { key: 'arcSpan', label: 'Sweep Angle', type: 'number', default: 165, min: 60, max: 260, step: 5, unit: '°' },
    { key: 'sparks', label: 'Spark Count', type: 'number', default: 22, min: 0, max: 60, step: 2 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.3, max: 2.5, step: 0.1, unit: 'x' },
    { key: 'screenShake', label: 'Screen Shake', type: 'boolean', default: true },
  ],
  variants: [
    { name: 'Cyber Cyan', params: { color: '#38bdf8', color2: '#6366f1', angle: -25 } },
    { name: 'Flame Cleave', params: { color: '#fb923c', color2: '#ef4444', angle: 20, thickness: 34 } },
    { name: 'Void Katana', params: { color: '#c084fc', color2: '#7c3aed', arcSpan: 200, thickness: 22 } },
    { name: 'Emerald Wind', params: { color: '#34d399', color2: '#059669', angle: -15 } },
  ],
  init(state, params, h) {
    const count = Math.round(Number(params.sparks) * h.qualityScale);
    const radius = Number(params.radius);
    const baseAngle = (Number(params.angle) * Math.PI) / 180;
    const span = (Number(params.arcSpan) * Math.PI) / 180;
    const startA = baseAngle - span * 0.5;
    const color = String(params.color);
    const color2 = String(params.color2);

    if (params.screenShake) h.shake(7, 0.14);

    for (let i = 0; i < count; i++) {
      const frac = i / Math.max(1, count - 1);
      const a = startA + frac * span + h.randRange(-0.12, 0.12);
      const r = radius + h.randRange(-14, 18);
      const tangent = a + Math.PI * 0.5;
      const spd = h.randRange(140, 380);
      h.spawn({
        x: state.x + Math.cos(a) * r,
        y: state.y + Math.sin(a) * r,
        vx: Math.cos(tangent) * spd + Math.cos(a) * h.randRange(40, 140),
        vy: Math.sin(tangent) * spd + Math.sin(a) * h.randRange(40, 140),
        size: h.randRange(2.5, 5.5),
        endSize: 0.4,
        life: 0,
        maxLife: h.randRange(0.2, 0.45),
        color: i % 3 === 0 ? '#ffffff' : color,
        color2,
        shape: 'spark',
        drag: 0.91,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const radius = Number(params.radius);
    const thickness = Number(params.thickness);
    const baseAngle = (Number(params.angle) * Math.PI) / 180;
    const span = (Number(params.arcSpan) * Math.PI) / 180;
    const color = String(params.color);
    const color2 = String(params.color2);

    const headProgress = h.easeOutExpo(Math.min(1, t * 2.1));
    const tailProgress = h.easeInQuad(Math.max(0, (t - 0.1) / 0.9));
    const fade = 1 - h.easeInQuad(t);

    if (fade > 0.01 && headProgress > tailProgress) {
      const startA = baseAngle - span * 0.5 + span * tailProgress;
      const endA = baseAngle - span * 0.5 + span * headProgress;
      const steps = 26;

      ctx.save();
      ctx.translate(state.x, state.y);
      ctx.globalCompositeOperation = 'lighter';

      // Build tapered crescent polygon
      const drawCrescent = (widthMult: number, fillStyle: string, alpha: number) => {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const a = h.lerp(startA, endA, u);
          const profile = Math.sin(u * Math.PI) * Math.pow(u, 0.35);
          const rOuter = radius + thickness * widthMult * profile * 0.72;
          const px = Math.cos(a) * rOuter;
          const py = Math.sin(a) * rOuter;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        for (let i = steps; i >= 0; i--) {
          const u = i / steps;
          const a = h.lerp(startA, endA, u);
          const profile = Math.sin(u * Math.PI) * Math.pow(u, 0.35);
          const rInner = radius - thickness * widthMult * profile * 0.45;
          ctx.lineTo(Math.cos(a) * rInner, Math.sin(a) * rInner);
        }
        ctx.closePath();
        ctx.fillStyle = h.rgba(fillStyle, alpha);
        ctx.fill();
      };

      // Outer energy halo
      drawCrescent(1.65, color2, fade * 0.38);
      // Main blade body
      drawCrescent(1.0, color, fade * 0.9);
      // Blazing white inner edge
      drawCrescent(0.45, '#ffffff', fade * 0.95);

      // Tip flare glow
      const tipX = Math.cos(endA) * radius;
      const tipY = Math.sin(endA) * radius;
      h.drawGlow(ctx, tipX, tipY, thickness * 1.9, color, fade * 0.85);
      ctx.restore();
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const hitImpact: CanvasEffectDef = {
  id: 'hit-impact',
  name: 'Hit Spark & Crit Impact',
  nameVi: 'Va Chạm & Đòn Chí Mạng',
  description: 'Tia sáng chữ thập sắc bén, vòng xung kích tốc độ cao và chùm tia lửa văng mạnh khi đánh trúng mục tiêu.',
  category: 'combat',
  genres: ['Action', 'RPG', 'MOBA', 'Sci-Fi'],
  renderer: 'canvas2d',
  defaultDuration: 0.42,
  estimatedKB: 1.5,
  params: [
    { key: 'color', label: 'Core Color', type: 'color', default: '#fde047' },
    { key: 'color2', label: 'Spark Trail', type: 'color', default: '#f97316' },
    { key: 'size', label: 'Impact Size', type: 'number', default: 76, min: 30, max: 160, step: 4, unit: 'px' },
    { key: 'sparks', label: 'Spark Count', type: 'number', default: 26, min: 6, max: 64, step: 2 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.3, max: 2.5, step: 0.1, unit: 'x' },
    { key: 'screenShake', label: 'Hit Shake', type: 'boolean', default: true },
  ],
  variants: [
    { name: 'Gold Crit', params: { color: '#fde047', color2: '#f97316', size: 84 } },
    { name: 'Steel Parry', params: { color: '#e0f2fe', color2: '#38bdf8', size: 70, sparks: 34 } },
    { name: 'Crimson Heavy', params: { color: '#fda4af', color2: '#ef4444', size: 96 } },
  ],
  init(state, params, h) {
    const count = Math.round(Number(params.sparks) * h.qualityScale);
    const size = Number(params.size);
    const color = String(params.color);
    const color2 = String(params.color2);
    state.data.starRot = h.randRange(0, Math.PI * 0.5);

    if (params.screenShake) {
      h.shake(9, 0.15);
      h.flash(color, 0.16, 0.08);
    }

    for (let i = 0; i < count; i++) {
      const a = h.randRange(0, Math.PI * 2);
      const spd = h.randRange(180, 560) * (size / 76);
      h.spawn({
        x: state.x,
        y: state.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(2.5, 5.5),
        endSize: 0.3,
        maxLife: h.randRange(0.16, 0.4),
        color: i % 4 === 0 ? '#ffffff' : color,
        color2,
        shape: 'spark',
        drag: 0.89,
        gravity: 160,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const size = Number(params.size);
    const color = String(params.color);
    const color2 = String(params.color2);

    // Expanding crisp shockwave ring
    const ringR = h.lerp(size * 0.12, size * 1.15, h.easeOutCubic(t));
    const ringAlpha = (1 - t) * 0.85;
    h.drawRing(ctx, state.x, state.y, ringR, Math.max(1, (1 - t) * 5.5), color, ringAlpha);

    // Sharp 4-point impact cross flash
    if (t < 0.55) {
      const ft = t / 0.55;
      const scale = h.easeOutExpo(Math.min(1, ft * 2.4)) * (1 - ft * 0.6);
      const alpha = 1 - h.easeInQuad(ft);
      h.drawGlow(ctx, state.x, state.y, size * 0.95 * (1 - ft * 0.4), color2, alpha * 0.75);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = h.rgba(color, alpha * 0.9);
      h.drawStar(ctx, state.x, state.y, 4, size * 1.05 * scale, size * 0.13 * scale, state.data.starRot);
      ctx.fill();

      ctx.fillStyle = h.rgba('#ffffff', alpha);
      h.drawStar(ctx, state.x, state.y, 4, size * 0.72 * scale, size * 0.08 * scale, state.data.starRot);
      ctx.fill();
      ctx.restore();
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const fireExplosion: CanvasEffectDef = {
  id: 'fire-explosion',
  name: 'Fireball Detonation',
  nameVi: 'Vụ Nổ Cầu Lửa',
  description: 'Vụ nổ nhiều lớp gồm chớp lõi nhiệt, vòng sóng xung kích, quả cầu lửa chuyển màu, khói và tàn lửa bay.',
  category: 'combat',
  genres: ['Action', 'RPG', 'MOBA', 'Sci-Fi', 'Fantasy'],
  renderer: 'canvas2d',
  defaultDuration: 1.05,
  estimatedKB: 2.1,
  params: [
    { key: 'color', label: 'Core Fire', type: 'color', default: '#fb923c' },
    { key: 'color2', label: 'Deep Flame', type: 'color', default: '#dc2626' },
    { key: 'smokeColor', label: 'Smoke Tint', type: 'color', default: '#3f3f46' },
    { key: 'scale', label: 'Blast Scale', type: 'number', default: 1.0, min: 0.4, max: 2.2, step: 0.1 },
    { key: 'intensity', label: 'Particles', type: 'number', default: 42, min: 15, max: 90, step: 3 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.3, max: 2.2, step: 0.1, unit: 'x' },
    { key: 'screenShake', label: 'Blast Shake', type: 'boolean', default: true },
  ],
  variants: [
    { name: 'Classic Fire', params: { color: '#fb923c', color2: '#dc2626', smokeColor: '#3f3f46' } },
    { name: 'Plasma Nova', params: { color: '#38bdf8', color2: '#2563eb', smokeColor: '#1e3a8a' } },
    { name: 'Arcane Void', params: { color: '#e879f9', color2: '#7e22ce', smokeColor: '#3b0764' } },
    { name: 'Acid Blast', params: { color: '#bef264', color2: '#16a34a', smokeColor: '#14532d' } },
  ],
  init(state, params, h) {
    const scale = Number(params.scale);
    const total = Math.round(Number(params.intensity) * h.qualityScale);
    const color = String(params.color);
    const color2 = String(params.color2);
    const smokeColor = String(params.smokeColor);

    if (params.screenShake) {
      h.shake(14 * scale, 0.28);
      h.flash(color, 0.25, 0.14);
    }

    // Smoke layer (non-additive, slower)
    const smokeCount = Math.max(6, Math.round(total * 0.32));
    for (let i = 0; i < smokeCount; i++) {
      const a = h.randRange(0, Math.PI * 2);
      const spd = h.randRange(35, 135) * scale;
      h.spawn({
        x: state.x + h.randRange(-14, 14) * scale,
        y: state.y + h.randRange(-14, 14) * scale,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 25 * scale,
        size: h.randRange(24, 46) * scale,
        endSize: h.randRange(52, 85) * scale,
        alpha: 0.65,
        maxLife: h.randRange(0.55, 1.05),
        color: smokeColor,
        shape: 'smoke',
        drag: 0.93,
        gravity: -25,
        additive: false,
      });
    }

    // Fireball puffs (additive, bright)
    const fireCount = Math.max(8, Math.round(total * 0.42));
    for (let i = 0; i < fireCount; i++) {
      const a = h.randRange(0, Math.PI * 2);
      const spd = h.randRange(50, 210) * scale;
      h.spawn({
        x: state.x + h.randRange(-10, 10) * scale,
        y: state.y + h.randRange(-10, 10) * scale,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(16, 36) * scale,
        endSize: 4 * scale,
        alpha: 0.95,
        maxLife: h.randRange(0.28, 0.62),
        color,
        color2,
        shape: 'glow',
        drag: 0.91,
        gravity: -40,
        additive: true,
      });
    }

    // High-speed embers / sparks
    const sparkCount = Math.max(10, Math.round(total * 0.55));
    for (let i = 0; i < sparkCount; i++) {
      const a = h.randRange(0, Math.PI * 2);
      const spd = h.randRange(160, 460) * scale;
      h.spawn({
        x: state.x,
        y: state.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 50,
        size: h.randRange(2.2, 4.8) * scale,
        endSize: 0.4,
        maxLife: h.randRange(0.35, 0.85),
        color: i % 3 === 0 ? '#fef08a' : color,
        color2,
        shape: 'spark',
        drag: 0.93,
        gravity: 280,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const scale = Number(params.scale);
    const color = String(params.color);
    const color2 = String(params.color2);

    // Expanding pressure shockwave
    if (t < 0.45) {
      const st = t / 0.45;
      const r = h.lerp(12, 138 * scale, h.easeOutCubic(st));
      h.drawRing(ctx, state.x, state.y, r, Math.max(1, (1 - st) * 7 * scale), color, (1 - st) * 0.9);
      h.drawRing(ctx, state.x, state.y, r * 0.78, Math.max(1, (1 - st) * 3), '#ffffff', (1 - st) * 0.65);
    }

    // Blazing core ignition flash
    if (t < 0.3) {
      const ct = t / 0.3;
      const r = h.lerp(18, 95 * scale, h.easeOutExpo(ct));
      h.drawGlow(ctx, state.x, state.y, r * 1.45, color2, (1 - ct) * 0.85);
      h.drawGlow(ctx, state.x, state.y, r * 0.9, '#ffffff', (1 - ct) * 0.95);
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const lightningBolt: CanvasEffectDef = {
  id: 'lightning-bolt',
  name: 'Chain Lightning Strike',
  nameVi: 'Tia Sét Giáng Xuống',
  description: 'Tia sét phân nhánh bằng thuật toán midpoint-displacement, nhấp nháy plasma kép và bắn tia điện tại điểm đánh.',
  category: 'combat',
  genres: ['RPG', 'MOBA', 'Fantasy', 'Action', 'Sci-Fi'],
  renderer: 'canvas2d',
  defaultDuration: 0.52,
  estimatedKB: 1.9,
  params: [
    { key: 'color', label: 'Electric Glow', type: 'color', default: '#38bdf8' },
    { key: 'coreColor', label: 'Core Bolt', type: 'color', default: '#f0f9ff' },
    { key: 'height', label: 'Bolt Length', type: 'number', default: 250, min: 100, max: 420, step: 10, unit: 'px' },
    { key: 'jaggedness', label: 'Jaggedness', type: 'number', default: 36, min: 10, max: 80, step: 2 },
    { key: 'branches', label: 'Fork Branches', type: 'number', default: 3, min: 0, max: 7, step: 1 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.3, max: 2.2, step: 0.1, unit: 'x' },
    { key: 'screenShake', label: 'Thunder Shake', type: 'boolean', default: true },
  ],
  variants: [
    { name: 'Storm Cyan', params: { color: '#38bdf8', coreColor: '#f0f9ff', branches: 3 } },
    { name: 'Zeus Gold', params: { color: '#facc15', coreColor: '#fefce8', branches: 4 } },
    { name: 'Dark Electro', params: { color: '#a855f7', coreColor: '#f3e8ff', jaggedness: 48 } },
    { name: 'Red Sith', params: { color: '#ef4444', coreColor: '#fee2e2', branches: 5 } },
  ],
  init(state, params, h) {
    const color = String(params.color);
    const height = Number(params.height);
    const jag = Number(params.jaggedness);
    const branchCount = Math.round(Number(params.branches));

    if (params.screenShake) {
      h.shake(10, 0.18);
      h.flash(color, 0.22, 0.1);
    }

    const buildPath = (x1: number, y1: number, x2: number, y2: number, disp: number, segs: number) => {
      const pts: [number, number][] = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const env = Math.sin(u * Math.PI);
        const ox = (h.rand() * 2 - 1) * disp * env;
        const oy = (h.rand() * 2 - 1) * disp * 0.28 * env;
        pts.push([h.lerp(x1, x2, u) + ox, h.lerp(y1, y2, u) + oy]);
      }
      return pts;
    };

    const startX = state.x + h.randRange(-35, 35);
    const startY = state.y - height;
    const mainPts = buildPath(startX, startY, state.x, state.y, jag, 14);
    const forks: [number, number][][] = [];

    for (let b = 0; b < branchCount; b++) {
      const anchor = mainPts[h.randInt(3, mainPts.length - 4)];
      const dir = h.rand() > 0.5 ? 1 : -1;
      const endX = anchor[0] + dir * h.randRange(40, 105);
      const endY = anchor[1] + h.randRange(40, 110);
      forks.push(buildPath(anchor[0], anchor[1], endX, endY, jag * 0.55, 6));
    }

    state.data.mainPts = mainPts;
    state.data.forks = forks;
    state.data.nextJitter = 0.06;

    // Ground electric sparks
    const sparkCount = Math.round(24 * h.qualityScale);
    for (let i = 0; i < sparkCount; i++) {
      const a = h.randRange(-Math.PI, 0);
      const spd = h.randRange(120, 360);
      h.spawn({
        x: state.x,
        y: state.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(2, 4.5),
        endSize: 0.3,
        maxLife: h.randRange(0.18, 0.44),
        color: i % 2 === 0 ? '#ffffff' : color,
        shape: 'spark',
        drag: 0.91,
        gravity: 320,
        additive: true,
      });
    }
  },
  update(state, _dt, params, h) {
    if (state.age >= state.data.nextJitter && state.progress < 0.7) {
      state.data.nextJitter += 0.065;
      const jag = Number(params.jaggedness) * 0.35;
      const pts: [number, number][] = state.data.mainPts;
      for (let i = 1; i < pts.length - 1; i++) {
        pts[i][0] += h.randRange(-jag, jag);
      }
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const color = String(params.color);
    const coreColor = String(params.coreColor);
    const flicker = t < 0.65 ? (Math.sin(t * 95) > -0.45 ? 1 : 0.35) : 1 - (t - 0.65) / 0.35;
    const alpha = h.clamp(flicker, 0, 1);

    const strokePoly = (pts: [number, number][], width: number, stroke: string) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    };

    if (alpha > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Main bolt 3-pass glow
      strokePoly(state.data.mainPts, 18 * alpha, h.rgba(color, 0.22 * alpha));
      strokePoly(state.data.mainPts, 7.5 * alpha, h.rgba(color, 0.78 * alpha));
      strokePoly(state.data.mainPts, 2.8 * alpha, h.rgba(coreColor, alpha));

      // Forks
      const forks: [number, number][][] = state.data.forks;
      for (let f = 0; f < forks.length; f++) {
        strokePoly(forks[f], 7 * alpha, h.rgba(color, 0.25 * alpha));
        strokePoly(forks[f], 2.4 * alpha, h.rgba(color, 0.8 * alpha));
        strokePoly(forks[f], 1.1 * alpha, h.rgba(coreColor, 0.9 * alpha));
      }
      ctx.restore();

      // Ground strike glow & ring
      h.drawGlow(ctx, state.x, state.y, 78 * (1 - t * 0.4), color, alpha * 0.9);
      h.drawRing(ctx, state.x, state.y, h.lerp(12, 85, h.easeOutCubic(t)), 3 * (1 - t), color, (1 - t) * 0.8);
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const laserBeam: CanvasEffectDef = {
  id: 'laser-beam',
  name: 'Energy Laser Beam',
  nameVi: 'Tia Laser Năng Lượng',
  description: 'Tụ năng lượng chớp nhoáng rồi bắn luồng tia laser cao áp kèm vòng năng lượng và tia lửa va chạm.',
  category: 'combat',
  genres: ['Sci-Fi', 'Action', 'MOBA', 'RPG'],
  renderer: 'canvas2d',
  defaultDuration: 0.85,
  estimatedKB: 1.9,
  params: [
    { key: 'color', label: 'Beam Color', type: 'color', default: '#f43f5e' },
    { key: 'coreColor', label: 'Core Color', type: 'color', default: '#fff1f2' },
    { key: 'length', label: 'Beam Length', type: 'number', default: 280, min: 120, max: 480, step: 10, unit: 'px' },
    { key: 'width', label: 'Beam Width', type: 'number', default: 26, min: 8, max: 60, step: 2, unit: 'px' },
    { key: 'angle', label: 'Direction', type: 'number', default: 0, min: -180, max: 180, step: 5, unit: '°' },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.3, max: 2.2, step: 0.1, unit: 'x' },
    { key: 'screenShake', label: 'Recoil Shake', type: 'boolean', default: true },
  ],
  variants: [
    { name: 'Crimson Rail', params: { color: '#f43f5e', coreColor: '#fff1f2', width: 26 } },
    { name: 'Hyper Kame', params: { color: '#38bdf8', coreColor: '#f0f9ff', width: 38, length: 320 } },
    { name: 'Emerald Ion', params: { color: '#22c55e', coreColor: '#f0fdf4', width: 20 } },
  ],
  init(state, params, h) {
    state.data.fired = false;
    state.data.emitTimer = 0;
    const color = String(params.color);
    // Charge-inward particles
    const chargeCount = Math.round(14 * h.qualityScale);
    for (let i = 0; i < chargeCount; i++) {
      const a = h.randRange(0, Math.PI * 2);
      const dist = h.randRange(35, 72);
      h.spawn({
        x: state.x + Math.cos(a) * dist,
        y: state.y + Math.sin(a) * dist,
        vx: -Math.cos(a) * (dist / 0.18),
        vy: -Math.sin(a) * (dist / 0.18),
        size: h.randRange(2.5, 4.5),
        endSize: 0.5,
        maxLife: 0.18,
        color,
        shape: 'glow',
        drag: 1,
        additive: true,
      });
    }
  },
  update(state, dt, params, h) {
    const t = state.progress;
    const rad = (Number(params.angle) * Math.PI) / 180;
    const len = Number(params.length);
    const color = String(params.color);

    if (t >= 0.2 && !state.data.fired) {
      state.data.fired = true;
      if (params.screenShake) h.shake(9, 0.26);
    }

    if (t >= 0.2 && t <= 0.78) {
      state.data.emitTimer += dt;
      if (state.data.emitTimer >= 0.025) {
        state.data.emitTimer = 0;
        const endX = state.x + Math.cos(rad) * len;
        const endY = state.y + Math.sin(rad) * len;
        const count = Math.max(1, Math.round(3 * h.qualityScale));
        for (let i = 0; i < count; i++) {
          const spread = rad + Math.PI + h.randRange(-1.1, 1.1);
          const spd = h.randRange(110, 320);
          h.spawn({
            x: endX,
            y: endY,
            vx: Math.cos(spread) * spd,
            vy: Math.sin(spread) * spd,
            size: h.randRange(2, 4.2),
            endSize: 0.3,
            maxLife: h.randRange(0.16, 0.32),
            color: i === 0 ? '#ffffff' : color,
            shape: 'spark',
            drag: 0.91,
            additive: true,
          });
        }
      }
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const rad = (Number(params.angle) * Math.PI) / 180;
    const len = Number(params.length);
    const width = Number(params.width);
    const color = String(params.color);
    const coreColor = String(params.coreColor);

    if (t < 0.2) {
      const ct = t / 0.2;
      h.drawGlow(ctx, state.x, state.y, h.lerp(12, width * 2.2, ct), color, ct);
      h.drawRing(ctx, state.x, state.y, h.lerp(56, 8, h.easeOutCubic(ct)), 2.5, color, ct * 0.9);
    } else {
      const bt = (t - 0.2) / 0.8;
      const env = bt < 0.12 ? h.easeOutExpo(bt / 0.12) : 1 - h.easeInQuad((bt - 0.12) / 0.88);
      const pulse = 1 + Math.sin(state.age * 70) * 0.12;
      const curW = width * env * pulse;

      if (curW > 0.5) {
        ctx.save();
        ctx.translate(state.x, state.y);
        ctx.rotate(rad);
        ctx.globalCompositeOperation = 'lighter';

        // Outer soft glow beam
        const gradOuter = ctx.createLinearGradient(0, -curW * 1.4, 0, curW * 1.4);
        gradOuter.addColorStop(0, h.rgba(color, 0));
        gradOuter.addColorStop(0.5, h.rgba(color, 0.55 * env));
        gradOuter.addColorStop(1, h.rgba(color, 0));
        ctx.fillStyle = gradOuter;
        ctx.fillRect(0, -curW * 1.4, len, curW * 2.8);

        // Solid vibrant beam body
        ctx.fillStyle = h.rgba(color, 0.9 * env);
        ctx.fillRect(0, -curW * 0.5, len, curW);

        // Hot white core
        ctx.fillStyle = h.rgba(coreColor, env);
        ctx.fillRect(0, -curW * 0.22, len, curW * 0.44);

        // Traveling muzzle energy rings
        for (let r = 0; r < 3; r++) {
          const offset = ((state.age * 380 + r * 95) % len);
          const ringAlpha = (1 - offset / len) * env * 0.8;
          ctx.strokeStyle = h.rgba(coreColor, ringAlpha);
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(offset, 0, curW * 0.22, curW * 0.85, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        const endX = state.x + Math.cos(rad) * len;
        const endY = state.y + Math.sin(rad) * len;
        h.drawGlow(ctx, state.x, state.y, curW * 2.3, color, env);
        h.drawGlow(ctx, endX, endY, curW * 2.7, color, env);
        h.drawGlow(ctx, endX, endY, curW * 1.2, '#ffffff', env);
      }
    }

    h.drawParticles(ctx, state.particles);
  },
};

export const combatEffects: CanvasEffectDef[] = [
  swordSlash,
  hitImpact,
  fireExplosion,
  lightningBolt,
  laserBeam,
];
