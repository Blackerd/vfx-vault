import type { SFXCategory, SFXPreset } from './sfx-types.js';

const semitone = (steps: number) => Math.pow(2, steps / 12);

// ==================== UI & FEEDBACK (6) ====================

export const uiClickSfx: SFXPreset = {
  id: 'ui-click',
  name: 'Tactile UI Button Click',
  nameVi: 'Nhấn Nút UI Mượt',
  description: 'Tiếng bấm nút gỗ/nhựa mềm gọn gàng cho menu game, nút chọn và thao tác chạm mobile.',
  category: 'ui',
  estimatedKB: 1.4,
  supportsCombo: true,
  params: [
    { key: 'pitch', label: 'Pitch', type: 'number', default: 1.0, min: 0.5, max: 2.0, step: 0.05, unit: 'x' },
    { key: 'crispness', label: 'Snap Crispness', type: 'number', default: 0.6, min: 0.1, max: 1.0, step: 0.05 },
    { key: 'duration', label: 'Length', type: 'number', default: 0.065, min: 0.025, max: 0.16, step: 0.005, unit: 's' },
  ],
  variants: [
    { name: 'Soft Pop', params: { pitch: 1.0, crispness: 0.55, duration: 0.065 } },
    { name: 'Wood Block', params: { pitch: 0.72, crispness: 0.4, duration: 0.08 } },
    { name: 'Cyber Tick', params: { pitch: 1.55, crispness: 0.9, duration: 0.045 } },
  ],
  buildLayers(p, comboStep = 0) {
    const m = Number(p.pitch) * semitone(comboStep * 1);
    const dur = Number(p.duration);
    const crisp = Number(p.crispness);
    return [
      { kind: 'osc', wave: 'triangle', freqStart: 780 * m, freqEnd: 310 * m, duration: dur, attack: 0.003, gain: 0.48 },
      { kind: 'noise', filterType: 'bandpass', filterStart: 3200 * m, filterEnd: 1400 * m, filterQ: 2.5, duration: dur * 0.55, attack: 0.002, gain: 0.25 * crisp },
    ];
  },
};

export const uiHoverSfx: SFXPreset = {
  id: 'ui-hover',
  name: 'Micro Hover Tick',
  nameVi: 'Di Chuột Lướt Menu',
  description: 'Âm thanh tick siêu nhẹ, êm tai khi lia chuột qua thẻ bài, nút menu hoặc ô chọn.',
  category: 'ui',
  estimatedKB: 1.2,
  supportsCombo: true,
  params: [
    { key: 'pitch', label: 'Pitch', type: 'number', default: 1.0, min: 0.5, max: 2.0, step: 0.05, unit: 'x' },
    { key: 'duration', label: 'Length', type: 'number', default: 0.032, min: 0.015, max: 0.08, step: 0.005, unit: 's' },
  ],
  variants: [
    { name: 'Glass Tick', params: { pitch: 1.25, duration: 0.028 } },
    { name: 'Warm Tap', params: { pitch: 0.85, duration: 0.04 } },
  ],
  buildLayers(p, comboStep = 0) {
    const m = Number(p.pitch) * semitone(comboStep * 0.5);
    return [
      { kind: 'osc', wave: 'sine', freqStart: 1250 * m, freqEnd: 880 * m, duration: Number(p.duration), attack: 0.002, gain: 0.24 },
    ];
  },
};

