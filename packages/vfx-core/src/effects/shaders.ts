import type { WebGLEffectDef } from '../types.js';

export const arcanePortal: WebGLEffectDef = {
  id: 'arcane-portal',
  name: 'Arcane Vortex Portal (WebGL)',
  nameVi: 'Cổng Dịch Chuyển Xoáy (WebGL GLSL)',
  description: 'Shader GLSL tạo vòng xoáy không gian FBM mượt mà 60fps với viền năng lượng chói sáng và lõi hư không trong suốt.',
  category: 'magic',
  genres: ['Fantasy', 'RPG', 'Sci-Fi', 'MOBA'],
  renderer: 'webgl',
  continuous: true,
  loopable: true,
  defaultDuration: 3.0,
  estimatedKB: 2.3,
  params: [
    { key: 'color', label: 'Primary Swirl', type: 'color', default: '#a855f7' },
    { key: 'color2', label: 'Rim Energy', type: 'color', default: '#38bdf8' },
    { key: 'radius', label: 'Portal Size', type: 'number', default: 0.34, min: 0.16, max: 0.48, step: 0.02 },
    { key: 'swirl', label: 'Twist Factor', type: 'number', default: 5.0, min: 1.0, max: 10.0, step: 0.5 },
    { key: 'speed', label: 'Spin Speed', type: 'number', default: 1.0, min: 0.2, max: 2.5, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Arcane Void', params: { color: '#a855f7', color2: '#38bdf8', swirl: 5.5 } },
    { name: 'Doctor Strange Fire', params: { color: '#f97316', color2: '#fde047', swirl: 7.0 } },
    { name: 'Rick Portal Green', params: { color: '#22c55e', color2: '#bef264', swirl: 4.5 } },
  ],
  fragmentShader: `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_center;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_radius;
uniform float u_swirl;
uniform float u_speed;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.05;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 aspect = vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0);
  vec2 p = (v_uv - u_center) * aspect;
  float r = length(p);
  float angle = atan(p.y, p.x);

  float t = u_time * u_speed;
  float swirlAngle = angle + u_swirl * exp(-r * 3.0) - t * 2.1;
  vec2 uvNoise = vec2(cos(swirlAngle), sin(swirlAngle)) * (r * 4.2) + vec2(t * 0.4, -t * 0.3);
  float n1 = fbm(uvNoise * 2.2);
  float n2 = fbm(uvNoise * 4.5 - vec2(t * 0.8));

  // Luminous event horizon ring
  float ringDist = abs(r - u_radius * (0.94 + 0.08 * n1));
  float ring = exp(-ringDist * 30.0) * 1.45;
  float outerHalo = exp(-max(0.0, r - u_radius) * 11.0) * smoothstep(u_radius * 1.75, u_radius * 0.85, r);

  // Swirling plasma interior
  float inside = smoothstep(u_radius * 1.08, u_radius * 0.55, r);
  float coreVoid = smoothstep(u_radius * 0.14, u_radius * 0.52, r);
  float tendrils = pow(clamp(n1 * 0.75 + n2 * 0.55, 0.0, 1.0), 1.5);

  vec3 col = mix(u_color1, u_color2, clamp(n2 * 1.2 + ring * 0.6, 0.0, 1.0));
  col = col * (tendrils * inside * coreVoid * 1.35 + outerHalo * 0.85) + mix(u_color2, vec3(1.0), 0.55) * ring;

  // Deep dark center for depth
  float darkCore = (1.0 - coreVoid) * 0.82;
  float alpha = clamp(ring + outerHalo * 0.75 + inside * tendrils * 0.9 + darkCore, 0.0, 1.0);
  alpha *= smoothstep(u_radius * 1.85, u_radius * 1.15, r);

  gl_FragColor = vec4(col, alpha);
}
`,
  uniforms(_state, params, h) {
    const [r1, g1, b1] = h.hexToRgb(String(params.color));
    const [r2, g2, b2] = h.hexToRgb(String(params.color2));
    return {
      u_color1: [r1 / 255, g1 / 255, b1 / 255],
      u_color2: [r2 / 255, g2 / 255, b2 / 255],
      u_radius: Number(params.radius),
      u_swirl: Number(params.swirl),
      u_speed: Number(params.speed),
    };
  },
};

export const energyShield: WebGLEffectDef = {
  id: 'energy-shield',
  name: 'Hex Energy Barrier (WebGL)',
  nameVi: 'Khiên Năng Lượng Lục Giác (WebGL)',
  description: 'Khiên bảo hộ Sci-Fi với lưới lục giác procedural, hiệu ứng viền Fresnel phát sáng và sóng quét năng lượng.',
  category: 'magic',
  genres: ['Sci-Fi', 'MOBA', 'RPG', 'Action'],
  renderer: 'webgl',
  continuous: true,
  loopable: true,
  defaultDuration: 3.0,
  estimatedKB: 2.2,
  params: [
    { key: 'color', label: 'Shield Color', type: 'color', default: '#38bdf8' },
    { key: 'color2', label: 'Pulse Highlight', type: 'color', default: '#e0f2fe' },
    { key: 'radius', label: 'Barrier Radius', type: 'number', default: 0.36, min: 0.18, max: 0.48, step: 0.02 },
    { key: 'hexScale', label: 'Hex Grid Density', type: 'number', default: 11.0, min: 5.0, max: 22.0, step: 1.0 },
    { key: 'speed', label: 'Pulse Speed', type: 'number', default: 1.0, min: 0.2, max: 2.5, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Aegis Cyan', params: { color: '#38bdf8', color2: '#e0f2fe', hexScale: 11 } },
    { name: 'Paladin Gold', params: { color: '#f59e0b', color2: '#fef9c3', hexScale: 9 } },
    { name: 'Bio Barrier', params: { color: '#22c55e', color2: '#dcfce7', hexScale: 14 } },
    { name: 'AT Field Red', params: { color: '#fb7185', color2: '#ffe4e6', hexScale: 10 } },
  ],
  fragmentShader: `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_center;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_radius;
uniform float u_hexScale;
uniform float u_speed;

// Procedural hexagon distance
float hexDist(vec2 p) {
  p = abs(p);
  float c = dot(p, normalize(vec2(1.0, 1.7320508)));
  return max(c, p.x);
}

float hexGrid(vec2 uv) {
  vec2 r = vec2(1.0, 1.7320508);
  vec2 h = r * 0.5;
  vec2 a = mod(uv, r) - h;
  vec2 b = mod(uv - h, r) - h;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  float d = hexDist(gv);
  return smoothstep(0.42, 0.49, d);
}

void main() {
  vec2 aspect = vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0);
  vec2 p = (v_uv - u_center) * aspect;
  float r = length(p);
  float nr = r / max(0.001, u_radius);

  // Spherical dome warp for hex UVs
  float insideMask = smoothstep(1.04, 0.96, nr);
  float z = sqrt(max(0.0, 1.0 - clamp(nr * nr, 0.0, 1.0)));
  vec2 sphereUv = p / max(0.28, z + 0.55);

  float t = u_time * u_speed;
  float hex = hexGrid(sphereUv * u_hexScale + vec2(0.0, -t * 0.35));

  // Fresnel rim glow
  float fresnel = pow(clamp(nr, 0.0, 1.0), 3.0) * insideMask;
  float rimLine = exp(-abs(nr - 0.985) * 42.0);

  // Scanning energy wave sweeping across sphere
  float scan = exp(-pow((p.y / u_radius) - sin(t * 2.2) * 0.95, 2.0) * 28.0) * insideMask;
  float ripple = 0.5 + 0.5 * sin(nr * 14.0 - t * 5.0);

  vec3 col = u_color1 * (0.28 + fresnel * 1.15 + hex * (0.45 + 0.4 * ripple));
  col += u_color2 * (rimLine * 1.35 + scan * (0.55 + hex * 0.9));

  float outerGlow = exp(-max(0.0, nr - 1.0) * 14.0) * 0.55;
  float alpha = clamp((0.18 + fresnel * 0.72 + hex * 0.36 + scan * 0.4) * insideMask + rimLine * 0.95 + outerGlow, 0.0, 1.0);
  alpha *= smoothstep(1.32, 1.0, nr);

  gl_FragColor = vec4(col + u_color1 * outerGlow, alpha);
}
`,
  uniforms(_state, params, h) {
    const [r1, g1, b1] = h.hexToRgb(String(params.color));
    const [r2, g2, b2] = h.hexToRgb(String(params.color2));
    return {
      u_color1: [r1 / 255, g1 / 255, b1 / 255],
      u_color2: [r2 / 255, g2 / 255, b2 / 255],
      u_radius: Number(params.radius),
      u_hexScale: Number(params.hexScale),
      u_speed: Number(params.speed),
    };
  },
};

export const plasmaShockwave: WebGLEffectDef = {
  id: 'plasma-shockwave',
  name: 'Chromatic Plasma Shockwave (WebGL)',
  nameVi: 'Sóng Xung Kích Plasma Tán Sắc (WebGL)',
  description: 'Vòng sóng xung kích tán sắc RGB kèm nhiễu điện plasma siêu sắc nét dùng cho đòn ultimate hoặc nổ năng lượng.',
  category: 'environment',
  genres: ['Sci-Fi', 'Action', 'MOBA', 'RPG'],
  renderer: 'webgl',
  loopable: true,
  defaultDuration: 1.05,
  estimatedKB: 1.9,
  params: [
    { key: 'color', label: 'Primary Wave', type: 'color', default: '#38bdf8' },
    { key: 'color2', label: 'Chromatic Shift', type: 'color', default: '#f43f5e' },
    { key: 'thickness', label: 'Ring Thickness', type: 'number', default: 0.075, min: 0.02, max: 0.18, step: 0.005 },
    { key: 'turbulence', label: 'Turbulence', type: 'number', default: 0.055, min: 0.0, max: 0.14, step: 0.005 },
    { key: 'speed', label: 'Speed', type: 'number', default: 1.0, min: 0.3, max: 2.2, step: 0.1, unit: 'x' },
  ],
  variants: [
    { name: 'Cyber Chromatic', params: { color: '#38bdf8', color2: '#f43f5e', turbulence: 0.055 } },
    { name: 'Solar Nova', params: { color: '#facc15', color2: '#f97316', thickness: 0.1 } },
    { name: 'EMP Pulse', params: { color: '#22d3ee', color2: '#818cf8', turbulence: 0.09 } },
  ],
  fragmentShader: `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform float u_progress;
uniform vec2 u_resolution;
uniform vec2 u_center;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform float u_thickness;
uniform float u_turbulence;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 aspect = vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0);
  vec2 p = (v_uv - u_center) * aspect;
  float r = length(p);
  float angle = atan(p.y, p.x);

  float prog = clamp(u_progress, 0.0, 1.0);
  float eased = 1.0 - pow(1.0 - prog, 3.0);
  float fade = 1.0 - prog * prog;

  float n = noise(vec2(cos(angle) * 4.5, sin(angle) * 4.5) + vec2(u_time * 3.0));
  float targetR = mix(0.03, 0.46, eased) + (n - 0.5) * u_turbulence * (0.4 + eased);

  // Chromatic RGB ring separation
  float w = max(0.008, u_thickness * (1.0 - prog * 0.45));
  float bandA = exp(-pow((r - targetR) / w, 2.0));
  float bandB = exp(-pow((r - (targetR - 0.022)) / (w * 1.15), 2.0));
  float coreLine = exp(-pow((r - targetR) / (w * 0.3), 2.0));

  vec3 col = u_color1 * bandA * 1.25 + u_color2 * bandB * 1.05 + vec3(1.0) * coreLine * 0.9;
  float alpha = clamp((bandA + bandB * 0.75 + coreLine * 0.6) * fade, 0.0, 1.0);

  gl_FragColor = vec4(col * fade, alpha);
}
`,
  uniforms(_state, params, h) {
    const [r1, g1, b1] = h.hexToRgb(String(params.color));
    const [r2, g2, b2] = h.hexToRgb(String(params.color2));
    return {
      u_color1: [r1 / 255, g1 / 255, b1 / 255],
      u_color2: [r2 / 255, g2 / 255, b2 / 255],
      u_thickness: Number(params.thickness),
      u_turbulence: Number(params.turbulence),
    };
  },
};

export const shaderEffects: WebGLEffectDef[] = [
  arcanePortal,
  energyShield,
  plasmaShockwave,
];
