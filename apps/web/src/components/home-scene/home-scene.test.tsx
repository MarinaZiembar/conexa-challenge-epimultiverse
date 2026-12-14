import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import HomeScene, { performanceBounds } from './home-scene';

type CanvasProps = {
  children: ReactNode;
  frameloop: string;
  dpr: [number, number];
  'aria-hidden': 'true' | 'false';
};

jest.mock('@react-three/fiber', () => ({
  Canvas: ({ frameloop, dpr, 'aria-hidden': hidden }: CanvasProps) => (
    <div
      data-testid="canvas"
      data-frameloop={frameloop}
      data-dpr={dpr.join()}
      aria-hidden={hidden}
    />
  ),
  useFrame: jest.fn(),
  useThree: jest.fn(),
  createPortal: jest.fn(),
}));
jest.mock('@react-three/drei', () => ({
  PerformanceMonitor: () => null,
  Float: () => null,
  useGLTF: Object.assign(jest.fn(), { preload: jest.fn() }),
}));
jest.mock('@react-three/postprocessing', () => ({ EffectComposer: () => null }));
jest.mock('postprocessing', () => ({ Effect: class {} }));
jest.mock('three/examples/jsm/environments/RoomEnvironment.js', () => ({
  RoomEnvironment: class {},
}));

const props = {
  mode: 'rest' as const,
  onReady: jest.fn(),
  onActivate: jest.fn(),
  onCover: jest.fn(),
  onDone: jest.fn(),
};

describe('HomeScene', () => {
  it('hides the canvas from assistive technology and caps the pixel ratio', () => {
    render(<HomeScene {...props} reducedMotion={false} />);
    const canvas = screen.getByTestId('canvas');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(Number(canvas.dataset.dpr?.split(',')[1])).toBeLessThanOrEqual(1.5);
    expect(canvas).toHaveAttribute('data-frameloop', 'always');
  });

  it('renders a static frame with reduced motion', () => {
    render(<HomeScene {...props} reducedMotion />);
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-frameloop', 'demand');
  });

  it('only lowers the quality when the frame rate really drops', () => {
    expect(performanceBounds(60)).toEqual([35, 70]);
    expect(performanceBounds(120)).toEqual([45, 100]);
  });

  it('keeps animating with motion allowed, whatever the quality', () => {
    render(<HomeScene {...props} mode="entering" reducedMotion={false} />);
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-frameloop', 'always');
  });
});
