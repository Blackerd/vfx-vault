import type { CanvasEffectDef } from '../types.js';

export const coinBurst: CanvasEffectDef = {
  id: 'coin-burst',
  name: 'Coin Fountain & HUD Magnet',
  nameVi: 'Tung Xu & Hút Về HUD',
  description: 'Đồng xu vàng xoay 3D lấp lánh bật tung lên rồi (tùy chọn) uốn cong hút thẳng về thanh tài nguyên HUD.',
  category: 'rewards',
  genres: ['Casual', 'EdTech', 'Gacha', 'RPG', 'UI'],
  renderer: 'canvas2d',
  defaultDuration: 1.25,
  estimatedKB: 1.8,
  params: [
    { key: 'color', label: 'Coin Color', type: 'color', default: '#facc15' },
    { key: 'count', label: 'Coin Count', type: 'number', default: 18, min: 5, max: 45, step: 1 },
    { key: 'coinSize', label: 'Coin Size', type: 'number', default: 11, min: 6, max: 20, step: 1, unit: 'px' },
    { key: 'magnetToHud', label: 'Magnet To Top-Right', type: 'boolean', default: true },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Gold Magnet', params: { color: '#facc15', magnetToHud: true, count: 18 } },
    { name: 'Gem Fountain', params: { color: '#38bdf8', magnetToHud: false, count: 24 } },
    { name: 'Ruby Jackpot', params: { color: '#fb7185', magnetToHud: true, count: 30, coinSize: 13 } },
  ],
  init(state, params, h) {
    const count = Math.round(Number(params.count) * h.qualityScale);
    const size = Number(params.coinSize);
    const color = String(params.color);

    for (let i = 0; i < count; i++) {
      const a = h.randRange(-Math.PI * 0.88, -Math.PI * 0.12);
      const spd = h.randRange(180, 390);
      h.spawn({
        x: state.x + h.randRange(-12, 12),
        y: state.y + h.randRange(-10, 10),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size,
        endSize: size * 0.85,
        alpha: 1,
        maxLife: h.randRange(0.85, 1.25),
        color,
        shape: 'coin',
        drag: 0.97,
        gravity: params.magnetToHud ? 460 : 720,
        additive: false,
        custom1: h.randRange(0, Math.PI * 2),
        custom2: h.randRange(0.28, 0.48), // magnet start time
      });
    }

    // Burst sparkles
    const sparks = Math.round(14 * h.qualityScale);
    for (let i = 0; i < sparks; i++) {
      const a = h.randRange(0, Math.PI * 2);
      const spd = h.randRange(60, 180);
      h.spawn({
        x: state.x,
        y: state.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(3, 6),
        endSize: 0.5,
        maxLife: h.randRange(0.3, 0.6),
        color: '#fef9c3',
        shape: 'star',
        drag: 0.92,
        additive: true,
      });
    }
  },
  update(state, dt, params) {
    if (!params.magnetToHud) return;
    const tx = state.width - 56;
    const ty = 48;
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      if (p.shape !== 'coin') continue;
      if (p.life > p.custom2) {
        p.gravity = 0;
        const dx = tx - p.x;
        const dy = ty - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 18) {
          p.life = p.maxLife;
        } else {
          const pull = 16;
          p.vx += (dx * pull - p.vx * 4.5) * dt;
          p.vy += (dy * pull - p.vy * 4.5) * dt;
        }
      }
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const color = String(params.color);
    if (t < 0.28) {
      const ft = t / 0.28;
      h.drawGlow(ctx, state.x, state.y, h.lerp(18, 86, h.easeOutCubic(ft)), color, (1 - ft) * 0.8);
    }
    if (params.magnetToHud && t > 0.35) {
      const tx = state.width - 56;
      const ty = 48;
      const pulse = Math.sin(t * Math.PI);
      h.drawGlow(ctx, tx, ty, 34, color, pulse * 0.5);
    }
    h.drawParticles(ctx, state.particles);
  },
};