export const uiPopupSfx: SFXPreset = {
  id: 'ui-popup',
  name: 'Bouncy Popup Open',
  nameVi: 'Mở Cửa Sổ / Rương Popup',
  description: 'Tiếng bật mở nảy vui tai khi hiện hộp thoại thưởng, bảng kết quả hoặc thẻ bài mới.',
  category: 'ui',
  estimatedKB: 1.4,
  params: [
    { key: 'pitch', label: 'Pitch', type: 'number', default: 1.0, min: 0.5, max: 1.8, step: 0.05, unit: 'x' },
    { key: 'duration', label: 'Sweep Time', type: 'number', default: 0.16, min: 0.07, max: 0.35, step: 0.01, unit: 's' },
  ],
  variants: [
    { name: 'Open Up', params: { pitch: 1.0, duration: 0.16 } },
    { name: 'Quick Bubble', params: { pitch: 1.35, duration: 0.11 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const dur = Number(p.duration);
    return [
      { kind: 'osc', wave: 'sine', freqStart: 280 * m, freqEnd: 740 * m, duration: dur, attack: 0.008, gain: 0.42 },
      { kind: 'osc', wave: 'triangle', freqStart: 560 * m, freqEnd: 1120 * m, delay: dur * 0.35, duration: dur * 0.7, attack: 0.005, gain: 0.22 },
    ];
  },
};

export const answerCorrectSfx: SFXPreset = {
  id: 'answer-correct',
  name: 'Correct Answer Chime',
  nameVi: 'Trả Lời Đúng (EdTech / Quiz)',
  description: 'Hợp âm chuông tươi sáng leo nốt khi học sinh trả lời đúng hoặc hoàn thành câu đố.',
  category: 'feedback',
  estimatedKB: 1.5,
  supportsCombo: true,
  params: [
    { key: 'pitch', label: 'Pitch', type: 'number', default: 1.0, min: 0.6, max: 1.6, step: 0.05, unit: 'x' },
    { key: 'brightness', label: 'Harmonic Sparkle', type: 'number', default: 0.7, min: 0.1, max: 1.0, step: 0.05 },
    { key: 'tempo', label: 'Chime Speed', type: 'number', default: 1.0, min: 0.5, max: 1.8, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Classic Ding-Dong', params: { pitch: 1.0, brightness: 0.7, tempo: 1.0 } },
    { name: 'Cute Marimba', params: { pitch: 1.25, brightness: 0.45, tempo: 1.25 } },
    { name: 'Combo Streak', params: { pitch: 1.15, brightness: 0.95, tempo: 1.4 } },
  ],
  buildLayers(p, comboStep = 0) {
    const m = Number(p.pitch) * semitone(comboStep * 1);
    const step = 0.075 / Number(p.tempo);
    const bright = Number(p.brightness);
    return [
      { kind: 'notes', wave: 'triangle', notes: [523.25 * m, 659.25 * m, 1046.5 * m], stepSec: step, noteDuration: 0.28, gain: 0.42 },
      { kind: 'notes', wave: 'sine', notes: [1046.5 * m, 1318.5 * m, 2093 * m], stepSec: step, noteDuration: 0.22, delay: 0.01, gain: 0.2 * bright },
    ];
  },
};

export const answerWrongSfx: SFXPreset = {
  id: 'answer-wrong',
  name: 'Wrong Answer Soft Buzz',
  nameVi: 'Trả Lời Sai / Báo Lỗi Nhẹ',
  description: 'Hai nốt trầm đi xuống thân thiện (không chói tai) báo chọn sai hoặc hành động bị khóa.',
  category: 'feedback',
  estimatedKB: 1.4,
  params: [
    { key: 'pitch', label: 'Pitch', type: 'number', default: 1.0, min: 0.6, max: 1.6, step: 0.05, unit: 'x' },
    { key: 'harshness', label: 'Buzz Edge', type: 'number', default: 0.45, min: 0.1, max: 1.0, step: 0.05 },
  ],
  variants: [
    { name: 'Friendly Oops', params: { pitch: 1.0, harshness: 0.35 } },
    { name: 'Arcade Buzz', params: { pitch: 0.85, harshness: 0.85 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const h = Number(p.harshness);
    return [
      { kind: 'osc', wave: 'sawtooth', freqStart: 240 * m, freqEnd: 195 * m, duration: 0.13, attack: 0.008, gain: 0.32 * h, filterType: 'lowpass', filterStart: 900, filterEnd: 420 },
      { kind: 'osc', wave: 'triangle', freqStart: 220 * m, freqEnd: 165 * m, delay: 0.11, duration: 0.2, attack: 0.008, gain: 0.44 },
    ];
  },
};

export const tilePopSfx: SFXPreset = {
  id: 'tile-pop',
  name: 'Match-3 / Bubble Pop',
  nameVi: 'Nổ Ô Puzzle / Bong Bóng',
  description: 'Tiếng nổ "bụp" tròn trịa kèm leo cao độ cực mượt khi ăn chuỗi Match-3 hoặc Puzzle.',
  category: 'feedback',
  estimatedKB: 1.3,
  supportsCombo: true,
  params: [
    { key: 'pitch', label: 'Base Pitch', type: 'number', default: 1.0, min: 0.5, max: 2.0, step: 0.05, unit: 'x' },
    { key: 'juiciness', label: 'Pop Sweep', type: 'number', default: 1.0, min: 0.4, max: 1.8, step: 0.1 },
  ],
  variants: [
    { name: 'Water Drop', params: { pitch: 1.0, juiciness: 1.0 } },
    { name: 'Crystal Gem', params: { pitch: 1.45, juiciness: 1.3 } },
  ],
  buildLayers(p, comboStep = 0) {
    const m = Number(p.pitch) * semitone(comboStep * 1.5);
    const j = Number(p.juiciness);
    return [
      { kind: 'osc', wave: 'sine', freqStart: 360 * m, freqEnd: (720 + 280 * j) * m, duration: 0.11, attack: 0.004, gain: 0.5 },
      { kind: 'osc', wave: 'triangle', freqStart: 920 * m, freqEnd: 1380 * m, delay: 0.02, duration: 0.08, attack: 0.003, gain: 0.2 },
    ];
  },
};

// ==================== REWARDS & GACHA (4) ====================

export const coinPickupSfx: SFXPreset = {
  id: 'coin-pickup',
  name: 'Coin / Gem Pickup Ping',
  nameVi: 'Nhặt Xu / Kim Cương (Leo Pitch)',
  description: 'Tiếng leng keng 2 nốt kinh điển, tự động tăng cao độ mỗi lần nhặt liên tiếp để tạo cảm giác gây nghiện.',
  category: 'rewards',
  estimatedKB: 1.4,
  supportsCombo: true,
  params: [
    { key: 'pitch', label: 'Base Pitch', type: 'number', default: 1.0, min: 0.6, max: 1.8, step: 0.05, unit: 'x' },
    { key: 'shimmer', label: 'Metallic Ring', type: 'number', default: 0.7, min: 0.1, max: 1.0, step: 0.05 },
    { key: 'decay', label: 'Ring Tail', type: 'number', default: 0.28, min: 0.12, max: 0.6, step: 0.02, unit: 's' },
  ],
  variants: [
    { name: 'Gold Coin', params: { pitch: 1.0, shimmer: 0.7, decay: 0.28 } },
    { name: 'Crystal Gem', params: { pitch: 1.35, shimmer: 0.95, decay: 0.36 } },
    { name: 'Heavy Token', params: { pitch: 0.75, shimmer: 0.5, decay: 0.22 } },
  ],
  buildLayers(p, comboStep = 0) {
    const m = Number(p.pitch) * semitone(comboStep * 1);
    const decay = Number(p.decay);
    const shim = Number(p.shimmer);
    return [
      { kind: 'notes', wave: 'sine', notes: [987.77 * m, 1318.51 * m], stepSec: 0.055, noteDuration: decay, gain: 0.44 },
      { kind: 'notes', wave: 'triangle', notes: [1975.5 * m, 2637.0 * m], stepSec: 0.055, noteDuration: decay * 0.7, delay: 0.005, gain: 0.18 * shim },
    ];
  },
};

export const confettiPopSfx: SFXPreset = {
  id: 'confetti-pop',
  name: 'Party Confetti Cannon',
  nameVi: 'Nổ Pháo Giấy Chúc Mừng',
  description: 'Tiếng "bộp" mở pháo giấy giòn tan nối tiếp bởi chùm nốt ăn mừng rực rỡ.',
  category: 'rewards',
  estimatedKB: 1.5,
  params: [
    { key: 'pitch', label: 'Pitch', type: 'number', default: 1.0, min: 0.7, max: 1.5, step: 0.05, unit: 'x' },
    { key: 'popForce', label: 'Pop Punch', type: 'number', default: 0.85, min: 0.3, max: 1.2, step: 0.05 },
  ],
  variants: [
    { name: 'Party Pop', params: { pitch: 1.0, popForce: 0.9 } },
    { name: 'Mini Sparkle', params: { pitch: 1.25, popForce: 0.55 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const f = Number(p.popForce);
    return [
      { kind: 'osc', wave: 'sine', freqStart: 190 * m, freqEnd: 55 * m, duration: 0.12, attack: 0.003, gain: 0.55 * f },
      { kind: 'noise', filterType: 'bandpass', filterStart: 2800 * m, filterEnd: 900 * m, filterQ: 1.2, duration: 0.16, attack: 0.003, gain: 0.42 * f },
      { kind: 'notes', wave: 'triangle', notes: [659.25 * m, 783.99 * m, 1046.5 * m, 1318.5 * m], stepSec: 0.045, noteDuration: 0.25, delay: 0.04, gain: 0.26 },
    ];
  },
};

export const gachaSsrSfx: SFXPreset = {
  id: 'gacha-ssr',
  name: 'Gacha SSR / Chest Legendary',
  nameVi: 'Mở Rương / Quay Tướng SSR',
  description: 'Tiếng tụ sáng lấp lánh rồi vỡ òa bằng hợp âm trưởng 9 (Major 9th) sang trọng như game Gacha lớn.',
  category: 'rewards',
  estimatedKB: 1.8,
  params: [
    { key: 'pitch', label: 'Key Pitch', type: 'number', default: 1.0, min: 0.7, max: 1.4, step: 0.05, unit: 'x' },
    { key: 'tail', label: 'Resonance Tail', type: 'number', default: 0.75, min: 0.35, max: 1.25, step: 0.05, unit: 's' },
  ],
  variants: [
    { name: 'SSR Golden', params: { pitch: 1.0, tail: 0.85 } },
    { name: 'Mythic Epic', params: { pitch: 1.12, tail: 1.1 } },
    { name: 'Rare Chest', params: { pitch: 0.9, tail: 0.55 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const tail = Number(p.tail);
    return [
      { kind: 'noise', filterType: 'bandpass', filterStart: 800 * m, filterEnd: 4500 * m, filterQ: 2.2, duration: 0.22, attack: 0.02, gain: 0.25 },
      { kind: 'osc', wave: 'sine', freqStart: 140 * m, freqEnd: 52 * m, delay: 0.14, duration: 0.28, attack: 0.005, gain: 0.45 },
      { kind: 'notes', wave: 'triangle', notes: [523.25 * m, 659.25 * m, 783.99 * m, 987.77 * m, 1174.66 * m], stepSec: 0.05, noteDuration: tail, delay: 0.14, gain: 0.32 },
      { kind: 'notes', wave: 'sine', notes: [1046.5 * m, 1567.98 * m, 2093.0 * m], stepSec: 0.075, noteDuration: tail * 0.9, delay: 0.22, gain: 0.22, detune: 8 },
    ];
  },
};

export const levelUpFanfareSfx: SFXPreset = {
  id: 'level-up-fanfare',
  name: 'Level Up Victory Arpeggio',
  nameVi: 'Nhạc Thăng Cấp (Level Up)',
  description: 'Chuỗi hợp âm chiến thắng hào hùng tăng tốc mượt mà khi nhân vật lên cấp hoặc qua màn.',
  category: 'rewards',
  estimatedKB: 1.6,
  params: [
    { key: 'pitch', label: 'Key Pitch', type: 'number', default: 1.0, min: 0.7, max: 1.5, step: 0.05, unit: 'x' },
    { key: 'tempo', label: 'Speed', type: 'number', default: 1.0, min: 0.6, max: 1.6, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Heroic Brass', params: { pitch: 1.0, tempo: 1.0 } },
    { name: 'Bright Arcade', params: { pitch: 1.25, tempo: 1.3 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const step = 0.085 / Number(p.tempo);
    return [
      { kind: 'notes', wave: 'triangle', notes: [523.25 * m, 659.25 * m, 783.99 * m, 1046.5 * m], stepSec: step, noteDuration: 0.42, gain: 0.38 },
      { kind: 'notes', wave: 'sawtooth', notes: [261.63 * m, 329.63 * m, 392.0 * m, 523.25 * m], stepSec: step, noteDuration: 0.46, gain: 0.16, detune: 6 },
    ];
  },
};

// ==================== COMBAT & ACTION (6) ====================

export const swordWhooshSfx: SFXPreset = {
  id: 'sword-whoosh',
  name: 'Sword Slash Whoosh',
  nameVi: 'Tiếng Chém Kiếm Xé Gió',
  description: 'Tiếng gió quét sắc bén kết hợp âm kim loại ngân nhẹ cho đòn chém kiếm, dao găm hoặc lao lướt.',
  category: 'combat',
  estimatedKB: 1.5,
  supportsCombo: true,
  params: [
    { key: 'pitch', label: 'Blade Pitch', type: 'number', default: 1.0, min: 0.5, max: 1.8, step: 0.05, unit: 'x' },
    { key: 'duration', label: 'Swing Time', type: 'number', default: 0.22, min: 0.09, max: 0.45, step: 0.02, unit: 's' },
    { key: 'metal', label: 'Steel Ring', type: 'number', default: 0.55, min: 0.0, max: 1.0, step: 0.05 },
  ],
  variants: [
    { name: 'Katana Swift', params: { pitch: 1.25, duration: 0.16, metal: 0.75 } },
    { name: 'Greatsword Heavy', params: { pitch: 0.65, duration: 0.34, metal: 0.45 } },
    { name: 'Energy Blade', params: { pitch: 1.4, duration: 0.22, metal: 0.95 } },
  ],
  buildLayers(p, comboStep = 0) {
    const m = Number(p.pitch) * semitone(comboStep * 1);
    const dur = Number(p.duration);
    const metal = Number(p.metal);
    return [
      { kind: 'noise', filterType: 'bandpass', filterStart: 2400 * m, filterEnd: 380 * m, filterQ: 2.0, duration: dur, attack: 0.015, gain: 0.55 },
      { kind: 'osc', wave: 'triangle', freqStart: 920 * m, freqEnd: 240 * m, duration: dur * 0.85, attack: 0.008, gain: 0.26 * metal },
      { kind: 'osc', wave: 'sine', freqStart: 2400 * m, freqEnd: 1500 * m, duration: dur * 0.6, attack: 0.004, gain: 0.14 * metal },
    ];
  },
};

export const hitPunchSfx: SFXPreset = {
  id: 'hit-punch',
  name: 'Heavy Hit / Crit Impact',
  nameVi: 'Đòn Đánh Trúng / Chí Mạng',
  description: 'Cú đấm sub-bass nặng lực kèm âm nổ transient sắc gọn, tạo lực đánh cực "thấm" cho game hành động.',
  category: 'combat',
  estimatedKB: 1.5,
  supportsCombo: true,
  params: [
    { key: 'pitch', label: 'Impact Pitch', type: 'number', default: 1.0, min: 0.5, max: 1.8, step: 0.05, unit: 'x' },
    { key: 'punch', label: 'Sub Bass Weight', type: 'number', default: 0.9, min: 0.2, max: 1.2, step: 0.05 },
    { key: 'snap', label: 'Crack Snap', type: 'number', default: 0.75, min: 0.1, max: 1.2, step: 0.05 },
  ],
  variants: [
    { name: 'Crit Punch', params: { pitch: 1.0, punch: 1.0, snap: 0.9 } },
    { name: 'Light Slap', params: { pitch: 1.45, punch: 0.55, snap: 0.7 } },
    { name: 'Boss Slam', params: { pitch: 0.62, punch: 1.2, snap: 0.8 } },
  ],
  buildLayers(p, comboStep = 0) {
    const m = Number(p.pitch) * semitone(comboStep * 0.6);
    const punch = Number(p.punch);
    const snap = Number(p.snap);
    return [
      { kind: 'osc', wave: 'sine', freqStart: 190 * m, freqEnd: 38 * m, duration: 0.16, attack: 0.003, gain: 0.68 * punch },
      { kind: 'noise', filterType: 'bandpass', filterStart: 3400 * m, filterEnd: 650 * m, filterQ: 1.4, duration: 0.09, attack: 0.002, gain: 0.45 * snap },
      { kind: 'osc', wave: 'square', freqStart: 420 * m, freqEnd: 90 * m, duration: 0.06, attack: 0.002, gain: 0.2 * snap, filterType: 'lowpass', filterStart: 1800, filterEnd: 300 },
    ];
  },
};

export const explosionBoomSfx: SFXPreset = {
  id: 'explosion-boom',
  name: 'Fireball Explosion Boom',
  nameVi: 'Tiếng Vụ Nổ Cầu Lửa',
  description: 'Cú nổ trầm sâu rung chuyển kèm đuôi lửa rền low-pass dài cho bom, cầu lửa và phá hủy.',
  category: 'combat',
  estimatedKB: 1.6,
  params: [
    { key: 'pitch', label: 'Blast Pitch', type: 'number', default: 1.0, min: 0.5, max: 1.6, step: 0.05, unit: 'x' },
    { key: 'duration', label: 'Rumble Tail', type: 'number', default: 0.68, min: 0.25, max: 1.3, step: 0.05, unit: 's' },
    { key: 'intensity', label: 'Power', type: 'number', default: 0.95, min: 0.4, max: 1.2, step: 0.05 },
  ],
  variants: [
    { name: 'Grenade Blast', params: { pitch: 1.0, duration: 0.65, intensity: 0.95 } },
    { name: 'Mega Nuke', params: { pitch: 0.6, duration: 1.15, intensity: 1.15 } },
    { name: 'Firecracker', params: { pitch: 1.5, duration: 0.3, intensity: 0.75 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const dur = Number(p.duration);
    const pwr = Number(p.intensity);
    return [
      { kind: 'osc', wave: 'sine', freqStart: 130 * m, freqEnd: 28 * m, duration: dur * 0.62, attack: 0.004, gain: 0.7 * pwr },
      { kind: 'noise', filterType: 'lowpass', filterStart: 1400 * m, filterEnd: 95 * m, filterQ: 1.1, duration: dur, attack: 0.006, gain: 0.65 * pwr },
      { kind: 'noise', filterType: 'bandpass', filterStart: 2800 * m, filterEnd: 420 * m, filterQ: 1.5, duration: dur * 0.25, attack: 0.003, gain: 0.35 * pwr },
    ];
  },
};

export const lightningZapSfx: SFXPreset = {
  id: 'lightning-zap',
  name: 'Electric Lightning Zap',
  nameVi: 'Tia Sét Giật Cao Áp',
  description: 'Tiếng phóng điện nổ lách tách tần số cao nối với sấm rền ngắn đầy uy lực.',
  category: 'combat',
  estimatedKB: 1.5,
  params: [
    { key: 'pitch', label: 'Voltage Pitch', type: 'number', default: 1.0, min: 0.5, max: 1.8, step: 0.05, unit: 'x' },
    { key: 'duration', label: 'Zap Length', type: 'number', default: 0.34, min: 0.14, max: 0.7, step: 0.02, unit: 's' },
  ],
  variants: [
    { name: 'Thunderbolt', params: { pitch: 1.0, duration: 0.38 } },
    { name: 'Taser Spark', params: { pitch: 1.55, duration: 0.18 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const dur = Number(p.duration);
    return [
      { kind: 'noise', filterType: 'highpass', filterStart: 3200 * m, filterEnd: 1100 * m, filterQ: 3.0, duration: dur * 0.7, attack: 0.003, gain: 0.45 },
      { kind: 'osc', wave: 'sawtooth', freqStart: 1600 * m, freqEnd: 120 * m, duration: dur * 0.55, attack: 0.003, gain: 0.34, filterType: 'bandpass', filterStart: 2400 * m, filterEnd: 500 * m, filterQ: 4.0 },
      { kind: 'osc', wave: 'sine', freqStart: 150 * m, freqEnd: 42 * m, delay: 0.02, duration: dur, attack: 0.005, gain: 0.42 },
    ];
  },
};

export const laserPewSfx: SFXPreset = {
  id: 'laser-pew',
  name: 'Sci-Fi Laser Beam',
  nameVi: 'Bắn Tia Laser Sci-Fi',
  description: 'Tiếng bắn tia năng lượng hạ cao độ cực nhanh đặc trưng của game Sci-Fi và bắn tàu không gian.',
  category: 'combat',
  estimatedKB: 1.4,
  supportsCombo: true,
  params: [
    { key: 'pitch', label: 'Laser Pitch', type: 'number', default: 1.0, min: 0.5, max: 1.8, step: 0.05, unit: 'x' },
    { key: 'duration', label: 'Beam Length', type: 'number', default: 0.28, min: 0.1, max: 0.65, step: 0.02, unit: 's' },
  ],
  variants: [
    { name: 'Blaster Pew', params: { pitch: 1.25, duration: 0.18 } },
    { name: 'Hyper Cannon', params: { pitch: 0.72, duration: 0.52 } },
  ],
  buildLayers(p, comboStep = 0) {
    const m = Number(p.pitch) * semitone(comboStep * 0.7);
    const dur = Number(p.duration);
    return [
      { kind: 'osc', wave: 'sawtooth', freqStart: 1550 * m, freqEnd: 190 * m, duration: dur, attack: 0.004, gain: 0.36, filterType: 'lowpass', filterStart: 3800 * m, filterEnd: 620 * m, filterQ: 3.5 },
      { kind: 'osc', wave: 'sine', freqStart: 2200 * m, freqEnd: 340 * m, duration: dur * 0.85, attack: 0.003, gain: 0.3 },
    ];
  },
};

export const shieldActivateSfx: SFXPreset = {
  id: 'shield-activate',
  name: 'Energy Shield Activate',
  nameVi: 'Kích Hoạt Khiên Năng Lượng',
  description: 'Âm cộng hưởng công nghệ cao ngân lên êm dịu khi bật khiên bảo vệ hoặc trường lực.',
  category: 'combat',
  estimatedKB: 1.5,
  params: [
    { key: 'pitch', label: 'Pitch', type: 'number', default: 1.0, min: 0.6, max: 1.6, step: 0.05, unit: 'x' },
    { key: 'duration', label: 'Swell Time', type: 'number', default: 0.48, min: 0.2, max: 0.9, step: 0.04, unit: 's' },
  ],
  variants: [
    { name: 'Aegis Sci-Fi', params: { pitch: 1.0, duration: 0.48 } },
    { name: 'Holy Barrier', params: { pitch: 1.3, duration: 0.6 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const dur = Number(p.duration);
    return [
      { kind: 'osc', wave: 'sine', freqStart: 220 * m, freqEnd: 440 * m, duration: dur, attack: 0.06, gain: 0.36 },
      { kind: 'osc', wave: 'triangle', freqStart: 330 * m, freqEnd: 659.25 * m, duration: dur, attack: 0.08, gain: 0.28, detune: 10 },
      { kind: 'osc', wave: 'sine', freqStart: 880 * m, freqEnd: 1318.5 * m, delay: 0.06, duration: dur * 0.75, attack: 0.05, gain: 0.15 },
    ];
  },
};

// ==================== MAGIC & ELEMENTAL (4) ====================

export const frostCrackSfx: SFXPreset = {
  id: 'frost-crack',
  name: 'Ice Crystal Shatter',
  nameVi: 'Vỡ Băng Pha Lê',
  description: 'Chùm âm pha lê cao vút lấp lánh kết hợp tiếng nứt sắc lạnh khi đóng băng hoặc vỡ tinh thể.',
  category: 'magic',
  estimatedKB: 1.5,
  params: [
    { key: 'pitch', label: 'Crystal Pitch', type: 'number', default: 1.0, min: 0.6, max: 1.6, step: 0.05, unit: 'x' },
    { key: 'shimmer', label: 'Ice Shimmer', type: 'number', default: 0.85, min: 0.2, max: 1.2, step: 0.05 },
  ],
  variants: [
    { name: 'Ice Shatter', params: { pitch: 1.0, shimmer: 0.85 } },
    { name: 'Glass Break', params: { pitch: 1.35, shimmer: 1.1 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const s = Number(p.shimmer);
    return [
      { kind: 'noise', filterType: 'highpass', filterStart: 4200 * m, filterEnd: 2400 * m, filterQ: 2.0, duration: 0.14, attack: 0.002, gain: 0.38 },
      { kind: 'notes', wave: 'sine', notes: [2637 * m, 3136 * m, 2349 * m, 3520 * m], stepSec: 0.025, noteDuration: 0.26, gain: 0.24 * s, detune: 14 },
      { kind: 'osc', wave: 'triangle', freqStart: 1480 * m, freqEnd: 620 * m, duration: 0.16, attack: 0.003, gain: 0.24 },
    ];
  },
};

export const healChimeSfx: SFXPreset = {
  id: 'heal-chime',
  name: 'Healing Harp Shimmer',
  nameVi: 'Hồi Máu / Buff Ánh Sáng',
  description: 'Tiếng đàn hạc ngũ cung ấm áp bay lên nhẹ nhàng khi hồi máu hoặc nhận bùa lợi.',
  category: 'magic',
  estimatedKB: 1.5,
  params: [
    { key: 'pitch', label: 'Pitch', type: 'number', default: 1.0, min: 0.7, max: 1.5, step: 0.05, unit: 'x' },
    { key: 'speed', label: 'Flow Speed', type: 'number', default: 1.0, min: 0.5, max: 1.6, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Emerald Heal', params: { pitch: 1.0, speed: 1.0 } },
    { name: 'Fairy Blessing', params: { pitch: 1.3, speed: 1.25 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const step = 0.065 / Number(p.speed);
    return [
      { kind: 'notes', wave: 'sine', notes: [523.25 * m, 587.33 * m, 659.25 * m, 783.99 * m, 1046.5 * m], stepSec: step, noteDuration: 0.45, gain: 0.34 },
      { kind: 'notes', wave: 'triangle', notes: [1046.5 * m, 1318.5 * m, 1567.98 * m], stepSec: step * 1.4, noteDuration: 0.4, delay: 0.06, gain: 0.16, detune: 6 },
    ];
  },
};

export const magicCastSfx: SFXPreset = {
  id: 'magic-cast',
  name: 'Arcane Spell Cast',
  nameVi: 'Thi Triển Ma Pháp / Cổ Ngữ',
  description: 'Luồng năng lượng xoáy lọc cộng hưởng kèm tiếng chuông ma thuật huyền bí.',
  category: 'magic',
  estimatedKB: 1.5,
  params: [
    { key: 'pitch', label: 'Pitch', type: 'number', default: 1.0, min: 0.6, max: 1.6, step: 0.05, unit: 'x' },
    { key: 'duration', label: 'Cast Time', type: 'number', default: 0.52, min: 0.22, max: 0.95, step: 0.04, unit: 's' },
  ],
  variants: [
    { name: 'Arcane Rune', params: { pitch: 1.0, duration: 0.52 } },
    { name: 'Dark Curse', params: { pitch: 0.65, duration: 0.68 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const dur = Number(p.duration);
    return [
      { kind: 'noise', filterType: 'bandpass', filterStart: 500 * m, filterEnd: 3200 * m, filterQ: 4.5, duration: dur, attack: 0.04, gain: 0.32 },
      { kind: 'osc', wave: 'sine', freqStart: 392 * m, freqEnd: 784 * m, duration: dur * 0.9, attack: 0.05, gain: 0.3 },
      { kind: 'osc', wave: 'triangle', freqStart: 587 * m, freqEnd: 1174 * m, delay: 0.08, duration: dur * 0.75, attack: 0.03, gain: 0.22, detune: 12 },
    ];
  },
};

export const portalHumSfx: SFXPreset = {
  id: 'portal-hum',
  name: 'Cosmic Vortex Swell',
  nameVi: 'Cổng Không Gian / Hư Không',
  description: 'Âm trầm vũ trụ ngân sâu hòa quyện hai sóng lệch tần (detune) cho cổng dịch chuyển hoặc boss xuất hiện.',
  category: 'magic',
  estimatedKB: 1.4,
  params: [
    { key: 'pitch', label: 'Depth', type: 'number', default: 1.0, min: 0.5, max: 1.6, step: 0.05, unit: 'x' },
    { key: 'duration', label: 'Swell Length', type: 'number', default: 0.85, min: 0.35, max: 1.5, step: 0.05, unit: 's' },
  ],
  variants: [
    { name: 'Deep Void', params: { pitch: 0.85, duration: 0.95 } },
    { name: 'Sci-Fi Warp', params: { pitch: 1.3, duration: 0.65 } },
  ],
  buildLayers(p) {
    const m = Number(p.pitch);
    const dur = Number(p.duration);
    return [
      { kind: 'osc', wave: 'sawtooth', freqStart: 110 * m, freqEnd: 165 * m, duration: dur, attack: 0.14, gain: 0.28, filterType: 'lowpass', filterStart: 280 * m, filterEnd: 1100 * m, filterQ: 3.0 },
      { kind: 'osc', wave: 'sine', freqStart: 165 * m, freqEnd: 247 * m, duration: dur, attack: 0.18, gain: 0.25, detune: 18 },
      { kind: 'noise', filterType: 'bandpass', filterStart: 320 * m, filterEnd: 1600 * m, filterQ: 3.5, duration: dur * 0.85, attack: 0.12, gain: 0.2 },
    ];
  },
};

export const ALL_SFX_PRESETS: SFXPreset[] = [
  // UI & Feedback
  uiClickSfx,
  uiHoverSfx,
  uiPopupSfx,
  answerCorrectSfx,
  answerWrongSfx,
  tilePopSfx,
  // Rewards
  coinPickupSfx,
  confettiPopSfx,
  gachaSsrSfx,
  levelUpFanfareSfx,
  // Combat
  swordWhooshSfx,
  hitPunchSfx,
  explosionBoomSfx,
  lightningZapSfx,
  laserPewSfx,
  shieldActivateSfx,
  // Magic
  frostCrackSfx,
  healChimeSfx,
  magicCastSfx,
  portalHumSfx,
];

export const SFX_BY_ID: Record<string, SFXPreset> = Object.fromEntries(
  ALL_SFX_PRESETS.map((s) => [s.id, s]),
);

export const SFX_CATEGORIES: Array<{ id: SFXCategory | 'all'; labelVi: string }> = [
  { id: 'all', labelVi: 'Tất cả (20)' },
  { id: 'ui', labelVi: 'UI & Menu' },
  { id: 'feedback', labelVi: 'Phản hồi / Quiz' },
  { id: 'rewards', labelVi: 'Thưởng / Gacha' },
  { id: 'combat', labelVi: 'Chiến đấu' },
  { id: 'magic', labelVi: 'Phép thuật' },
];

/**
 * Automatic VFX -> SFX pairing so firing any VFX in Studio or your game
 * immediately plays matching procedural sound with zero extra wiring!
 */
export const VFX_DEFAULT_SFX: Record<string, string> = {
  // Puzzle 2D
  'line-clear-sweep': 'laser-pew',
  'color-bomb-zap': 'lightning-zap',
  'ice-lock-break': 'frost-crack',
  'booster-rocket': 'sword-whoosh',
  'merge-fusion-burst': 'coin-pickup',
  'tile-hint-sparkle': 'heal-chime',
  'star-rating-burst': 'level-up-fanfare',
  // Combat & Action
  'sword-slash': 'sword-whoosh',
  'hit-impact': 'hit-punch',
  'fire-explosion': 'explosion-boom',
  'lightning-bolt': 'lightning-zap',
  'laser-beam': 'laser-pew',
  'frost-shatter': 'frost-crack',
  'heal-aura': 'heal-chime',
  'magic-circle': 'magic-cast',
  'poison-cloud': 'portal-hum',
  'arcane-portal': 'portal-hum',
  'energy-shield': 'shield-activate',
  'coin-burst': 'coin-pickup',
  'confetti-celebration': 'confetti-pop',
  'gacha-reveal': 'gacha-ssr',
  'level-up': 'level-up-fanfare',
  'floating-damage': 'hit-punch',
  'tap-ripple': 'ui-click',
  'tile-match': 'tile-pop',
  'answer-feedback': 'answer-correct',
  'sakura-petals': 'heal-chime',
  'fireflies-ambient': 'heal-chime',
  'weather-rain': 'portal-hum',
  'plasma-shockwave': 'explosion-boom',
};
