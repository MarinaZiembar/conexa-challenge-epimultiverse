import { render } from '@testing-library/react';
import { Object3D, PerspectiveCamera } from 'three';
import { REST_POSITION } from './camera-path';
import { CameraRig, type CameraMode } from './camera-rig';
import { TRANSITION } from '@/store/experience.store';

type Frame = (
  state: { clock: { elapsedTime: number }; pointer: { x: number; y: number } },
  delta: number,
) => void;

let mockFrame: Frame = () => undefined;
const mockCamera = new PerspectiveCamera();
const mockSize = { width: 1600, height: 900 };

jest.mock('@react-three/fiber', () => ({
  useFrame: (callback: Frame) => {
    mockFrame = callback;
  },
  useThree: (select: (state: { camera: PerspectiveCamera; size: typeof mockSize }) => unknown) =>
    select({ camera: mockCamera, size: mockSize }),
}));

const tick = (frames: number, delta = 1 / 60) => {
  for (let i = 0; i < frames; i++) {
    mockFrame({ clock: { elapsedTime: i * delta }, pointer: { x: 0.5, y: 0.5 } }, delta);
  }
};

const portal = () => {
  const object = new Object3D();
  object.position.set(0, 0.02, 0.03);
  object.updateMatrixWorld();
  return { current: object };
};

const renderRig = (
  mode: CameraMode,
  portalRef: { current: Object3D | null } = portal(),
  animate = true,
) => {
  const onCover = jest.fn();
  const onDone = jest.fn();
  render(
    <CameraRig
      mode={mode}
      animate={animate}
      portalRef={portalRef}
      onCover={onCover}
      onDone={onDone}
    />,
  );
  return { onCover, onDone };
};

const framesFor = (ms: number) => Math.ceil(ms / (1000 / 60)) + 2;

beforeEach(() => mockCamera.position.set(0, 0, 5));

describe('CameraRig', () => {
  it('settles at the rest pose with a gentle parallax', () => {
    renderRig('rest');
    tick(300);
    expect(mockCamera.position.distanceTo(REST_POSITION)).toBeLessThan(0.06);
    expect(mockCamera.position.x).toBeGreaterThan(0);
  });

  it('stays exactly at rest when it should not animate', () => {
    renderRig('rest', portal(), false);
    tick(300);
    expect(mockCamera.position.distanceTo(REST_POSITION)).toBeLessThan(0.001);
  });

  it('zooms into the portal, covers the screen and finishes', () => {
    const { onCover, onDone } = renderRig('entering');
    tick(framesFor(TRANSITION.fadeText));
    expect(onCover).not.toHaveBeenCalled();
    tick(framesFor(TRANSITION.zoom));
    expect(onCover).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(mockCamera.position.distanceTo(REST_POSITION)).toBeGreaterThan(0.5);
  });

  it('zooms out of the portal back to rest without covering', () => {
    const { onCover, onDone } = renderRig('leaving');
    tick(1);
    expect(mockCamera.position.distanceTo(REST_POSITION)).toBeGreaterThan(0.5);
    tick(framesFor(TRANSITION.zoom));
    expect(onCover).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(mockCamera.position.distanceTo(REST_POSITION)).toBeLessThan(0.001);
  });

  it('does not skip the zoom when a frame takes too long', () => {
    const { onDone } = renderRig('entering');
    tick(3, 2);
    expect(onDone).not.toHaveBeenCalled();
  });

  it('pulls the camera back on narrow screens so the gun fits', () => {
    mockSize.width = 390;
    mockSize.height = 844;
    renderRig('rest', portal(), false);
    tick(300);
    expect(mockCamera.position.z).toBeGreaterThan(REST_POSITION.z + 0.3);
    mockSize.width = 1600;
    mockSize.height = 900;
  });

  it('waits at rest until the portal exists', () => {
    const { onDone } = renderRig('entering', { current: null });
    tick(framesFor(TRANSITION.fadeText + TRANSITION.zoom));
    expect(onDone).not.toHaveBeenCalled();
  });
});
