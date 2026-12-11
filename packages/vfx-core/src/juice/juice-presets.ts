import type { VFXParamSchema, VFXParamValues, VFXVariant } from '../types.js';

export type JuiceCategory = 'puzzle' | 'motion' | 'hud' | 'screen';

export interface JuicePreset {
  id: string;
  name: string;
  nameVi: string;
  description: string;
  category: JuiceCategory;
  estimatedKB: number;
  params: VFXParamSchema[];
  variants?: VFXVariant[];
}

export const JUICE_PRESETS: JuicePreset[] = [
  // ==================== 2D PUZZLE MOTIONS (8) ====================
  {
    id: 'puzzle-tile-swap',
    name: 'Match-3 Tile Swap & Invalid Bounce',
    nameVi: 'Đổi Ô Match-3 (Vòng Cung & Bật Lại)',
    description: 'Hoán đổi 2 ô theo quỹ đạo vòng cung mượt + nâng nhẹ lúc kéo, và hiệu ứng cụng bật trả về nếu nước đi không hợp lệ.',
    category: 'puzzle',
    estimatedKB: 1.4,
    params: [
      { key: 'duration', label: 'Swap Duration', type: 'number', default: 260, min: 120, max: 520, step: 20, unit: 'ms' },
      { key: 'arcLift', label: 'Arc Curve Lift', type: 'number', default: 16, min: 0, max: 36, step: 2, unit: 'px' },
      { key: 'liftScale', label: 'Lift Scale', type: 'number', default: 1.14, min: 1.0, max: 1.32, step: 0.02 },
      { key: 'color', label: 'Primary Tile', type: 'color', default: '#ec4899' },
      { key: 'color2', label: 'Secondary Tile', type: 'color', default: '#38bdf8' },
    ],
    variants: [
      { name: 'Candy Bouncy', params: { duration: 280, arcLift: 18, liftScale: 1.16, color: '#ec4899', color2: '#38bdf8' } },
      { name: 'Snappy Pro', params: { duration: 170, arcLift: 8, liftScale: 1.08, color: '#f59e0b', color2: '#22c55e' } },
      { name: 'Zen Smooth', params: { duration: 360, arcLift: 22, liftScale: 1.12, color: '#a855f7', color2: '#2dd4bf' } },
    ],
  },
  {
    id: 'puzzle-gravity-cascade',
    name: 'Gravity Drop & Landing Bounce',
    nameVi: 'Rơi Trọng Lực & Nảy Đáp Đất (Cascade)',
    description: 'Các ô mới rơi từ trên xuống lệch nhịp theo cột (stagger), chạm đất nén dẹt (squash) rồi bật nảy đàn hồi cực đã mắt.',
    category: 'puzzle',
    estimatedKB: 1.3,
    params: [
      { key: 'dropHeight', label: 'Drop Height', type: 'number', default: 165, min: 60, max: 280, step: 15, unit: 'px' },
      { key: 'duration', label: 'Fall + Bounce', type: 'number', default: 520, min: 240, max: 900, step: 20, unit: 'ms' },
      { key: 'staggerMs', label: 'Column Stagger', type: 'number', default: 55, min: 0, max: 140, step: 5, unit: 'ms' },
      { key: 'landSquash', label: 'Landing Squash', type: 'number', default: 1.2, min: 1.04, max: 1.4, step: 0.02 },
    ],
    variants: [
      { name: 'Juicy Gem Drop', params: { dropHeight: 175, duration: 520, staggerMs: 55, landSquash: 1.22 } },
      { name: 'Fast Arcade Fall', params: { dropHeight: 140, duration: 320, staggerMs: 28, landSquash: 1.14 } },
      { name: 'Heavy Jelly Plop', params: { dropHeight: 200, duration: 680, staggerMs: 70, landSquash: 1.34 } },
    ],
  },
  {
    id: 'puzzle-tile-merge',
    name: '2048 / Merge-2 Elastic Fusion',
    nameVi: 'Hợp Nhất Nâng Cấp Ô (2048 / Merge)',
    description: 'Hai ô giống nhau hút mạnh vào tâm, lóe vòng sáng hợp nhất và bung nảy vượt cỡ (overshoot) sang cấp cao hơn.',
    category: 'puzzle',
    estimatedKB: 1.3,
    params: [
      { key: 'pullMs', label: 'Pull-In Speed', type: 'number', default: 160, min: 80, max: 360, step: 20, unit: 'ms' },
      { key: 'popScale', label: 'Merge Pop', type: 'number', default: 1.34, min: 1.1, max: 1.6, step: 0.02 },
      { key: 'glowColor', label: 'Fusion Flash', type: 'color', default: '#facc15' },
    ],
    variants: [
      { name: '2048 Snappy', params: { pullMs: 140, popScale: 1.28, glowColor: '#facc15' } },
      { name: 'Magic Fusion', params: { pullMs: 220, popScale: 1.42, glowColor: '#c084fc' } },
      { name: 'Neon Merge', params: { pullMs: 160, popScale: 1.36, glowColor: '#38bdf8' } },
    ],
  },
  {
    id: 'puzzle-hint-wiggle',
    name: 'Smart Idle Hint Wiggle & Glow',
    nameVi: 'Gợi Ý Nước Đi Rung Lắc (Idle Hint)',
    description: 'Ô gợi ý định kỳ nhảy nhẹ, lắc lôi cuốn và phát vòng sáng dịu sau vài giây người chơi suy nghĩ — tự nhiên, không gây rối mắt.',
    category: 'puzzle',
    estimatedKB: 1.0,
    params: [
      { key: 'wiggleDeg', label: 'Wiggle Angle', type: 'number', default: 10, min: 3, max: 22, step: 1, unit: '°' },
      { key: 'hopPx', label: 'Hop Height', type: 'number', default: 8, min: 0, max: 20, step: 1, unit: 'px' },
      { key: 'cycleSec', label: 'Repeat Cycle', type: 'number', default: 2.2, min: 1.0, max: 4.5, step: 0.2, unit: 's' },
      { key: 'glowColor', label: 'Hint Halo', type: 'color', default: '#fde047' },
    ],
    variants: [
      { name: 'Friendly Hint', params: { wiggleDeg: 10, hopPx: 8, cycleSec: 2.2, glowColor: '#fde047' } },
      { name: 'Urgent Match', params: { wiggleDeg: 15, hopPx: 12, cycleSec: 1.3, glowColor: '#fb7185' } },
      { name: 'Subtle Shimmer', params: { wiggleDeg: 5, hopPx: 4, cycleSec: 2.8, glowColor: '#38bdf8' } },
    ],
  },
  {
    id: 'puzzle-drag-snap',
    name: 'Block Drag Lift & Magnetic Grid Snap',
    nameVi: 'Nhấc Khối & Hít Vào Ô Lưới (Drag & Snap)',
    description: 'Chuẩn game Block Blast / Tangram / Xếp hình: nhấc khối nổi bóng đổ, hiện bóng mờ vị trí hít rồi khóa chặt vào ô lưới cực gọn.',
    category: 'puzzle',
    estimatedKB: 1.4,
    params: [
      { key: 'liftScale', label: 'Drag Lift Scale', type: 'number', default: 1.14, min: 1.02, max: 1.3, step: 0.02 },
      { key: 'snapMs', label: 'Snap Time', type: 'number', default: 220, min: 80, max: 450, step: 20, unit: 'ms' },
      { key: 'tiltDeg', label: 'Drag Tilt', type: 'number', default: 6, min: 0, max: 16, step: 1, unit: '°' },
      { key: 'color', label: 'Block Color', type: 'color', default: '#6366f1' },
    ],
    variants: [
      { name: 'Block Blast Pop', params: { liftScale: 1.15, snapMs: 200, tiltDeg: 6, color: '#6366f1' } },
      { name: 'Wood Tangram', params: { liftScale: 1.08, snapMs: 160, tiltDeg: 3, color: '#d97706' } },
      { name: 'Neon Jigsaw', params: { liftScale: 1.2, snapMs: 260, tiltDeg: 9, color: '#ec4899' } },
    ],
  },
  {
    id: 'puzzle-invalid-shake',
    name: 'Invalid Move Reject Shake',
    nameVi: 'Lắc Ngang Từ Chối Nước Đi Sai',
    description: 'Rung lắc ngang giảm chấn kèm viền chớp đỏ ngắn cho game Wordle, Sudoku, Ô chữ hoặc đặt khối không vừa.',
    category: 'puzzle',
    estimatedKB: 0.9,
    params: [
      { key: 'amplitude', label: 'Shake Distance', type: 'number', default: 12, min: 4, max: 26, step: 1, unit: 'px' },
      { key: 'duration', label: 'Duration', type: 'number', default: 360, min: 160, max: 650, step: 20, unit: 'ms' },
      { key: 'flashColor', label: 'Error Border', type: 'color', default: '#ef4444' },
    ],
    variants: [
      { name: 'Wordle Classic', params: { amplitude: 11, duration: 360, flashColor: '#ef4444' } },
      { name: 'Subtle Nudge', params: { amplitude: 6, duration: 240, flashColor: '#f59e0b' } },
      { name: 'Hard Lock', params: { amplitude: 18, duration: 440, flashColor: '#e11d48' } },
    ],
  },
  {
    id: 'puzzle-board-wave',
    name: 'Radial Board Domino Ripple',
    nameVi: 'Sóng Lan Tỏa Toàn Bảng (Domino Wave)',
    description: 'Bấm vào bất kỳ ô nào để tạo làn sóng bật nảy & lóe sáng lan tỏa hình tròn khắp bảng — cực đã khi nổ bom hoặc qua màn!',
    category: 'puzzle',
    estimatedKB: 1.4,
    params: [
      { key: 'waveSpeedMs', label: 'Ring Delay', type: 'number', default: 65, min: 20, max: 140, step: 5, unit: 'ms' },
      { key: 'popScale', label: 'Wave Pop', type: 'number', default: 1.24, min: 1.06, max: 1.45, step: 0.02 },
      { key: 'liftPx', label: 'Wave Lift', type: 'number', default: 10, min: 0, max: 24, step: 1, unit: 'px' },
      { key: 'color', label: 'Ripple Flash', type: 'color', default: '#38bdf8' },
    ],
    variants: [
      { name: 'Water Ripple', params: { waveSpeedMs: 70, popScale: 1.22, liftPx: 10, color: '#38bdf8' } },
      { name: 'Bomb Shock', params: { waveSpeedMs: 40, popScale: 1.35, liftPx: 16, color: '#fb923c' } },
      { name: 'Victory Shimmer', params: { waveSpeedMs: 85, popScale: 1.2, liftPx: 8, color: '#facc15' } },
    ],
  },
  {
    id: 'puzzle-combo-banner',
    name: 'Juicy Combo Stamp Banner',
    nameVi: 'Biểu Ngữ Combo Bùng Nổ (Sweet! x5)',
    description: 'Chữ khen thưởng (NICE / SWEET / AMAZING / UNBELIEVABLE) đập mạnh vào màn hình theo độ đàn hồi xoay nhẹ rồi bay vút đi.',
    category: 'puzzle',
    estimatedKB: 1.2,
    params: [
      { key: 'popScale', label: 'Slam Overshoot', type: 'number', default: 1.32, min: 1.08, max: 1.65, step: 0.02 },
      { key: 'tiltDeg', label: 'Playful Tilt', type: 'number', default: -6, min: -16, max: 16, step: 1, unit: '°' },
      { key: 'duration', label: 'Hold & Exit', type: 'number', default: 950, min: 450, max: 1800, step: 50, unit: 'ms' },
      { key: 'color', label: 'Primary Color', type: 'color', default: '#facc15' },
    ],
    variants: [
      { name: 'Candy Gold', params: { popScale: 1.34, tiltDeg: -6, duration: 950, color: '#facc15' } },
      { name: 'Hyper Pink', params: { popScale: 1.44, tiltDeg: 7, duration: 850, color: '#f472b6' } },
      { name: 'Clean EdTech', params: { popScale: 1.18, tiltDeg: -2, duration: 1050, color: '#34d399' } },
    ],
  },

  // ==================== OBJECT MOTION & GAME FEEL (5) ====================
  {
    id: 'squash-stretch',
    name: 'Spring Squash & Stretch',
    nameVi: 'Nén & Kéo Giãn Đàn Hồi',
    description: 'Biến vật thể/nút bấm/nhân vật có độ đàn hồi như cao su khi chạm, nhảy hoặc tiếp đất — chìa khóa tạo cảm giác "nảy".',
    category: 'motion',
    estimatedKB: 0.9,
    params: [
      { key: 'squashX', label: 'Squash Width', type: 'number', default: 1.28, min: 1.05, max: 1.6, step: 0.02 },
      { key: 'squashY', label: 'Squash Height', type: 'number', default: 0.74, min: 0.45, max: 0.95, step: 0.02 },
      { key: 'duration', label: 'Duration', type: 'number', default: 420, min: 160, max: 900, step: 20, unit: 'ms' },
      { key: 'color', label: 'Accent Color', type: 'color', default: '#6366f1' },
    ],
    variants: [
      { name: 'Jelly Pop', params: { squashX: 1.32, squashY: 0.7, duration: 460, color: '#ec4899' } },
      { name: 'Snappy Button', params: { squashX: 1.16, squashY: 0.86, duration: 260, color: '#38bdf8' } },
      { name: 'Heavy Landing', params: { squashX: 1.44, squashY: 0.6, duration: 540, color: '#f59e0b' } },
    ],
  },
  {
    id: 'idle-breathing',
    name: 'Living Idle Breath & Float',
    nameVi: 'Nhịp Thở & Trôi Lơ Lửng (Idle)',
    description: 'Giúp nhân vật, rương báu, nút CTA hoặc thẻ bài luôn "thở" sống động thay vì đứng chết cứng trên màn hình.',
    category: 'motion',
    estimatedKB: 0.7,
    params: [
      { key: 'breathScale', label: 'Breath Scale', type: 'number', default: 0.05, min: 0.01, max: 0.14, step: 0.01 },
      { key: 'floatY', label: 'Float Amplitude', type: 'number', default: 10, min: 0, max: 28, step: 1, unit: 'px' },
      { key: 'tiltDeg', label: 'Sway Angle', type: 'number', default: 2.5, min: 0, max: 10, step: 0.5, unit: '°' },
      { key: 'period', label: 'Cycle Time', type: 'number', default: 2.4, min: 0.8, max: 5.0, step: 0.2, unit: 's' },
      { key: 'color', label: 'Aura Glow', type: 'color', default: '#34d399' },
    ],
    variants: [
      { name: 'Hero Idle', params: { breathScale: 0.04, floatY: 6, tiltDeg: 1.5, period: 2.2, color: '#34d399' } },
      { name: 'Floating Relic', params: { breathScale: 0.03, floatY: 16, tiltDeg: 3.5, period: 3.0, color: '#a855f7' } },
      { name: 'Excited CTA', params: { breathScale: 0.08, floatY: 5, tiltDeg: 2.0, period: 1.2, color: '#facc15' } },
    ],
  },
  {
    id: 'hit-stop-flash',
    name: 'Hit-Stop + White Flash + Knockback',
    nameVi: 'Khựng Khung Hình + Chớp Trắng + Giật Lùi',
    description: 'Bí kíp game hành động AAA (Hades, Hollow Knight): khựng nhẹ 40–70ms + chớp trắng + giật lùi khi trúng đòn chí mạng.',
    category: 'motion',
    estimatedKB: 1.2,
    params: [
      { key: 'hitStopMs', label: 'Freeze Frame', type: 'number', default: 55, min: 0, max: 140, step: 5, unit: 'ms' },
      { key: 'flashMs', label: 'White Flash', type: 'number', default: 95, min: 30, max: 240, step: 5, unit: 'ms' },
      { key: 'knockback', label: 'Knockback', type: 'number', default: 28, min: 4, max: 64, step: 2, unit: 'px' },
      { key: 'flashColor', label: 'Flash Tint', type: 'color', default: '#ffffff' },
    ],
    variants: [
      { name: 'Crit Heavy', params: { hitStopMs: 70, flashMs: 110, knockback: 36, flashColor: '#ffffff' } },
      { name: 'Fast Combo', params: { hitStopMs: 30, flashMs: 65, knockback: 14, flashColor: '#fef08a' } },
      { name: 'Poison Tick', params: { hitStopMs: 15, flashMs: 130, knockback: 8, flashColor: '#84cc16' } },
    ],
  },
  {
    id: 'card-3d-holo',
    name: '3D Tilt & Holographic Foil Card',
    nameVi: 'Thẻ Bài 3D Nghiêng & Ánh Kim Holo',
    description: 'Di chuột nghiêng thẻ theo góc 3D kèm vệt ánh kim cầu vồng phản chiếu động — cực đẹp cho Gacha, Card Game, Huy hiệu.',
    category: 'motion',
    estimatedKB: 1.6,
    params: [
      { key: 'maxTilt', label: 'Max Tilt Angle', type: 'number', default: 18, min: 5, max: 32, step: 1, unit: '°' },
      { key: 'glareOpacity', label: 'Holo Glare', type: 'number', default: 0.55, min: 0.1, max: 0.95, step: 0.05 },
      { key: 'color', label: 'Border Accent', type: 'color', default: '#f59e0b' },
      { key: 'color2', label: 'Foil Tint', type: 'color', default: '#38bdf8' },
    ],
    variants: [
      { name: 'SSR Gold Foil', params: { maxTilt: 18, glareOpacity: 0.65, color: '#f59e0b', color2: '#fef08a' } },
      { name: 'Cyber Prism', params: { maxTilt: 22, glareOpacity: 0.75, color: '#38bdf8', color2: '#c084fc' } },
      { name: 'Mythic Crimson', params: { maxTilt: 16, glareOpacity: 0.6, color: '#f43f5e', color2: '#fb923c' } },
    ],
  },
  {
    id: 'anticipation-pop',
    name: 'Chest Anticipation Shake & Reveal',
    nameVi: 'Lắc Lấy Đà & Bật Mở Rương Thưởng',
    description: 'Giai đoạn lấy đà (co nén + lắc tăng tốc) rồi bật tung nở rộ theo đường cong đàn hồi, tạo cao trào cảm xúc.',
    category: 'motion',
    estimatedKB: 1.1,
    params: [
      { key: 'chargeMs', label: 'Anticipation Time', type: 'number', default: 520, min: 200, max: 1100, step: 40, unit: 'ms' },
      { key: 'shakeAmp', label: 'Wobble Angle', type: 'number', default: 12, min: 3, max: 24, step: 1, unit: '°' },
      { key: 'popScale', label: 'Pop Overshoot', type: 'number', default: 1.32, min: 1.1, max: 1.65, step: 0.02 },
      { key: 'color', label: 'Burst Glow', type: 'color', default: '#facc15' },
    ],
    variants: [
      { name: 'Treasure Chest', params: { chargeMs: 560, shakeAmp: 13, popScale: 1.35, color: '#facc15' } },
      { name: 'Fast Egg Hatch', params: { chargeMs: 360, shakeAmp: 16, popScale: 1.28, color: '#34d399' } },
    ],
  },

  // ==================== INTERACTIVE HUD & UI (4) ====================
  {
    id: 'delayed-hp-bar',
    name: 'AAA Delayed Damage HP Bar',
    nameVi: 'Thanh Máu 2 Lớp Trượt Đuổi (AAA)',
    description: 'Thanh máu tụt ngay lớp chính, còn lớp bóng trắng/vàng tụt đuổi chậm theo sau + rung nhẹ khi nhận sát thương.',
    category: 'hud',
    estimatedKB: 1.3,
    params: [
      { key: 'hpColor', label: 'HP Fill', type: 'color', default: '#ef4444' },
      { key: 'trailColor', label: 'Damage Trail', type: 'color', default: '#fde047' },
      { key: 'delayMs', label: 'Trail Delay', type: 'number', default: 260, min: 60, max: 700, step: 20, unit: 'ms' },
      { key: 'trailMs', label: 'Trail Drain', type: 'number', default: 480, min: 150, max: 1000, step: 30, unit: 'ms' },
    ],
    variants: [
      { name: 'Boss Crimson', params: { hpColor: '#ef4444', trailColor: '#fde047', delayMs: 260, trailMs: 480 } },
      { name: 'Hero Emerald', params: { hpColor: '#22c55e', trailColor: '#ffffff', delayMs: 200, trailMs: 400 } },
      { name: 'Shield Mana', params: { hpColor: '#38bdf8', trailColor: '#c084fc', delayMs: 180, trailMs: 380 } },
    ],
  },
  {
    id: 'rolling-counter',
    name: 'Odometer Rolling Score Counter',
    nameVi: 'Bộ Đếm Xu / Điểm Cuộn Bật Nảy',
    description: 'Số điểm, tiền, XP chạy cuộn mượt theo đường cong ease-out kết hợp nảy kích thước & sáng viền khi cộng thưởng.',
    category: 'hud',
    estimatedKB: 1.0,
    params: [
      { key: 'duration', label: 'Roll Time', type: 'number', default: 650, min: 200, max: 1600, step: 50, unit: 'ms' },
      { key: 'punchScale', label: 'Pop Scale', type: 'number', default: 1.18, min: 1.02, max: 1.4, step: 0.02 },
      { key: 'color', label: 'Highlight Color', type: 'color', default: '#facc15' },
    ],
    variants: [
      { name: 'Gold Wallet', params: { duration: 650, punchScale: 1.18, color: '#facc15' } },
      { name: 'XP Turbo', params: { duration: 450, punchScale: 1.24, color: '#34d399' } },
      { name: 'Arcade Highscore', params: { duration: 900, punchScale: 1.14, color: '#38bdf8' } },
    ],
  },
  {
    id: 'typewriter-fx',
    name: 'Living Dialogue Typewriter + Wave',
    nameVi: 'Hội Thoại Chữ Chạy & Rung Nhấn Mạnh',
    description: 'Chữ chạy từng ký tự kèm tiếng blip nhỏ, hỗ trợ từ khóa uốn sóng (wave) hoặc rung kịch tính (shake) kiểu Undertale/RPG.',
    category: 'hud',
    estimatedKB: 1.4,
    params: [
      { key: 'cps', label: 'Chars / Sec', type: 'number', default: 32, min: 10, max: 70, step: 2 },
      { key: 'waveAmp', label: 'Wave Height', type: 'number', default: 4, min: 0, max: 10, step: 1, unit: 'px' },
      { key: 'accentColor', label: 'Keyword Color', type: 'color', default: '#facc15' },
      { key: 'blipAudio', label: 'Voice Blip SFX', type: 'boolean', default: true },
    ],
    variants: [
      { name: 'RPG Hero', params: { cps: 34, waveAmp: 4, accentColor: '#facc15', blipAudio: true } },
      { name: 'Boss Threat', params: { cps: 20, waveAmp: 6, accentColor: '#f43f5e', blipAudio: true } },
    ],
  },
  {
    id: 'scene-transition',
    name: 'Procedural Scene Transitions',
    nameVi: 'Chuyển Cảnh Game Có Hồn (Transitions)',
    description: 'Bộ chuyển màn hình đóng/mở bằng công thức CSS/Clip-path (Vòng tròn Iris, Chém chéo Anime, Rèm cửa, Thu phóng).',
    category: 'hud',
    estimatedKB: 1.1,
    params: [
      {
        key: 'style',
        label: 'Transition Style',
        type: 'select',
        default: 'iris',
        options: [
          { label: 'Iris Circle (Mario/Retro)', value: 'iris' },
          { label: 'Diagonal Slash Wipe', value: 'diagonal' },
          { label: 'Horizontal Shutters', value: 'shutters' },
          { label: 'Diamond Zoom', value: 'diamond' },
        ],
      },
      { key: 'duration', label: 'Duration', type: 'number', default: 650, min: 250, max: 1400, step: 50, unit: 'ms' },
      { key: 'color', label: 'Curtain Color', type: 'color', default: '#09090d' },
      { key: 'edgeColor', label: 'Border Flash', type: 'color', default: '#6366f1' },
    ],
    variants: [
      { name: 'Iris Classic', params: { style: 'iris', duration: 650, color: '#09090d', edgeColor: '#6366f1' } },
      { name: 'Anime Slash', params: { style: 'diagonal', duration: 480, color: '#111827', edgeColor: '#f43f5e' } },
      { name: 'Quiz Diamond', params: { style: 'diamond', duration: 580, color: '#1e1b4b', edgeColor: '#38bdf8' } },
    ],
  },

  // ==================== SCREEN OVERLAYS & ATMOSPHERE (3) ====================
  {
    id: 'low-hp-vignette',
    name: 'Heartbeat Low-HP / Focus Vignette',
    nameVi: 'Viền Đập Nhịp Cảnh Báo (Low HP / Timer)',
    description: 'Lớp phủ viền màn hình đập theo nhịp tim báo nguy hiểm (sắp hết máu, sắp hết giờ) hoặc tập trung vào tâm cảnh.',
    category: 'screen',
    estimatedKB: 0.7,
    params: [
      { key: 'color', label: 'Vignette Color', type: 'color', default: '#dc2626' },
      { key: 'intensity', label: 'Opacity Peak', type: 'number', default: 0.65, min: 0.15, max: 0.95, step: 0.05 },
      { key: 'bpm', label: 'Pulse Speed', type: 'number', default: 78, min: 30, max: 150, step: 4, unit: 'bpm' },
    ],
    variants: [
      { name: 'Critical HP Red', params: { color: '#dc2626', intensity: 0.68, bpm: 88 } },
      { name: 'Frost Freeze', params: { color: '#38bdf8', intensity: 0.55, bpm: 48 } },
      { name: 'Poison Danger', params: { color: '#65a30d', intensity: 0.52, bpm: 64 } },
      { name: 'Stealth Dark', params: { color: '#020617', intensity: 0.75, bpm: 36 } },
    ],
  },
  {
    id: 'anime-speed-lines',
    name: 'Dynamic Anime Speed Lines',
    nameVi: 'Vệt Tốc Độ Anime Quanh Viền',
    description: 'Các tia tốc độ động chạy quanh viền màn hình khi lướt nhanh (Dash), tăng tốc Nitro hoặc tung chiêu cuối.',
    category: 'screen',
    estimatedKB: 1.4,
    params: [
      { key: 'color', label: 'Line Color', type: 'color', default: '#e0f2fe' },
      { key: 'lineCount', label: 'Ray Density', type: 'number', default: 46, min: 16, max: 90, step: 2 },
      { key: 'innerRadius', label: 'Clear Center', type: 'number', default: 0.52, min: 0.25, max: 0.78, step: 0.02 },
      { key: 'opacity', label: 'Intensity', type: 'number', default: 0.75, min: 0.15, max: 1.0, step: 0.05 },
    ],
    variants: [
      { name: 'Hyper Dash White', params: { color: '#ffffff', lineCount: 52, innerRadius: 0.54, opacity: 0.75 } },
      { name: 'Super Saiyan Gold', params: { color: '#fde047', lineCount: 64, innerRadius: 0.46, opacity: 0.85 } },
      { name: 'Cyber Sprint', params: { color: '#38bdf8', lineCount: 44, innerRadius: 0.58, opacity: 0.7 } },
    ],
  },
  {
    id: 'chromatic-glitch',
    name: 'RGB Chromatic Glitch Impulse',
    nameVi: 'Nhiễu Lệch Màu RGB & Glitch',
    description: 'Hiệu ứng lệch kênh màu Cyan/Magenta + xé khung hình ngang ngắn cho cú sốc sát thương, game Sci-Fi hoặc kinh dị.',
    category: 'screen',
    estimatedKB: 1.1,
    params: [
      { key: 'offsetPx', label: 'RGB Split', type: 'number', default: 8, min: 2, max: 22, step: 1, unit: 'px' },
      { key: 'duration', label: 'Glitch Burst', type: 'number', default: 320, min: 100, max: 900, step: 20, unit: 'ms' },
      { key: 'scanlines', label: 'CRT Scanlines', type: 'boolean', default: true },
    ],
    variants: [
      { name: 'Damage Shock', params: { offsetPx: 10, duration: 280, scanlines: false } },
      { name: 'Cyber Hack', params: { offsetPx: 7, duration: 520, scanlines: true } },
      { name: 'Horror Tear', params: { offsetPx: 16, duration: 420, scanlines: true } },
    ],
  },
];

export const JUICE_BY_ID: Record<string, JuicePreset> = Object.fromEntries(
  JUICE_PRESETS.map((j) => [j.id, j]),
);

export const JUICE_CATEGORIES: Array<{ id: JuiceCategory | 'all'; labelVi: string }> = [
  { id: 'all', labelVi: 'Tất cả (20)' },
  { id: 'puzzle', labelVi: 'Puzzle 2D (8)' },
  { id: 'motion', labelVi: 'Chuyển động & Lực' },
  { id: 'hud', labelVi: 'UI & HUD Game' },
  { id: 'screen', labelVi: 'Hậu kỳ màn hình' },
];
