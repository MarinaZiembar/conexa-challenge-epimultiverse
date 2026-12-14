import { MeshBasicMaterial, ShaderMaterial } from 'three';
import { setTime, setUniform } from './uniforms';

describe('uniforms', () => {
  it('updates existing uniforms only', () => {
    const material = new ShaderMaterial({ uniforms: { uTime: { value: 0 } } });
    setTime(material, 3);
    setUniform(material, 'uMissing', 1);
    expect(material.uniforms.uTime?.value).toBe(3);
    expect(material.uniforms.uMissing).toBeUndefined();
  });

  it('ignores other materials', () => {
    expect(() => setTime(new MeshBasicMaterial(), 1)).not.toThrow();
  });
});
