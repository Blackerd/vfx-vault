import type { VFXParamValues } from '../types.js';
import type { SFXPreset } from './sfx-types.js';

export type SFXExportFormat = 'standalone' | 'import' | 'react' | 'json';

function toCamel(id: string): string {
  return id.replace(/-([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
}

function getMerged(preset: SFXPreset, params?: VFXParamValues): VFXParamValues {
  const out: VFXParamValues = {};
  for (const p of preset.params) out[p.key] = p.default;
  if (params) Object.assign(out, params);
  return out;
}

export function generateSFXSnippet(
  preset: SFXPreset,
  format: SFXExportFormat,
  params?: VFXParamValues,
  comboStep = 0,
): string {
  const merged = getMerged(preset, params);
  const layers = preset.buildLayers(merged, comboStep);
  const camel = toCamel(preset.id);
  const fnName = 'play' + camel.replace(/^./, (c) => c.toUpperCase());

  if (format === 'json') {
    return JSON.stringify(
      {
        sfxId: preset.id,
        name: preset.name,
        category: preset.category,
        params: merged,
        layers,
      },
      null,
      2,
    );
  }

  if (format === 'import') {
    return `// 1. Install local core once: npm install file:../vfx-vault/packages/vfx-core
import { createSFX, ${camel}Sfx } from '@vfx-vault/core';

const sfx = createSFX();

// Play instantly (0ms latency, 0 KB audio files!):
sfx.play(${camel}Sfx, {
  comboStep: ${comboStep}, // Tăng 0, 1, 2, 3... để leo cao độ theo combo!
  pitchJitter: 25,         // Biến thiên nhẹ cho cảm giác tự nhiên
  params: ${JSON.stringify(merged, null, 2)},
});`;
  }

  if (format === 'react') {
    return `import { useRef } from 'react';
import { createSFX, ${camel}Sfx } from '@vfx-vault/core';

export function ActionButton() {
  const sfxRef = useRef<ReturnType<typeof createSFX> | null>(null);

  const handleClick = () => {
    if (!sfxRef.current) sfxRef.current = createSFX();
    sfxRef.current.play(${camel}Sfx, {
      params: ${JSON.stringify(merged, null, 2)},
    });
  };

  return <button onClick={handleClick}>Trigger Sound</button>;
}`;
  }

  // format === 'standalone' — 100% self-contained zero-dependency Web Audio synth!
  return `/**
 * VFX Vault — Standalone Zero-Dependency Procedural SFX: ${preset.name} (${preset.id})
 * 0 KB Audio Assets | 0ms Latency | Web Audio API | Dependencies: NONE
 * Usage:
 *   import { ${fnName} } from './${preset.id}.sfx.js';
 *   ${fnName}(); // or ${fnName}({ pitchMult: 1.15, volume: 0.8 });
 */
const LAYERS = ${JSON.stringify(layers, null, 2)};

let _ctx = null;

export function ${fnName}({ pitchMult = 1, volume = 0.85 } = {}) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!_ctx) _ctx = new AudioCtx();
  if (_ctx.state === 'suspended') _ctx.resume();

  const now = _ctx.currentTime + 0.004;
  for (const l of LAYERS) {
    const t0 = now + (l.delay || 0);
    if (l.kind === 'osc') {
      const tEnd = t0 + l.duration;
      const osc = _ctx.createOscillator();
      osc.type = l.wave;
      osc.frequency.setValueAtTime(Math.max(20, l.freqStart * pitchMult), t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, l.freqEnd * pitchMult), tEnd);
      if (l.detune) osc.detune.setValueAtTime(l.detune, t0);
      const g = _ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(Math.max(0.0002, l.gain * volume), t0 + (l.attack || 0.006));
      g.gain.exponentialRampToValueAtTime(0.0001, tEnd);
      if (l.filterType) {
        const f = _ctx.createBiquadFilter();
        f.type = l.filterType; f.Q.setValueAtTime(l.filterQ || 1.5, t0);
        f.frequency.setValueAtTime(Math.max(40, (l.filterStart || 2400) * pitchMult), t0);
        f.frequency.exponentialRampToValueAtTime(Math.max(40, (l.filterEnd || 600) * pitchMult), tEnd);
        osc.connect(f); f.connect(g);
      } else { osc.connect(g); }
      g.connect(_ctx.destination); osc.start(t0); osc.stop(tEnd + 0.02);
    } else if (l.kind === 'noise') {
      const tEnd = t0 + l.duration;
      const len = Math.ceil(_ctx.sampleRate * (l.duration + 0.02));
      const buf = _ctx.createBuffer(1, len, _ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = _ctx.createBufferSource(); src.buffer = buf;
      const f = _ctx.createBiquadFilter();
      f.type = l.filterType; f.Q.setValueAtTime(l.filterQ || 1.2, t0);
      f.frequency.setValueAtTime(Math.max(40, l.filterStart * pitchMult), t0);
      f.frequency.exponentialRampToValueAtTime(Math.max(40, l.filterEnd * pitchMult), tEnd);
      const g = _ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(Math.max(0.0002, l.gain * volume), t0 + (l.attack || 0.005));
      g.gain.exponentialRampToValueAtTime(0.0001, tEnd);
      src.connect(f); f.connect(g); g.connect(_ctx.destination);
      src.start(t0); src.stop(tEnd + 0.02);
    } else if (l.kind === 'notes') {
      l.notes.forEach((hz, i) => {
        const nt0 = t0 + i * l.stepSec, ntEnd = nt0 + l.noteDuration;
        const osc = _ctx.createOscillator(); osc.type = l.wave;
        osc.frequency.setValueAtTime(Math.max(20, hz * pitchMult), nt0);
        if (l.detune) osc.detune.setValueAtTime(l.detune, nt0);
        const g = _ctx.createGain();
        g.gain.setValueAtTime(0.0001, nt0);
        g.gain.linearRampToValueAtTime(Math.max(0.0002, l.gain * volume), nt0 + (l.attack || 0.008));
        g.gain.exponentialRampToValueAtTime(0.0001, ntEnd);
        osc.connect(g); g.connect(_ctx.destination); osc.start(nt0); osc.stop(ntEnd + 0.02);
      });
    }
  }
}
`;
}
