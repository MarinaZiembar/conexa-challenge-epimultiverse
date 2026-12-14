'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  ShaderMaterial,
  type Points,
} from 'three';
import { setTime } from './uniforms';

type Layer = {
  count: number;
  size: [number, number];
  alpha: [number, number];
  depth: [number, number];
  seed: number;
};

const VERTEX = /* glsl */ `
attribute float aSize;
attribute float aAlpha;
attribute float aSeed;
attribute vec3 aColor;
uniform float uTime;
uniform float uPixelRatio;
varying float vAlpha;
varying vec3 vColor;

void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = aSize * uPixelRatio * (6.0 / -mvPosition.z);
  float twinkle = 0.7 + 0.3 * sin(uTime * (0.4 + aSeed * 1.3) + aSeed * 6.2831);
  vAlpha = aAlpha * twinkle;
  vColor = aColor;
}
`;

const FRAGMENT = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;

void main() {
  float distance = length(gl_PointCoord - 0.5);
  float alpha = smoothstep(0.5, 0.0, distance) * vAlpha;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(vColor, alpha);
}
`;

const TINTS: [number, number, number][] = [
  [1, 1, 1],
  [0.78, 0.86, 1],
  [1, 0.9, 0.78],
  [0.85, 1, 0.75],
];

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const between = (next: () => number, [min, max]: [number, number]) => min + next() * (max - min);

export function buildLayer({ count, size, alpha, depth, seed }: Layer) {
  const next = random(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const z = -between(next, depth);
    const spread = Math.abs(z) * 0.75 + 1;
    positions.set([(next() - 0.5) * spread * 2.2, (next() - 0.5) * spread * 1.4, z], i * 3);
    colors.set(TINTS[Math.floor(next() * TINTS.length)] ?? [1, 1, 1], i * 3);
    sizes[i] = between(next, size);
    alphas[i] = between(next, alpha);
    seeds[i] = next();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new BufferAttribute(sizes, 1));
  geometry.setAttribute('aAlpha', new BufferAttribute(alphas, 1));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
  return geometry;
}

function StarLayer({ layer, animate }: { layer: Layer; animate: boolean }) {
  const points = useRef<Points>(null);
  const geometry = useMemo(() => buildLayer(layer), [layer]);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.5) },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [],
  );

  useFrame((state, delta) => {
    if (!animate || !points.current) {
      return;
    }
    setTime(points.current.material, state.clock.elapsedTime);
    points.current.rotation.z += delta * 0.004 * (1 + layer.seed / 1000);
  });

  return <points ref={points} geometry={geometry} material={material} />;
}

export function Starfield({
  stars,
  dust,
  animate,
}: {
  stars: number;
  dust: number;
  animate: boolean;
}) {
  const layers = useMemo(() => {
    const result: Layer[] = [
      { count: stars, size: [2.4, 4.6], alpha: [0.7, 1], depth: [2, 9], seed: 7 },
    ];
    if (dust > 0) {
      result.push({
        count: dust,
        size: [0.7, 1.5],
        alpha: [0.25, 0.6],
        depth: [1.5, 12],
        seed: 99,
      });
    }
    return result;
  }, [stars, dust]);

  return (
    <group>
      {layers.map((layer) => (
        <StarLayer key={layer.seed} layer={layer} animate={animate} />
      ))}
    </group>
  );
}
