import { ShaderMaterial, type Material } from 'three';

export function setUniform(material: Material | Material[], name: string, value: number) {
  if (material instanceof ShaderMaterial && material.uniforms[name]) {
    material.uniforms[name].value = value;
  }
}

export const setTime = (material: Material | Material[], time: number) =>
  setUniform(material, 'uTime', time);
