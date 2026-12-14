'use client';

import { useFrame } from '@react-three/fiber';
import { EffectComposer } from '@react-three/postprocessing';
import { useEffect, useMemo, useRef } from 'react';
import type { Vector2 } from 'three';
import { MouseAberrationEffect } from './aberration-effect';

export function Aberration({
  multisampling,
  animate,
}: {
  multisampling: number;
  animate: boolean;
}) {
  const effect = useMemo(() => new MouseAberrationEffect(), []);
  const lastMove = useRef(-10);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => () => effect.dispose(), [effect]);

  useFrame((state, delta) => {
    const { pointer, size, clock } = state;
    const moved = pointer.x !== lastPointer.current.x || pointer.y !== lastPointer.current.y;
    if (moved) {
      lastMove.current = clock.elapsedTime;
      lastPointer.current = { x: pointer.x, y: pointer.y };
    }
    const uniforms = effect.uniforms;
    (uniforms.get('uMouse')!.value as Vector2).set((pointer.x + 1) / 2, (pointer.y + 1) / 2);
    uniforms.get('uAspect')!.value = size.width / Math.max(size.height, 1);
    const active = animate && clock.elapsedTime - lastMove.current < 1.2 ? 1 : 0;
    const boost = uniforms.get('uBoost')!;
    boost.value += (active - (boost.value as number)) * (1 - Math.exp(-delta * 4));
  });

  return (
    <EffectComposer multisampling={multisampling}>
      <primitive object={effect} dispose={null} />
    </EffectComposer>
  );
}
