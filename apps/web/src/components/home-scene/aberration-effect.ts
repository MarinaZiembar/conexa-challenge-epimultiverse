import { Effect } from 'postprocessing';
import { Uniform, Vector2 } from 'three';

const FRAGMENT = /* glsl */ `
uniform vec2 uMouse;
uniform float uBase;
uniform float uBoost;
uniform float uAspect;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec2 fromCenter = uv - 0.5;
  vec2 fromMouse = uv - uMouse;
  fromMouse.x *= uAspect;
  float nearMouse = 1.0 - smoothstep(0.0, 0.22, length(fromMouse));
  vec2 offset = fromCenter * uBase * (0.25 + length(fromCenter) * 2.0)
    + normalize(fromMouse + 1e-5) * uBoost * nearMouse * 0.006;
  float red = texture2D(inputBuffer, uv + offset).r;
  float blue = texture2D(inputBuffer, uv - offset).b;
  outputColor = vec4(red, inputColor.g, blue, inputColor.a);
}
`;

export const BASE_ABERRATION = 0.0035;

export class MouseAberrationEffect extends Effect {
  constructor() {
    super('MouseAberrationEffect', FRAGMENT, {
      uniforms: new Map<string, Uniform>([
        ['uMouse', new Uniform(new Vector2(0.5, 0.5))],
        ['uBase', new Uniform(BASE_ABERRATION)],
        ['uBoost', new Uniform(0)],
        ['uAspect', new Uniform(1)],
      ]),
    });
  }
}
