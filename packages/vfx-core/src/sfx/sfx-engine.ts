import type { VFXParamValues } from '../types.js';
import type { SFXLayer, SFXPlayOptions, SFXPreset, SFXWavExportResult } from './sfx-types.js';

function getDefaultSFXParams(preset: SFXPreset): VFXParamValues {
  const out: VFXParamValues = {};
  for (const p of preset.params) out[p.key] = p.default;
  return out;
}

function createNoiseBuffer(ctx: BaseAudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.ceil(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  // Deterministic PRNG noise so offline WAV export & live playback stay consistent
  let seed = 0x12345678;
  for (let i = 0; i < length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    data[i] = ((seed >>> 0) / 4294967296) * 2 - 1;
  }
  return buffer;
}

function scheduleLayers(
  ctx: BaseAudioContext,
  destination: AudioNode,
  layers: SFXLayer[],
  startTime: number,
  pitchMult: number,
  masterVol: number,
): number {
  let maxEnd = 0.05;

  for (const layer of layers) {
    const delay = Math.max(0, layer.delay ?? 0);
    const t0 = startTime + delay;

    if (layer.kind === 'osc') {
      const dur = Math.max(0.015, layer.duration);
      const atk = Math.min(dur * 0.45, Math.max(0.002, layer.attack ?? 0.006));
      const tEnd = t0 + dur;
      maxEnd = Math.max(maxEnd, delay + dur);

      const osc = ctx.createOscillator();
      osc.type = layer.wave;
      const f0 = Math.max(20, layer.freqStart * pitchMult);
      const f1 = Math.max(20, layer.freqEnd * pitchMult);
      osc.frequency.setValueAtTime(f0, t0);
      if (Math.abs(f1 - f0) > 0.5) {
        osc.frequency.exponentialRampToValueAtTime(f1, tEnd);
      }
      if (layer.detune) osc.detune.setValueAtTime(layer.detune, t0);

      const gainNode = ctx.createGain();
      const peakGain = Math.max(0.0002, layer.gain * masterVol);
      gainNode.gain.setValueAtTime(0.0001, t0);
      gainNode.gain.linearRampToValueAtTime(peakGain, t0 + atk);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, tEnd);

      if (layer.filterType) {
        const filter = ctx.createBiquadFilter();
        filter.type = layer.filterType;
        filter.Q.setValueAtTime(layer.filterQ ?? 1.5, t0);
        const cf0 = Math.max(40, (layer.filterStart ?? 2400) * pitchMult);
        const cf1 = Math.max(40, (layer.filterEnd ?? 600) * pitchMult);
        filter.frequency.setValueAtTime(cf0, t0);
        filter.frequency.exponentialRampToValueAtTime(cf1, tEnd);
        osc.connect(filter);
        filter.connect(gainNode);
      } else {
        osc.connect(gainNode);
      }

      gainNode.connect(destination);
      osc.start(t0);
      osc.stop(tEnd + 0.02);
    } else if (layer.kind === 'noise') {
      const dur = Math.max(0.015, layer.duration);
      const atk = Math.min(dur * 0.45, Math.max(0.002, layer.attack ?? 0.005));
      const tEnd = t0 + dur;
      maxEnd = Math.max(maxEnd, delay + dur);

      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, dur + 0.03);

      const filter = ctx.createBiquadFilter();
      filter.type = layer.filterType;
      filter.Q.setValueAtTime(layer.filterQ ?? 1.2, t0);
      const cf0 = Math.max(40, layer.filterStart * pitchMult);
      const cf1 = Math.max(40, layer.filterEnd * pitchMult);
      filter.frequency.setValueAtTime(cf0, t0);
      filter.frequency.exponentialRampToValueAtTime(cf1, tEnd);

      const gainNode = ctx.createGain();
      const peakGain = Math.max(0.0002, layer.gain * masterVol);
      gainNode.gain.setValueAtTime(0.0001, t0);
      gainNode.gain.linearRampToValueAtTime(peakGain, t0 + atk);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, tEnd);

      src.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(destination);
      src.start(t0);
      src.stop(tEnd + 0.02);
    } else if (layer.kind === 'notes') {
      const noteDur = Math.max(0.02, layer.noteDuration);
      const atk = Math.min(noteDur * 0.4, Math.max(0.003, layer.attack ?? 0.008));

      for (let i = 0; i < layer.notes.length; i++) {
        const nt0 = t0 + i * layer.stepSec;
        const ntEnd = nt0 + noteDur;
        maxEnd = Math.max(maxEnd, delay + i * layer.stepSec + noteDur);

        const osc = ctx.createOscillator();
        osc.type = layer.wave;
        osc.frequency.setValueAtTime(Math.max(20, layer.notes[i] * pitchMult), nt0);
        if (layer.detune) osc.detune.setValueAtTime(layer.detune, nt0);

        const gainNode = ctx.createGain();
        const peakGain = Math.max(0.0002, layer.gain * masterVol);
        gainNode.gain.setValueAtTime(0.0001, nt0);
        gainNode.gain.linearRampToValueAtTime(peakGain, nt0 + atk);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, ntEnd);

        osc.connect(gainNode);
        gainNode.connect(destination);
        osc.start(nt0);
        osc.stop(ntEnd + 0.02);
      }
    }
  }

  return maxEnd;
}

