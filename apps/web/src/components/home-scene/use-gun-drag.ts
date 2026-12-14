import type { ThreeEvent } from '@react-three/fiber';
import { useEffect, useRef } from 'react';

export const LIMITS = { yaw: 0.9, pitch: 0.35 };
const DRAG_SPEED = { yaw: 0.008, pitch: 0.005 };
export const CLICK_TOLERANCE = 6;

export type DragState = {
  active: boolean;
  moved: number;
  x: number;
  y: number;
  yaw: number;
  pitch: number;
};

export const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

export function applyDrag(state: DragState, x: number, y: number) {
  const dx = x - state.x;
  const dy = y - state.y;
  state.moved += Math.abs(dx) + Math.abs(dy);
  state.yaw = clamp(state.yaw + dx * DRAG_SPEED.yaw, LIMITS.yaw);
  state.pitch = clamp(state.pitch + dy * DRAG_SPEED.pitch, LIMITS.pitch);
  state.x = x;
  state.y = y;
}

export function useGunDrag(onClick: () => void, invalidate: () => void) {
  const drag = useRef<DragState>({ active: false, moved: 0, x: 0, y: 0, yaw: 0, pitch: 0 });

  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (drag.current.active) {
        applyDrag(drag.current, event.clientX, event.clientY);
        invalidate();
      }
    };
    const up = () => {
      const state = drag.current;
      if (state.active && state.moved < CLICK_TOLERANCE) {
        onClick();
      }
      state.active = false;
      document.body.style.cursor = '';
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [onClick, invalidate]);

  const start = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    Object.assign(drag.current, { active: true, moved: 0, x: event.clientX, y: event.clientY });
    document.body.style.cursor = 'grabbing';
  };

  return { drag, start };
}
