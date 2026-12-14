import { Vector3 } from 'three';

export const REST_POSITION = new Vector3(0, 0.015, 0.62);
export const REST_TARGET = new Vector3(0, 0, 0);
export const COVER_AT = 0.82;

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function progressAt(elapsed: number, delay: number, duration: number) {
  return Math.min(1, Math.max(0, (elapsed - delay) / duration));
}

export function insidePortal(portal: Vector3) {
  return {
    position: portal.clone().add(new Vector3(0, 0.012, 0.004)),
    target: portal.clone().add(new Vector3(0, -0.02, -0.002)),
  };
}