function encodeWav16BitMono(samples: Float32Array, sampleRate: number): Blob {
  const numChannels = 1;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function extractWaveformPeaks(samples: Float32Array, bins = 96): number[] {
  const peaks: number[] = [];
  const step = Math.max(1, Math.floor(samples.length / bins));
  for (let i = 0; i < bins; i++) {
    let maxVal = 0;
    const start = i * step;
    const end = Math.min(samples.length, start + step);
    for (let j = start; j < end; j++) {
      const a = Math.abs(samples[j]);
      if (a > maxVal) maxVal = a;
    }
    peaks.push(Number(maxVal.toFixed(4)));
  }
  return peaks;
}

/**
 * Zero-dependency Web Audio Procedural SFX Synthesizer.
 * Plays instant 0ms latency procedural game sound effects and renders
 * real 16-bit PCM .wav files offline for Unity / Godot / Cocos / Mobile.
 */
export class SFXEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private readonly registry = new Map<string, SFXPreset>();
  public volume = 0.8;
  public muted = false;

  public register(preset: SFXPreset): this {
    this.registry.set(preset.id, preset);
    return this;
  }

  public registerAll(presets: SFXPreset[]): this {
    for (const p of presets) this.registry.set(p.id, p);
    return this;
  }

  private ensureContext(): { ctx: AudioContext; out: AudioNode } | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
      compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.15, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return { ctx: this.ctx, out: this.masterGain! };
  }

  public play(presetOrId: string | SFXPreset, options: SFXPlayOptions = {}): void {
    if (this.muted) return;
    const preset =
      typeof presetOrId === 'string' ? this.registry.get(presetOrId) : presetOrId;
    if (!preset) return;

    const audio = this.ensureContext();
    if (!audio) return;

    const merged: VFXParamValues = {
      ...getDefaultSFXParams(preset),
      ...(options.params ?? {}),
    };
    const comboStep = options.comboStep ?? 0;
    const layers = preset.buildLayers(merged, comboStep);

    const jitterCents = options.pitchJitter ?? 0;
    const jitterMult =
      jitterCents > 0 ? Math.pow(2, ((Math.random() * 2 - 1) * jitterCents) / 1200) : 1;
    const vol = (options.volume ?? 1) * this.volume;

    scheduleLayers(audio.ctx, audio.out, layers, audio.ctx.currentTime + 0.005, jitterMult, vol);
  }

  public async renderOfflineWav(
    presetOrId: string | SFXPreset,
    options: SFXPlayOptions = {},
  ): Promise<SFXWavExportResult> {
    const preset =
      typeof presetOrId === 'string' ? this.registry.get(presetOrId) : presetOrId;
    if (!preset) throw new Error('Unknown SFX preset');

    const merged: VFXParamValues = {
      ...getDefaultSFXParams(preset),
      ...(options.params ?? {}),
    };
    const layers = preset.buildLayers(merged, options.comboStep ?? 0);

    // Estimate total duration across all layers
    let estDur = 0.25;
    for (const l of layers) {
      const delay = l.delay ?? 0;
      if (l.kind === 'notes') {
        estDur = Math.max(estDur, delay + l.notes.length * l.stepSec + l.noteDuration + 0.08);
      } else {
        estDur = Math.max(estDur, delay + l.duration + 0.08);
      }
    }

    const sampleRate = 44100;
    const frameCount = Math.ceil(estDur * sampleRate);
    const offline = new OfflineAudioContext(1, frameCount, sampleRate);
    const comp = offline.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-10, 0);
    comp.ratio.setValueAtTime(5, 0);
    comp.connect(offline.destination);

    scheduleLayers(offline, comp, layers, 0.01, 1, options.volume ?? 0.9);
    const rendered = await offline.startRendering();
    const channelData = rendered.getChannelData(0);
    const blob = encodeWav16BitMono(channelData, sampleRate);
    const url = URL.createObjectURL(blob);

    return {
      blob,
      url,
      durationSec: Number(estDur.toFixed(2)),
      sampleRate,
      sizeKB: Number((blob.size / 1024).toFixed(1)),
      peaks: extractWaveformPeaks(channelData, 88),
    };
  }

  public destroy(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export function createSFX(): SFXEngine {
  return new SFXEngine();
}
