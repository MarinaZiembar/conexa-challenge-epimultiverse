'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Vector3, type Camera, type Object3D } from 'three';
import {
  COVER_AT,
  easeInOutCubic,
  insidePortal,
  progressAt,
  REST_TARGET,
  restPosition,
} from './camera-path';
import { TRANSITION } from '@/store/experience.store';

export type CameraMode = 'rest' | 'entering' | 'leaving';

type CameraRigProps = {
  mode: CameraMode;
  animate: boolean;
  portalRef: { current: Object3D | null };
  onCover: () => void;
  onDone: () => void;
};

const MAX_STEP = 1 / 30;
const portalWorld = new Vector3();
const lookTarget = new Vector3();
const restWithParallax = new Vector3();

type Frame = { elapsedTime: number; pointer: { x: number; y: number } };

function restPose(camera: Camera, rest: Vector3, frame: Frame, animate: boolean, ease: number) {
  restWithParallax.copy(rest);
  if (animate) {
    const time = frame.elapsedTime;
    restWithParallax.x += frame.pointer.x * 0.035 + Math.sin(time * 0.07) * 0.01;
    restWithParallax.y += frame.pointer.y * 0.025 + Math.cos(time * 0.05) * 0.006;
  }
  camera.position.lerp(restWithParallax, ease);
  camera.lookAt(REST_TARGET);
}

export function travelProgress(mode: Exclude<CameraMode, 'rest'>, elapsed: number) {
  const delay = mode === 'entering' ? TRANSITION.fadeText : 0;
  const raw = progressAt(elapsed, delay, TRANSITION.zoom);
  return { raw, eased: easeInOutCubic(mode === 'entering' ? raw : 1 - raw) };
}

function travelPose(camera: Camera, rest: Vector3, portal: Object3D, eased: number) {
  portal.getWorldPosition(portalWorld);
  const inside = insidePortal(portalWorld);
  camera.position.lerpVectors(rest, inside.position, eased);
  lookTarget.lerpVectors(REST_TARGET, inside.target, eased);
  camera.lookAt(lookTarget);
}

export function CameraRig({ mode, animate, portalRef, onCover, onDone }: CameraRigProps) {
  const camera = useThree((state) => state.camera);
  const aspect = useThree((state) => state.size.width / Math.max(state.size.height, 1));
  const rest = useMemo(() => restPosition(aspect), [aspect]);
  const elapsed = useRef(0);
  const flags = useRef({ covered: false, done: false });

  useEffect(() => {
    elapsed.current = 0;
    flags.current = { covered: false, done: false };
  }, [mode]);

  useFrame((state, delta) => {
    const portal = portalRef.current;
    const frame = { elapsedTime: state.clock.elapsedTime, pointer: state.pointer };
    if (mode === 'rest' || !portal) {
      restPose(camera, rest, frame, animate, 1 - Math.exp(-delta * 3));
      return;
    }
    elapsed.current += Math.min(delta, MAX_STEP) * 1000;
    const { raw, eased } = travelProgress(mode, elapsed.current);
    travelPose(camera, rest, portal, eased);
    if (mode === 'entering' && raw >= COVER_AT && !flags.current.covered) {
      flags.current.covered = true;
      onCover();
    }
    if (raw >= 1 && !flags.current.done) {
      flags.current.done = true;
      onDone();
    }
  });

  return null;
}