export const confettiCelebration: CanvasEffectDef = {
  id: 'confetti-celebration',
  name: 'Victory Confetti Cannon',
  nameVi: 'Pháo Giấy Chiến Thắng',
  description: 'Pháo giấy nhiều màu bay bồng bềnh theo vật lý sức cản không khí, lật xoay 3D sống động cho màn thắng cuộc.',
  category: 'rewards',
  genres: ['Casual', 'EdTech', 'Puzzle', 'UI', 'Gacha'],
  renderer: 'canvas2d',
  defaultDuration: 1.75,
  estimatedKB: 1.5,
  params: [
    { key: 'count', label: 'Piece Count', type: 'number', default: 56, min: 16, max: 120, step: 4 },
    { key: 'spread', label: 'Spread Power', type: 'number', default: 1.0, min: 0.4, max: 2.0, step: 0.1 },
    { key: 'gravity', label: 'Gravity', type: 'number', default: 360, min: 120, max: 700, step: 20 },
    { key: 'palette', label: 'Color Theme', type: 'select', default: 'party', options: [
      { label: 'Party Rainbow', value: 'party' },
      { label: 'Royal Gold', value: 'gold' },
      { label: 'Pastel Pop', value: 'pastel' },
    ] },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.0, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Party Rainbow', params: { palette: 'party', count: 64 } },
    { name: 'VIP Gold', params: { palette: 'gold', count: 52 } },
    { name: 'EdTech Pastel', params: { palette: 'pastel', count: 48 } },
  ],
  init(state, params, h) {
    const count = Math.round(Number(params.count) * h.qualityScale);
    const spread = Number(params.spread);
    const grav = Number(params.gravity);
    const theme = String(params.palette);

    const palettes: Record<string, string[]> = {
      party: ['#f43f5e', '#fb923c', '#facc15', '#34d399', '#38bdf8', '#a855f7'],
      gold: ['#fef08a', '#facc15', '#f59e0b', '#ffffff', '#fbbf24'],
      pastel: ['#f9a8d4', '#93c5fd', '#86efac', '#fde68a', '#c4b5fd'],
    };
    const colors = palettes[theme] ?? palettes.party;

    for (let i = 0; i < count; i++) {
      const a = h.randRange(-Math.PI * 0.92, -Math.PI * 0.08);
      const spd = h.randRange(210, 560) * spread;
      h.spawn({
        x: state.x + h.randRange(-14, 14),
        y: state.y + h.randRange(-10, 10),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        size: h.randRange(4.5, 8.5),
        endSize: h.randRange(3.5, 6.5),
        alpha: 1,
        rot: h.randRange(0, Math.PI * 2),
        vrot: h.randRange(-10, 10),
        maxLife: h.randRange(1.0, 1.75),
        color: h.pick(colors),
        shape: i % 8 === 0 ? 'star' : 'confetti',
        drag: 0.945,
        gravity: grav,
        additive: false,
        custom1: h.randRange(0, Math.PI * 2),
      });
    }
  },
  render(ctx, state, _params, h) {
    h.drawParticles(ctx, state.particles);
  },
};

