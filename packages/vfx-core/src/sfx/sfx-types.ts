import type { VFXParamSchema, VFXParamValues, VFXVariant } from '../types.js';

export type SFXCategory = 'ui' | 'combat' | 'magic' | 'rewards' | 'feedback';

export type SFXWaveType = 'sine' | 'triangle' | 'square' | 'sawtooth';

export type SFXFilterType = 'lowpass' | 'highpass' | 'bandpass';

export interface SFXOscLayer {
  kind: 'osc';
  wave: SFXWaveType;
  freqStart: number;
  freqEnd: number;
  delay?: number;
  attack?: number;
  duration: number;
  gain: number;
  detune?: number;
  filterType?: SFXFilterType;
  filterStart?: number;
  filterEnd?: number;
  filterQ?: number;
}

export interface SFXNoiseLayer {
  kind: 'noise';
  delay?: number;
  attack?: number;
  duration: number;
  gain: number;
  filterType: SFXFilterType;
  filterStart: number;
  filterEnd: number;
  filterQ?: number;
}

export interface SFXNotesLayer {
  kind: 'notes';
  wave: SFXWaveType;
  notes: number[];
  stepSec: number;
  noteDuration: number;
  delay?: number;
  attack?: number;
  gain: number;
  detune?: number;
}

export type SFXLayer = SFXOscLayer | SFXNoiseLayer | SFXNotesLayer;

export interface SFXPreset {
  id: string;
  name: string;
  nameVi: string;
  description: string;
  category: SFXCategory;
  estimatedKB: number;
  supportsCombo?: boolean;
  params: VFXParamSchema[];
  variants?: VFXVariant[];
  buildLayers: (params: VFXParamValues, comboStep?: number) => SFXLayer[];
}

export interface SFXPlayOptions {
  params?: VFXParamValues;
  /** Increment pitch by semitones for combo chains (e.g. 0, 1, 2, 3...) */
  comboStep?: number;
  /** Random micro-pitch variation in cents (default 0) */
  pitchJitter?: number;
  /** Master volume override 0..1 */
  volume?: number;
}

export interface SFXWavExportResult {
  blob: Blob;
  url: string;
  durationSec: number;
  sampleRate: number;
  sizeKB: number;
  peaks: number[];
}
