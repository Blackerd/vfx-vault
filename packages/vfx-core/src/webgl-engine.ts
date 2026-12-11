import { clamp, createPRNG, hexToRgb, lerp, mixColor, rgba, easeOutCubic, easeOutQuad, easeInQuad, easeOutExpo, easeOutBack, easeInOutSine, easeOutElastic } from './math.js';
import type { VFXHelpers, VFXInstanceState, VFXParamValues, WebGLEffectDef } from './types.js';

const FULLSCREEN_VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

interface CompiledProgram {
  program: WebGLProgram;
  uniformLocations: Map<string, WebGLUniformLocation | null>;
}

/**
 * Ultra-light (~4 KB) Pure WebGL GLSL Shader VFX Runner.
 * Requires zero external libraries (no Three.js needed) and outputs clean
 * premultiplied/alpha pixels so shaders composite over any web game or
 * export directly to transparent PNG spritesheets.
 */
export class WebGLVFXEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGLRenderingContext | null;
  private readonly quadBuffer: WebGLBuffer | null = null;
  private readonly programCache = new Map<string, CompiledProgram>();
  public readonly supported: boolean;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    this.gl = gl;
    this.supported = Boolean(gl);

    if (gl) {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      );
      this.quadBuffer = buf;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
  }

  private getProgram(effectId: string, fragmentShader: string): CompiledProgram | null {
    const gl = this.gl;
    if (!gl) return null;
    const cached = this.programCache.get(effectId);
    if (cached) return cached;

    const vs = this.compileShader(gl, gl.VERTEX_SHADER, FULLSCREEN_VERT);
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vs || !fs) return null;

    const program = gl.createProgram();
    if (!program) return null;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[VFX WebGL] Program link error:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }

    gl.deleteShader(vs);
    gl.deleteShader(fs);

    const compiled: CompiledProgram = {
      program,
      uniformLocations: new Map(),
    };
    this.programCache.set(effectId, compiled);
    return compiled;
  }

  private compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('[VFX WebGL] Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  private getUniformLocation(compiled: CompiledProgram, name: string): WebGLUniformLocation | null {
    if (compiled.uniformLocations.has(name)) {
      return compiled.uniformLocations.get(name)!;
    }
    const loc = this.gl!.getUniformLocation(compiled.program, name);
    compiled.uniformLocations.set(name, loc);
    return loc;
  }

  public clear(): void {
    const gl = this.gl;
    if (!gl) return;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  public renderEffect(
    effect: WebGLEffectDef,
    state: VFXInstanceState,
    params: VFXParamValues,
    clearFirst = true,
  ): boolean {
    const gl = this.gl;
    if (!gl || !this.quadBuffer) return false;

    const compiled = this.getProgram(effect.id, effect.fragmentShader);
    if (!compiled) return false;

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (clearFirst) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }

    gl.useProgram(compiled.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);

    const posLoc = gl.getAttribLocation(compiled.program, 'a_pos');
    if (posLoc >= 0) {
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    }

    const rand = createPRNG(state.seed);
    const noopHelpers: VFXHelpers = {
      lerp,
      clamp,
      rand,
      randRange: (a, b) => a + rand() * (b - a),
      randInt: (a, b) => Math.floor(a + rand() * (b - a + 1)),
      pick: (arr) => arr[Math.floor(rand() * arr.length)],
      hexToRgb,
      rgba,
      mixColor,
      easeOutCubic,
      easeOutQuad,
      easeInQuad,
      easeOutExpo,
      easeOutBack,
      easeInOutSine,
      easeOutElastic,
      spawn: () => null,
      drawGlow: () => {},
      drawStar: () => {},
      drawRing: () => {},
      drawParticles: () => {},
      shake: () => {},
      flash: () => {},
      qualityScale: 1,
    };

    const customUniforms = effect.uniforms(state, params, noopHelpers);
    const allUniforms: Record<string, number | number[]> = {
      u_time: state.age,
      u_progress: clamp(state.progress, 0, 1),
      u_resolution: [this.canvas.width, this.canvas.height],
      u_center: [
        state.width > 0 ? state.x / state.width : 0.5,
        state.height > 0 ? 1 - state.y / state.height : 0.5,
      ],
      ...customUniforms,
    };

    for (const [name, val] of Object.entries(allUniforms)) {
      const loc = this.getUniformLocation(compiled, name);
      if (!loc) continue;
      if (typeof val === 'number') {
        gl.uniform1f(loc, val);
      } else if (val.length === 2) {
        gl.uniform2f(loc, val[0], val[1]);
      } else if (val.length === 3) {
        gl.uniform3f(loc, val[0], val[1], val[2]);
      } else if (val.length === 4) {
        gl.uniform4f(loc, val[0], val[1], val[2], val[3]);
      }
    }

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return true;
  }

  public destroy(): void {
    const gl = this.gl;
    if (!gl) return;
    for (const { program } of this.programCache.values()) {
      gl.deleteProgram(program);
    }
    this.programCache.clear();
    if (this.quadBuffer) gl.deleteBuffer(this.quadBuffer);
  }
}

export function createShaderVFX(canvas: HTMLCanvasElement): WebGLVFXEngine {
  return new WebGLVFXEngine(canvas);
}
