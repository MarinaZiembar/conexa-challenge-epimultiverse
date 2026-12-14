export type PortalPalette = {
  dark: [number, number, number];
  mid: [number, number, number];
  light: [number, number, number];
  highlight: [number, number, number];
  accent: [number, number, number];
};

const hex = (value: string): [number, number, number] => {
  const number = Number.parseInt(value.slice(1), 16);
  return [((number >> 16) & 255) / 255, ((number >> 8) & 255) / 255, (number & 255) / 255];
};

export const PORTAL_PALETTE: PortalPalette = {
  dark: hex('#0e5a45'),
  mid: hex('#2a8fa0'),
  light: hex('#4fb58a'),
  highlight: hex('#b5b860'),
  accent: hex('#8ee03a'),
};

export const WINDOW_PALETTE: PortalPalette = {
  dark: hex('#4fb8a4'),
  mid: hex('#5fc277'),
  light: hex('#74c96c'),
  highlight: hex('#b5c86a'),
  accent: hex('#9fe356'),
};

export const PORTAL_NOISE = /* glsl */ `
uniform vec3 uDark;
uniform vec3 uMid;
uniform vec3 uLight;
uniform vec3 uHighlight;
uniform vec3 uAccent;
uniform float uGlow;

float portalHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float portalNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = portalHash(i);
  float b = portalHash(i + vec2(1.0, 0.0));
  float c = portalHash(i + vec2(0.0, 1.0));
  float d = portalHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float portalFbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * portalNoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    amplitude *= 0.5;
  }
  return value;
}

float portalCaustic(vec2 p, float time) {
  vec2 i = p;
  float c = 1.0;
  for (int n = 0; n < 4; n++) {
    float t = time * (1.0 - 3.5 / float(n + 1));
    i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1.0 / length(vec2((p.x - 250.0) / (sin(i.x + t) * 200.0), (p.y - 250.0) / (cos(i.y + t) * 200.0)));
  }
  c = 1.17 - pow(c / 4.0, 1.4);
  return clamp(pow(abs(c), 8.0), 0.0, 1.5);
}

vec3 portalGradient(float t) {
  vec3 color = mix(uDark, uMid, smoothstep(0.0, 0.14, t));
  color = mix(color, uLight, smoothstep(0.16, 0.36, t));
  return mix(color, uAccent, smoothstep(0.42, 0.75, t));
}

vec3 portalBase(vec2 uv, float time) {
  vec2 stretched = vec2(uv.x * 1.8, uv.y * 0.55);
  vec2 q = vec2(
    portalFbm(stretched + vec2(0.0, time * 0.08)),
    portalFbm(stretched + vec2(5.2, 1.3) - time * 0.06)
  );
  float f = portalFbm(stretched + 1.8 * q + vec2(time * 0.03, 0.0));
  float band = 0.18 * sin(uv.x * 1.7 + q.y * 3.0 + time * 0.05);
  vec3 color = portalGradient(smoothstep(0.22, 0.7, f) + band);
  return mix(color, uHighlight, smoothstep(0.5, 0.7, q.x) * smoothstep(0.35, 0.6, f) * 0.6);
}

vec3 portalColor(vec2 uv, float time) {
  vec3 color = portalBase(uv, time);
  vec2 p = uv * 4.0 + vec2(37.0, 17.0);
  float t = time * 0.45;
  vec2 shift = vec2(0.035, 0.02);
  float red = portalCaustic(p + shift, t);
  float green = portalCaustic(p, t);
  float blue = portalCaustic(p - shift, t);
  vec3 light = mix(uAccent, vec3(0.95, 1.0, 0.85), 0.55);
  vec3 lines = vec3(red, green, blue) * light;
  return color + lines * (0.55 + 0.35 * uGlow);
}
`;

export const FULLSCREEN_VERTEX = /* glsl */ `
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export const FULLSCREEN_FRAGMENT = /* glsl */ `
precision mediump float;
uniform float uTime;
uniform vec2 uResolution;
varying vec2 vUv;
${PORTAL_NOISE}

void main() {
  vec2 uv = vUv;
  uv.x *= uResolution.x / max(uResolution.y, 1.0);
  gl_FragColor = vec4(portalColor(uv * 1.6, uTime), 1.0);
}
`;
