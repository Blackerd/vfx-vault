import type { CanvasEffectDef, VFXCategory, VFXEffectDef, VFXGenre, WebGLEffectDef } from '../types.js';
import { combatEffects, fireExplosion, hitImpact, laserBeam, lightningBolt, swordSlash } from './combat.js';
import { environmentEffects, firefliesAmbient, sakuraPetals, weatherRain } from './environment.js';
import { answerFeedback, feedbackEffects, tapRipple, tileMatch } from './feedback.js';
import { frostShatter, healAura, magicCircle, magicEffects, poisonCloud } from './magic.js';
import {
  boosterRocket,
  colorBombZap,
  iceLockBreak,
  lineClearSweep,
  mergeFusionBurst,
  puzzleEffects,
  starRatingBurst,
  tileHintSparkle,
} from './puzzle.js';
import { coinBurst, confettiCelebration, floatingDamage, gachaReveal, levelUp, rewardEffects } from './rewards.js';
import { arcanePortal, energyShield, plasmaShockwave, shaderEffects } from './shaders.js';

export {
  // Puzzle 2D
  lineClearSweep,
  colorBombZap,
  iceLockBreak,
  boosterRocket,
  mergeFusionBurst,
  tileHintSparkle,
  starRatingBurst,
  // Combat
  swordSlash,
  hitImpact,
  fireExplosion,
  lightningBolt,
  laserBeam,
  // Magic
  frostShatter,
  healAura,
  magicCircle,
  poisonCloud,
  // Rewards & UI
  coinBurst,
  confettiCelebration,
  gachaReveal,
  levelUp,
  floatingDamage,
  // Feedback & Micro-VFX
  tapRipple,
  tileMatch,
  answerFeedback,
  // Environment
  sakuraPetals,
  firefliesAmbient,
  weatherRain,
  // WebGL Shaders
  arcanePortal,
  energyShield,
  plasmaShockwave,
};

export const ALL_CANVAS_EFFECTS: CanvasEffectDef[] = [
  ...puzzleEffects,
  ...combatEffects,
  ...magicEffects,
  ...rewardEffects,
  ...feedbackEffects,
  ...environmentEffects,
];

export const ALL_WEBGL_EFFECTS: WebGLEffectDef[] = [...shaderEffects];

export const ALL_EFFECTS: VFXEffectDef[] = [
  ...puzzleEffects,
  ...combatEffects,
  ...magicEffects,
  arcanePortal,
  energyShield,
  ...rewardEffects,
  ...feedbackEffects,
  ...environmentEffects,
  plasmaShockwave,
];

export const EFFECT_BY_ID: Record<string, VFXEffectDef> = Object.fromEntries(
  ALL_EFFECTS.map((e) => [e.id, e]),
);

export const VFX_CATEGORIES: Array<{ id: VFXCategory | 'all'; label: string; labelVi: string }> = [
  { id: 'all', label: 'All Effects', labelVi: 'Tất cả' },
  { id: 'puzzle', label: 'Puzzle 2D', labelVi: 'Puzzle 2D' },
  { id: 'combat', label: 'Combat & Action', labelVi: 'Chiến đấu' },
  { id: 'magic', label: 'Magic & Elemental', labelVi: 'Phép thuật' },
  { id: 'rewards', label: 'UI & Rewards', labelVi: 'Phần thưởng / UI' },
  { id: 'feedback', label: 'Feedback & Micro', labelVi: 'Tương tác / Quiz' },
  { id: 'environment', label: 'Environment & FX', labelVi: 'Môi trường' },
];

export const VFX_GENRES: VFXGenre[] = [
  'RPG',
  'Action',
  'MOBA',
  'Fantasy',
  'Sci-Fi',
  'Casual',
  'Puzzle',
  'EdTech',
  'Gacha',
  'UI',
];