export const gachaReveal: CanvasEffectDef = {
  id: 'gacha-reveal',
  name: 'Gacha / Chest Legendary Reveal',
  nameVi: 'Mở Rương / Gacha SSR',
  description: 'Tia sáng mặt trời xoay tròn (god-rays), chớp bùng nổ chói lòa và sao hiếm tỏa ra khi mở rương / quay tướng.',
  category: 'rewards',
  genres: ['Gacha', 'RPG', 'Casual', 'UI'],
  renderer: 'canvas2d',
  defaultDuration: 1.65,
  estimatedKB: 2.0,
  params: [
    { key: 'color', label: 'Rarity Color', type: 'color', default: '#f59e0b' },
    { key: 'color2', label: 'Highlight', type: 'color', default: '#fef08a' },
    { key: 'rays', label: 'Light Rays', type: 'number', default: 12, min: 4, max: 20, step: 2 },
    { key: 'scale', label: 'Radius Scale', type: 'number', default: 1.0, min: 0.5, max: 1.8, step: 0.1 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.0, step: 0.1, unit: 'x' },
    { key: 'screenShake', label: 'Reveal Shake', type: 'boolean', default: true },
  ],
  variants: [
    { name: 'SSR Legendary Gold', params: { color: '#f59e0b', color2: '#fef08a', rays: 12 } },
    { name: 'SR Epic Violet', params: { color: '#a855f7', color2: '#f0abfc', rays: 10 } },
    { name: 'UR Mythic Crimson', params: { color: '#f43f5e', color2: '#fde047', rays: 16, scale: 1.2 } },
    { name: 'Rare Sapphire', params: { color: '#38bdf8', color2: '#e0f2fe', rays: 8 } },
  ],
  init(state, params, h) {
    const color = String(params.color);
    const color2 = String(params.color2);
    const scale = Number(params.scale);

    if (params.screenShake) {
      h.shake(8, 0.22);
      h.flash(color2, 0.35, 0.18);
    }

    const stars = Math.round(34 * h.qualityScale);
    for (let i = 0; i < stars; i++) {
      const a = h.randRange(0, Math.PI * 2);
      const spd = h.randRange(80, 320) * scale;
      h.spawn({
        x: state.x,
        y: state.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: h.randRange(4, 11) * scale,
        endSize: 0.5,
        rot: h.randRange(0, Math.PI),
        vrot: h.randRange(-4, 4),
        maxLife: h.randRange(0.55, 1.35),
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? color2 : color,
        shape: 'star',
        drag: 0.94,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const rays = Math.round(Number(params.rays));
    const scale = Number(params.scale);
    const color = String(params.color);
    const color2 = String(params.color2);

    const intro = h.easeOutBack(Math.min(1, t * 4));
    const fade = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    const maxR = 175 * scale * intro;

    ctx.save();
    ctx.translate(state.x, state.y);
    ctx.globalCompositeOperation = 'lighter';

    // Volumetric rotating god-rays
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2 + state.age * 0.65;
      const spread = (Math.PI / rays) * (i % 2 === 0 ? 0.52 : 0.3);
      const len = maxR * (i % 2 === 0 ? 1.0 : 0.76);
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, len);
      grad.addColorStop(0, h.rgba(color2, 0.7 * fade));
      grad.addColorStop(0.45, h.rgba(color, 0.34 * fade));
      grad.addColorStop(1, h.rgba(color, 0));

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, len, a - spread, a + spread);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Expanding rarity shockwave rings
    if (t < 0.55) {
      const rt = t / 0.55;
      h.drawRing(ctx, state.x, state.y, h.lerp(10, 155 * scale, h.easeOutCubic(rt)), (1 - rt) * 5, color2, (1 - rt) * 0.9);
      h.drawRing(ctx, state.x, state.y, h.lerp(6, 110 * scale, h.easeOutQuad(rt)), (1 - rt) * 3, '#ffffff', (1 - rt) * 0.7);
    }

    // Center dazzling flare
    h.drawGlow(ctx, state.x, state.y, 110 * scale * (0.7 + 0.3 * fade), color, fade * 0.85);
    h.drawGlow(ctx, state.x, state.y, 56 * scale * fade, '#ffffff', fade * 0.95);

    h.drawParticles(ctx, state.particles);
  },
};

export const levelUp: CanvasEffectDef = {
  id: 'level-up',
  name: 'Level Up Fanfare',
  nameVi: 'Thăng Cấp (Level Up)',
  description: 'Cột sáng vàng vươn lên trời, vòng hào quang kép, sao lấp lánh và dòng chữ bật nảy đầy hứng khởi.',
  category: 'rewards',
  genres: ['RPG', 'EdTech', 'Casual', 'Action', 'UI'],
  renderer: 'canvas2d',
  defaultDuration: 1.55,
  estimatedKB: 2.0,
  params: [
    { key: 'text', label: 'Banner Text', type: 'text', default: 'LEVEL UP!' },
    { key: 'color', label: 'Primary Gold', type: 'color', default: '#facc15' },
    { key: 'color2', label: 'Accent Glow', type: 'color', default: '#38bdf8' },
    { key: 'scale', label: 'Scale', type: 'number', default: 1.0, min: 0.5, max: 1.8, step: 0.1 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.0, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Classic Level Up', params: { text: 'LEVEL UP!', color: '#facc15', color2: '#f97316' } },
    { name: 'Rank Up Cyber', params: { text: 'RANK UP!', color: '#38bdf8', color2: '#a855f7' } },
    { name: 'Perfect Clear', params: { text: 'EXCELLENT!', color: '#34d399', color2: '#fef08a' } },
  ],
  init(state, params, h) {
    const color = String(params.color);
    const color2 = String(params.color2);
    const scale = Number(params.scale);
    h.flash(color, 0.22, 0.14);

    const count = Math.round(32 * h.qualityScale);
    for (let i = 0; i < count; i++) {
      const ox = h.randRange(-65, 65) * scale;
      h.spawn({
        x: state.x + ox,
        y: state.y + h.randRange(25, 65) * scale,
        vx: ox * 0.65,
        vy: -h.randRange(110, 290) * scale,
        size: h.randRange(3.5, 8.5) * scale,
        endSize: 0.5,
        maxLife: h.randRange(0.55, 1.25),
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? color : color2,
        shape: i % 2 === 0 ? 'star' : 'spark',
        drag: 0.96,
        additive: true,
      });
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const scale = Number(params.scale);
    const color = String(params.color);
    const color2 = String(params.color2);
    const text = String(params.text || 'LEVEL UP!');

    const pillarEnv = Math.sin(Math.min(1, t * 1.15) * Math.PI);
    const pillarW = 120 * scale * h.easeOutCubic(Math.min(1, t * 3.5));

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Ascending light beam pillar
    if (pillarEnv > 0.01) {
      const grad = ctx.createLinearGradient(state.x, state.y + 80 * scale, state.x, state.y - 160 * scale);
      grad.addColorStop(0, h.rgba(color, 0));
      grad.addColorStop(0.25, h.rgba(color, 0.45 * pillarEnv));
      grad.addColorStop(0.7, h.rgba(color2, 0.25 * pillarEnv));
      grad.addColorStop(1, h.rgba(color2, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(state.x - pillarW * 0.5, state.y - 160 * scale, pillarW, 240 * scale);
    }

    // Two ascending glowing rings
    for (let i = 0; i < 2; i++) {
      const rt = h.clamp((t - i * 0.14) / 0.72, 0, 1);
      if (rt > 0 && rt < 1) {
        const ry = h.lerp(state.y + 55 * scale, state.y - 95 * scale, h.easeOutCubic(rt));
        const rx = h.lerp(42, 108, rt) * scale;
        ctx.strokeStyle = h.rgba(i === 0 ? color : '#ffffff', (1 - rt) * 0.9);
        ctx.lineWidth = (1 - rt) * 4.5;
        ctx.beginPath();
        ctx.ellipse(state.x, ry, rx, rx * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    h.drawParticles(ctx, state.particles);

    // Bouncy glowing LEVEL UP text
    const textScale = h.easeOutBack(Math.min(1, t * 4.2)) * scale;
    const textAlpha = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;
    const textY = state.y - 18 * scale - h.easeOutCubic(t) * 34 * scale;

    if (textAlpha > 0.01) {
      ctx.save();
      ctx.translate(state.x, textY);
      ctx.scale(textScale, textScale);
      ctx.globalAlpha = h.clamp(textAlpha, 0, 1);
      ctx.font = '900 32px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.shadowColor = color;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(10,10,16,0.85)';
      ctx.strokeText(text, 0, 0);

      const tg = ctx.createLinearGradient(0, -16, 0, 16);
      tg.addColorStop(0, '#ffffff');
      tg.addColorStop(0.5, color);
      tg.addColorStop(1, color2);
      ctx.fillStyle = tg;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }
  },
};

export const floatingDamage: CanvasEffectDef = {
  id: 'floating-damage',
  name: 'Floating Combat / Score Number',
  nameVi: 'Số Sát Thương / Điểm Bật Nảy',
  description: 'Hiển thị số sát thương, chí mạng hoặc điểm thưởng với hiệu ứng bật nảy đàn hồi (spring pop) cực đã mắt.',
  category: 'rewards',
  genres: ['RPG', 'Action', 'Casual', 'EdTech', 'UI'],
  renderer: 'canvas2d',
  defaultDuration: 0.95,
  estimatedKB: 1.4,
  params: [
    { key: 'text', label: 'Display Text', type: 'text', default: '-9,999!' },
    { key: 'color', label: 'Text Color', type: 'color', default: '#facc15' },
    { key: 'fontSize', label: 'Font Size', type: 'number', default: 36, min: 18, max: 64, step: 2, unit: 'px' },
    { key: 'isCrit', label: 'Crit Starburst', type: 'boolean', default: true },
    { key: 'speed', label: 'Speed', type: 'number', default: 1, min: 0.4, max: 2.0, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Crit Hit', params: { text: 'CRIT -4,280!', color: '#facc15', fontSize: 38, isCrit: true } },
    { name: 'Score +100', params: { text: '+100 XP', color: '#34d399', fontSize: 30, isCrit: false } },
    { name: 'Combo x12', params: { text: 'COMBO x12', color: '#38bdf8', fontSize: 34, isCrit: true } },
    { name: 'Miss / Block', params: { text: 'BLOCKED', color: '#cbd5e1', fontSize: 26, isCrit: false } },
  ],
  init(state, params, h) {
    state.data.driftX = h.randRange(-32, 32);
    state.data.tilt = h.randRange(-0.12, 0.12);
    if (params.isCrit) {
      const color = String(params.color);
      for (let i = 0; i < Math.round(10 * h.qualityScale); i++) {
        const a = h.randRange(0, Math.PI * 2);
        const spd = h.randRange(90, 210);
        h.spawn({
          x: state.x,
          y: state.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: h.randRange(3, 6),
          endSize: 0.5,
          maxLife: h.randRange(0.25, 0.48),
          color,
          shape: 'star',
          drag: 0.9,
          additive: true,
        });
      }
    }
  },
  render(ctx, state, params, h) {
    const t = state.progress;
    const text = String(params.text || '-999');
    const color = String(params.color);
    const fontSize = Number(params.fontSize);

    // Pop up in an arc then gently float and fade
    const px = state.x + state.data.driftX * h.easeOutQuad(t);
    const py = state.y - h.easeOutCubic(t) * 86 + Math.pow(t, 2) * 18;
    const popScale = t < 0.22 ? h.easeOutBack(t / 0.22) * (params.isCrit ? 1.25 : 1.05) : h.lerp(params.isCrit ? 1.25 : 1.05, 0.92, (t - 0.22) / 0.78);
    const alpha = t < 0.65 ? 1 : 1 - (t - 0.65) / 0.35;

    if (params.isCrit && t < 0.35) {
      const bt = t / 0.35;
      h.drawGlow(ctx, px, py, fontSize * 1.6 * (1 - bt * 0.4), color, (1 - bt) * 0.7);
    }

    h.drawParticles(ctx, state.particles);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(state.data.tilt * (1 - t));
    ctx.scale(popScale, popScale);
    ctx.globalAlpha = h.clamp(alpha, 0, 1);
    ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.lineWidth = Math.max(4, fontSize * 0.16);
    ctx.strokeStyle = 'rgba(0,0,0,0.88)';
    ctx.lineJoin = 'round';
    ctx.strokeText(text, 0, 0);

    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  },
};

export const rewardEffects: CanvasEffectDef[] = [
  coinBurst,
  confettiCelebration,
  gachaReveal,
  levelUp,
  floatingDamage,
];
