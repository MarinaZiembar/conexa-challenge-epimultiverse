import { Vector3 } from 'three';
import {
  easeInOutCubic,
  GUN_HALF_WIDTH,
  insidePortal,
  progressAt,
  REST_POSITION,
  restPosition,
} from './camera-path';
import { travelProgress } from './camera-rig';
import { TRANSITION } from '@/store/experience.store';

jest.mock('@react-three/fiber', () => ({ useFrame: jest.fn(), useThree: jest.fn() }));

describe('camera path', () => {
  it('eases in and out', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBe(0.5);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeInOutCubic(0.25)).toBeLessThan(0.25);
  });

  it('clamps the progress', () => {
    expect(progressAt(-100, 0, 1000)).toBe(0);
    expect(progressAt(500, 0, 1000)).toBe(0.5);
    expect(progressAt(1500, 300, 1000)).toBe(1);
  });

  it('waits for the text fade before zooming in and zooms out right away', () => {
    expect(travelProgress('entering', TRANSITION.fadeText).raw).toBe(0);
    expect(travelProgress('entering', TRANSITION.fadeText + TRANSITION.zoom)).toEqual({
      raw: 1,
      eased: 1,
    });
    expect(travelProgress('leaving', 0)).toEqual({ raw: 0, eased: 1 });
    expect(travelProgress('leaving', TRANSITION.zoom)).toEqual({ raw: 1, eased: 0 });
  });

  it('places the camera inside the chamber looking down', () => {
    const portal = new Vector3(0, 0.02, 0.03);
    const { position, target } = insidePortal(portal);
    expect(position.y).toBeGreaterThan(portal.y);
    expect(target.y).toBeLessThan(portal.y);
  });

  it('keeps the desktop framing and zooms out only when the screen is narrow', () => {
    expect(restPosition(16 / 9).z).toBe(REST_POSITION.z);
    expect(restPosition(1).z).toBe(REST_POSITION.z);
    const phone = restPosition(390 / 844);
    expect(phone.z).toBeGreaterThan(REST_POSITION.z);
    const visibleHalfWidth = Math.tan((15 * Math.PI) / 180) * (390 / 844) * phone.z;
    expect(visibleHalfWidth).toBeCloseTo(GUN_HALF_WIDTH);
  });
});
