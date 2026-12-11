import type { CanvasEffectDef, VFXEffectDef, VFXParamValues, WebGLEffectDef } from './types.js';

export type CodeExportFormat = 'standalone' | 'import' | 'react' | 'engine' | 'json';

function toCamelCase(id: string): string {
  return id.replace(/-([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
}

function getMergedParams(effect: VFXEffectDef, params?: VFXParamValues): VFXParamValues {
  const out: VFXParamValues = {};
  for (const p of effect.params) out[p.key] = p.default;
  if (params) Object.assign(out, params);
  return out;
}

function normalizeFnSource(fn: Function | undefined): string {
  if (!fn) return 'null';
  const src = fn.toString().trim();
  if (
    src.startsWith('function') ||
    src.startsWith('async function') ||
    src.startsWith('(') ||
    /^[a-zA-Z_$][\w$]*\s*=>/.test(src)
  ) {
    return src;
  }
  return `function ${src}`;
}

function generateCanvasStandalone(effect: CanvasEffectDef, merged: VFXParamValues): string {
  const fnName = 'play' + toCamelCase(effect.id).replace(/^./, (c) => c.toUpperCase());
  const initSrc = normalizeFnSource(effect.init);
  const updateSrc = normalizeFnSource(effect.update);
  const renderSrc = normalizeFnSource(effect.render);

  return `/**
 * VFX Vault — Standalone Zero-Dependency Effect: ${effect.name} (${effect.id})
 * Size: ~${effect.estimatedKB} KB | Renderer: Canvas 2D | Dependencies: NONE
 * Usage:
 *   import { ${fnName} } from './${effect.id}.vfx.js';
 *   ${fnName}(document.getElementById('game-stage'), 400, 300);
 */
const DEFAULT_PARAMS = ${JSON.stringify(merged, null, 2)};

const EFFECT = {
  id: ${JSON.stringify(effect.id)},
  defaultDuration: ${effect.defaultDuration},
  continuous: ${Boolean(effect.continuous)},
  init: ${initSrc},
  update: ${updateSrc},
  render: ${renderSrc},
};

function createHelpers(state, onShake, onFlash) {
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const hexToRgb = (hex) => {
    let c = (hex || '#fff').replace('#', '');
    if (c.length === 3) c = c[0]+c[0]+c[1]+c[1]+c[2]+c[2];
    const n = parseInt(c, 16);
    return Number.isNaN(n) ? [255,255,255] : [(n>>16)&255, (n>>8)&255, n&255];
  };
  const rgba = (hex, a) => { const [r,g,b] = hexToRgb(hex); return \`rgba(\${r},\${g},\${b},\${clamp(a,0,1).toFixed(3)})\`; };
  const mixColor = (h1, h2, t) => {
    const c = clamp(t, 0, 1), [r1,g1,b1] = hexToRgb(h1), [r2,g2,b2] = hexToRgb(h2);
    return \`rgb(\${Math.round(r1+(r2-r1)*c)},\${Math.round(g1+(g2-g1)*c)},\${Math.round(b1+(b2-b1)*c)})\`;
  };
  const drawStar = (ctx, x, y, pts, oR, iR, rot = 0) => {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? oR : iR, a = rot + (i * Math.PI) / pts - Math.PI / 2;
      i === 0 ? ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
  };
  const drawGlow = (ctx, x, y, r, color, alpha = 1) => {
    if (r <= 0.5 || alpha <= 0.005) return;
    const [cr, cg, cb] = hexToRgb(color);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, \`rgba(255,255,255,\${(alpha * 0.9).toFixed(3)})\`);
    g.addColorStop(0.28, \`rgba(\${cr},\${cg},\${cb},\${(alpha * 0.78).toFixed(3)})\`);
    g.addColorStop(1, \`rgba(\${cr},\${cg},\${cb},0)\`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };
  return {
    lerp, clamp, rand: Math.random,
    randRange: (a, b) => a + Math.random() * (b - a),
    randInt: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
    hexToRgb, rgba, mixColor,
    easeOutCubic: (t) => 1 - Math.pow(1 - clamp(t,0,1), 3),
    easeOutQuad: (t) => { const c = clamp(t,0,1); return 1 - (1-c)*(1-c); },
    easeInQuad: (t) => { const c = clamp(t,0,1); return c * c; },
    easeOutExpo: (t) => { const c = clamp(t,0,1); return c >= 1 ? 1 : 1 - Math.pow(2, -10 * c); },
    easeOutBack: (t) => { const c = clamp(t,0,1); return 1 + 2.70158*Math.pow(c-1,3) + 1.70158*Math.pow(c-1,2); },
    easeInOutSine: (t) => -(Math.cos(Math.PI * clamp(t,0,1)) - 1) / 2,
    easeOutElastic: (t) => { const c = clamp(t,0,1); return c===0||c===1 ? c : Math.pow(2,-10*c)*Math.sin((c*10-0.75)*(2*Math.PI/3))+1; },
    spawn: (props) => {
      const p = { active: true, x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, size: 8, endSize: 0, alpha: 1, life: 0, maxLife: 0.6, rot: 0, vrot: 0, color: '#fff', color2: '', shape: 'circle', drag: 0.96, gravity: 0, additive: true, custom1: 0, custom2: 0, text: '', ...props };
      state.particles.push(p);
      return p;
    },
    drawGlow, drawStar,
    drawRing: (ctx, x, y, r, lw, color, alpha = 1) => {
      if (r <= 0.5 || alpha <= 0.005) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba(color, alpha);
      ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    },
    drawParticles: (ctx, list) => {
      for (const p of list) {
        const t = clamp(p.life / p.maxLife, 0, 1), sz = lerp(p.size, p.endSize, t), al = clamp(p.alpha * (1 - t), 0, 1);
        if (al <= 0.005 || sz <= 0.1) continue;
        if (p.shape === 'glow') { drawGlow(ctx, p.x, p.y, sz * 2.1, p.color, al); continue; }
        const col = p.color2 ? mixColor(p.color, p.color2, t) : p.color;
        ctx.save(); ctx.globalCompositeOperation = p.additive ? 'lighter' : 'source-over'; ctx.globalAlpha = al;
        ctx.translate(p.x, p.y); if (p.rot) ctx.rotate(p.rot); ctx.fillStyle = col;
        if (p.shape === 'spark') {
          const sp = Math.hypot(p.vx, p.vy), st = clamp(1 + sp * 0.015, 1.5, 6);
          ctx.rotate((sp > 1 ? Math.atan2(p.vy, p.vx) : p.rot) - p.rot);
          ctx.beginPath(); ctx.ellipse(0, 0, sz * st, sz * 0.35, 0, 0, Math.PI * 2); ctx.fill();
        } else if (p.shape === 'star') { drawStar(ctx, 0, 0, 4, sz * 1.4, sz * 0.38); ctx.fill(); }
        else if (p.shape === 'ring') { ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, sz * 0.16); ctx.beginPath(); ctx.arc(0, 0, sz, 0, Math.PI * 2); ctx.stroke(); }
        else if (p.shape === 'shard') { ctx.beginPath(); ctx.moveTo(sz*1.5,0); ctx.lineTo(-sz*0.4,sz*0.65); ctx.lineTo(-sz*1.1,0); ctx.lineTo(-sz*0.3,-sz*0.55); ctx.closePath(); ctx.fill(); }
        else if (p.shape === 'plus') { const a = sz*0.34; ctx.fillRect(-a,-sz,a*2,sz*2); ctx.fillRect(-sz,-a,sz*2,a*2); }
        else if (p.shape === 'coin') { ctx.scale(Math.max(0.18, Math.abs(Math.cos(p.life*10+p.custom1))), 1); ctx.beginPath(); ctx.arc(0,0,sz,0,Math.PI*2); ctx.fill(); }
        else if (p.shape === 'confetti') { ctx.scale(1, Math.max(0.15, Math.abs(Math.cos(p.life*9+p.custom1)))); ctx.fillRect(-sz,-sz*0.52,sz*2,sz*1.04); }
        else if (p.shape === 'petal') { ctx.scale(1, 0.45+0.55*Math.abs(Math.cos(p.life*5+p.custom1))); ctx.beginPath(); ctx.moveTo(0,-sz); ctx.bezierCurveTo(sz*0.9,-sz*0.4,sz*0.8,sz*0.7,0,sz); ctx.bezierCurveTo(-sz*0.8,sz*0.7,-sz*0.9,-sz*0.4,0,-sz); ctx.fill(); }
        else if (p.shape === 'text') { ctx.font = \`800 \${Math.round(sz)}px system-ui,sans-serif\`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=Math.max(3,sz*0.14); ctx.strokeStyle='rgba(0,0,0,0.75)'; ctx.strokeText(p.text,0,0); ctx.fillText(p.text,0,0); }
        else { ctx.beginPath(); ctx.arc(0, 0, sz, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
    },
    shake: onShake, flash: onFlash, qualityScale: 1,
  };
}

export function ${fnName}(container, x, y, overrides = {}) {
  const params = { ...DEFAULT_PARAMS, ...overrides };
  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '99' });
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  container.appendChild(canvas);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = container.getBoundingClientRect();
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');

  let shakeMag = 0, shakeT = 0, flashCol = '#fff', flashA = 0, flashT = 0;
  const state = {
    id: 1, effectId: EFFECT.id, x: x ?? rect.width / 2, y: y ?? rect.height / 2,
    targetX: (x ?? rect.width / 2) + 160, targetY: (y ?? rect.height / 2) - 80,
    width: rect.width, height: rect.height, age: 0,
    duration: EFFECT.defaultDuration / Math.max(0.15, Number(params.speed ?? 1)),
    progress: 0, seed: Date.now(), done: false, particles: [], data: {},
  };
  const h = createHelpers(
    state,
    (mag, dur = 0.2) => { shakeMag = mag; shakeT = dur; },
    (col, a = 0.3, dur = 0.12) => { flashCol = col; flashA = a; flashT = dur; },
  );
  EFFECT.init(state, params, h);

  let last = performance.now();
  let raf = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    state.age += dt; state.progress = Math.min(1, state.age / state.duration);
    if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
    if (flashT > 0) flashT = Math.max(0, flashT - dt);
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i]; p.life += dt;
      if (p.life >= p.maxLife) { state.particles.splice(i, 1); continue; }
      p.vx += p.ax * dt; p.vy += (p.ay + p.gravity) * dt;
      const d = Math.pow(p.drag, dt * 60); p.vx *= d; p.vy *= d;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vrot * dt;
    }
    if (EFFECT.update) EFFECT.update(state, dt, params, h);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    if (shakeT > 0) ctx.translate((Math.random()*2-1)*shakeMag, (Math.random()*2-1)*shakeMag);
    EFFECT.render(ctx, state, params, h);
    if (flashT > 0) { ctx.fillStyle = h.rgba(flashCol, flashA * (flashT / 0.12)); ctx.fillRect(0,0,rect.width,rect.height); }
    if (!EFFECT.continuous && state.age >= state.duration && state.particles.length === 0) {
      canvas.remove(); return;
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); canvas.remove(); };
}
`;
}

function generateWebGLStandalone(effect: WebGLEffectDef, merged: VFXParamValues): string {
  const fnName = 'mount' + toCamelCase(effect.id).replace(/^./, (c) => c.toUpperCase());
  const uniformsSrc = normalizeFnSource(effect.uniforms);

  return `/**
 * VFX Vault — Standalone Zero-Dependency WebGL Shader: ${effect.name} (${effect.id})
 * Size: ~${effect.estimatedKB} KB | Renderer: Pure WebGL GLSL | Dependencies: NONE
 */
const DEFAULT_PARAMS = ${JSON.stringify(merged, null, 2)};

const VERT = \`
attribute vec2 a_pos;
varying vec2 v_uv;
void main() { v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }
\`;

const FRAG = \`${effect.fragmentShader.trim()}\`;

const computeUniforms = ${uniformsSrc};

export function ${fnName}(canvas, overrides = {}) {
  const params = { ...DEFAULT_PARAMS, ...overrides };
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
  if (!gl) return () => {};
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const hexToRgb = (hex) => { let c = (hex||'#fff').replace('#',''); if(c.length===3) c=c[0]+c[0]+c[1]+c[1]+c[2]+c[2]; const n=parseInt(c,16); return [(n>>16)&255,(n>>8)&255,n&255]; };
  const h = { hexToRgb, clamp: (v,a,b)=>Math.max(a,Math.min(b,v)), lerp: (a,b,t)=>a+(b-a)*t };
  const duration = ${effect.defaultDuration} / Math.max(0.15, Number(params.speed ?? 1));
  let start = performance.now(), raf = 0;

  function render(now) {
    const age = (now - start) / 1000;
    const progress = ${Boolean(effect.continuous)} ? (age % duration) / duration : Math.min(1, age / duration);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const state = { age, progress, width: canvas.width, height: canvas.height, x: canvas.width / 2, y: canvas.height / 2 };
    const u = { u_time: age, u_progress: progress, u_resolution: [canvas.width, canvas.height], u_center: [0.5, 0.5], ...computeUniforms(state, params, h) };
    for (const [k, v] of Object.entries(u)) {
      const ul = gl.getUniformLocation(prog, k); if (!ul) continue;
      if (typeof v === 'number') gl.uniform1f(ul, v);
      else if (v.length === 2) gl.uniform2f(ul, v[0], v[1]);
      else if (v.length === 3) gl.uniform3f(ul, v[0], v[1], v[2]);
      else if (v.length === 4) gl.uniform4f(ul, v[0], v[1], v[2], v[3]);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (${Boolean(effect.continuous)} || age < duration) raf = requestAnimationFrame(render);
  }
  raf = requestAnimationFrame(render);
  return () => cancelAnimationFrame(raf);
}
`;
}

export function generateCodeSnippet(
  effect: VFXEffectDef,
  format: CodeExportFormat,
  params?: VFXParamValues,
): string {
  const merged = getMergedParams(effect, params);
  const camel = toCamelCase(effect.id);

  if (format === 'json') {
    return JSON.stringify(
      {
        effectId: effect.id,
        name: effect.name,
        renderer: effect.renderer,
        category: effect.category,
        params: merged,
      },
      null,
      2,
    );
  }

  if (format === 'standalone') {
    return effect.renderer === 'canvas2d'
      ? generateCanvasStandalone(effect, merged)
      : generateWebGLStandalone(effect, merged);
  }

  if (format === 'import') {
    if (effect.renderer === 'webgl') {
      return `// 1. Install local core once in your game project:
//    npm install file:../vfx-vault/packages/vfx-core
import { createShaderVFX, ${camel} } from '@vfx-vault/core';

const canvas = document.getElementById('vfx-shader-canvas');
const shaderVfx = createShaderVFX(canvas);

const params = ${JSON.stringify(merged, null, 2)};

// Render inside your animation/game loop:
function animate(timeSec) {
  shaderVfx.renderEffect(${camel}, {
    id: 1, effectId: ${camel}.id,
    x: canvas.width / 2, y: canvas.height / 2,
    targetX: 0, targetY: 0,
    width: canvas.width, height: canvas.height,
    age: timeSec, duration: ${effect.defaultDuration},
    progress: (timeSec % ${effect.defaultDuration}) / ${effect.defaultDuration},
    seed: 1, done: false, particles: [], data: {},
  }, params);
}`;
    }

    return `// 1. Install local core once in your game project (tree-shakeable, ~6 KB):
//    npm install file:../vfx-vault/packages/vfx-core
import { createVFX, ${camel} } from '@vfx-vault/core';

// Mount transparent overlay canvas on top of ANY game (React, Canvas, Zalo Mini App, Three.js...)
const vfx = createVFX(document.getElementById('game-root'));

// Trigger anywhere on click, hit, reward, or skill cast:
vfx.play(${camel}, {
  x: 420,
  y: 280,
  params: ${JSON.stringify(merged, null, 2)},
});`;
  }

  if (format === 'react') {
    if (effect.renderer === 'webgl') {
      return `import { useEffect, useRef } from 'react';
import { createShaderVFX, ${camel} } from '@vfx-vault/core';

export function ShaderVFXLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = createShaderVFX(canvas);
    const params = ${JSON.stringify(merged, null, 2)};
    let raf = 0, start = performance.now();

    const loop = (now: number) => {
      const age = (now - start) / 1000;
      engine.renderEffect(${camel}, {
        id: 1, effectId: ${camel}.id, x: canvas.width / 2, y: canvas.height / 2,
        targetX: 0, targetY: 0, width: canvas.width, height: canvas.height,
        age, duration: ${effect.defaultDuration},
        progress: (age % ${effect.defaultDuration}) / ${effect.defaultDuration},
        seed: 1, done: false, particles: [], data: {},
      }, params);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); engine.destroy(); };
  }, []);

  return <canvas ref={canvasRef} width={512} height={512} className="pointer-events-none" />;
}`;
    }

    return `import { useVFX } from '@vfx-vault/core/react';
import { ${camel} } from '@vfx-vault/core';

export function GameBoard() {
  // Automatically attaches a zero-overhead overlay canvas to containerRef
  const { containerRef, play } = useVFX({ quality: 'high' });

  const handleTrigger = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    play(${camel}, {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      params: ${JSON.stringify(merged, null, 2)},
    });
  };

  return (
    <div ref={containerRef} onClick={handleTrigger} className="relative w-full h-full">
      {/* Your game scene / UI goes here */}
    </div>
  );
}`;
  }

  // format === 'engine' (Shared Canvas Game Loop / Three.js / PixiJS / Phaser)
  if (effect.renderer === 'webgl') {
    return `// === Three.js ShaderMaterial Integration (also reusable in PixiJS Filter / Phaser / Godot) ===
import * as THREE from 'three';
import { ${camel} } from '@vfx-vault/core';

const material = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: {
    u_time: { value: 0 },
    u_progress: { value: 0 },
    u_resolution: { value: new THREE.Vector2(512, 512) },
    u_center: { value: new THREE.Vector2(0.5, 0.5) },
    // Pass custom RGB colors & knobs from ${camel}.uniforms(...)
  },
  vertexShader: \`
    varying vec2 v_uv;
    void main() {
      v_uv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  \`,
  fragmentShader: ${camel}.fragmentShader,
});

// Raw GLSL Fragment Shader Source (for Godot / Unity / PixiJS / Phaser):
/*
${effect.fragmentShader.trim()}
*/`;
  }

  return `// === Shared HTML5 Canvas 2D Game Loop (Zero extra DOM canvas!) ===
// Works cleanly with custom Canvas games, or mount as an overlay above Phaser / PixiJS / Three.js
import { createVFX, ${camel} } from '@vfx-vault/core';

const vfx = createVFX({
  width: 1280,
  height: 720,
  autoLoop: false,       // You drive update() & render() inside your game loop
  clearEachFrame: false, // Keep your game world pixels intact!
  quality: 'high',       // Switch to 'low' on budget mobile devices
});

// Trigger on attack / collect / collision (in world or screen coordinates):
function onGameEvent(x: number, y: number) {
  vfx.play(${camel}, {
    x,
    y,
    params: ${JSON.stringify(merged, null, 2)},
  });
}

// Inside your main game loop(dt):
function gameLoop(dt: number, ctx: CanvasRenderingContext2D) {
  // 1. Render your tilemap, sprites, characters...
  // 2. Update & draw VFX directly on the same Canvas 2D context:
  vfx.update(dt);
  vfx.render(ctx);
}`;
}
