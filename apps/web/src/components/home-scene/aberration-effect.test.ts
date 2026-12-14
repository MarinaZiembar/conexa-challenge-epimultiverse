import { Vector2 } from 'three';
import { BASE_ABERRATION, MouseAberrationEffect } from './aberration-effect';

describe('MouseAberrationEffect', () => {
  it('starts subtle, centred and without the mouse boost', () => {
    const effect = new MouseAberrationEffect();
    expect(effect.uniforms.get('uBase')?.value).toBe(BASE_ABERRATION);
    expect(effect.uniforms.get('uBoost')?.value).toBe(0);
    expect(effect.uniforms.get('uMouse')?.value).toEqual(new Vector2(0.5, 0.5));
    expect(BASE_ABERRATION).toBeLessThan(0.01);
  });
});
