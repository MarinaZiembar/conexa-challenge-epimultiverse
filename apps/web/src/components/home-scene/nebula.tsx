'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { AdditiveBlending, Color, ShaderMaterial, type Mesh } from 'three';
import { setTime } from './uniforms';

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
uniform float uOpacity;
uniform float uSeed;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.1; a *= 0.5; } return v; }

void main() {
  vec2 p = vUv * 3.0 + uSeed;
  float cloud = fbm(p + vec2(uTime * 0.01, -uTime * 0.006) + fbm(p * 1.5));
  float fade = smoothstep(0.5, 0.0, length(vUv - 0.5));
  float alpha = smoothstep(0.45, 0.85, cloud) * fade * uOpacity;
  gl_FragColor = vec4(uColor, alpha);
}
`;

const CLOUDS = [
  { color: '#013ff6', position: [-2.6, -1.2, -7] as const, scale: 9, opacity: 0.22, seed: 1.3 },
  { color: '#3fb51f', position: [3, 1.6, -8] as const, scale: 10, opacity: 0.16, seed: 4.7 },
  { color: '#6b3a8a', position: [0.5, 0.4, -10] as const, scale: 12, opacity: 0.12, seed: 8.1 },
];

function Cloud({ cloud, animate }: { cloud: (typeof CLOUDS)[number]; animate: boolean }) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new Color(cloud.color) },
          uOpacity: { value: cloud.opacity },
          uSeed: { value: cloud.seed },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [cloud],
  );

  const mesh = useRef<Mesh>(null);

  useFrame((state) => {
    if (animate && mesh.current) {
      setTime(mesh.current.material, state.clock.elapsedTime);
    }
  });

  return (
    <mesh ref={mesh} position={cloud.position} scale={cloud.scale} material={material}>
      <planeGeometry args={[1, 0.6]} />
    </mesh>
  );
}

export function Nebula({ count, animate }: { count: number; animate: boolean }) {
  return (
    <group>
      {CLOUDS.slice(0, count).map((cloud) => (
        <Cloud key={cloud.seed} cloud={cloud} animate={animate} />
      ))}
    </group>
  );
}
