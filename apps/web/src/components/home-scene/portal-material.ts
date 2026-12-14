import { Color, DoubleSide, LatheGeometry, Vector2, type ShaderMaterialParameters } from 'three';
import { PORTAL_NOISE, PORTAL_PALETTE } from '@/shared/portal/portal-shader';

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
${PORTAL_NOISE}

void main() {
  vec3 color = portalColor(vec2(vUv.x * 6.0, vUv.y * 3.2), uTime * 1.6);
  gl_FragColor = vec4(color * (1.0 + 0.35 * uGlow), 1.0);
  #include <colorspace_fragment>
}
`;

const CHAMBER_PROFILE = [
  new Vector2(0.0001, 0.0008),
  new Vector2(0.0192, 0.0008),
  new Vector2(0.0192, 0.039),
  new Vector2(0.0175, 0.048),
  new Vector2(0.0125, 0.055),
  new Vector2(0.0055, 0.059),
  new Vector2(0.0001, 0.0598),
];

export const createChamberGeometry = () => new LatheGeometry(CHAMBER_PROFILE, 48);

export const portalMaterialParameters = (): ShaderMaterialParameters => ({
  vertexShader: VERTEX,
  fragmentShader: FRAGMENT,
  side: DoubleSide,
  toneMapped: false,
  uniforms: {
    uTime: { value: 0 },
    uGlow: { value: 0 },
    uDark: { value: new Color(...PORTAL_PALETTE.dark) },
    uMid: { value: new Color(...PORTAL_PALETTE.mid) },
    uLight: { value: new Color(...PORTAL_PALETTE.light) },
    uHighlight: { value: new Color(...PORTAL_PALETTE.highlight) },
    uAccent: { value: new Color(...PORTAL_PALETTE.accent) },
  },
});
