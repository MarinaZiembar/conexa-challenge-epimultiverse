import { buildLayer } from './starfield';

jest.mock('@react-three/fiber', () => ({ useFrame: jest.fn() }));

const layer = {
  count: 50,
  size: [1, 3] as [number, number],
  alpha: [0.2, 0.8] as [number, number],
  depth: [2, 9] as [number, number],
  seed: 7,
};

describe('buildLayer', () => {
  it('creates one point per star with its attributes', () => {
    const geometry = buildLayer(layer);
    expect(geometry.getAttribute('position').count).toBe(50);
    expect(geometry.getAttribute('aSize').count).toBe(50);
    expect(geometry.getAttribute('aAlpha').count).toBe(50);
  });

  it('keeps sizes, opacity and depth within range', () => {
    const geometry = buildLayer(layer);
    const sizes = Array.from(geometry.getAttribute('aSize').array);
    const alphas = Array.from(geometry.getAttribute('aAlpha').array);
    const positions = geometry.getAttribute('position');
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(1);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(3);
    expect(Math.min(...alphas)).toBeGreaterThanOrEqual(0.2);
    expect(Math.max(...alphas)).toBeLessThanOrEqual(0.8);
    for (let i = 0; i < positions.count; i++) {
      expect(positions.getZ(i)).toBeLessThanOrEqual(-2);
      expect(positions.getZ(i)).toBeGreaterThanOrEqual(-9);
    }
  });

  it('is deterministic for the same seed, so the sky does not jump between renders', () => {
    const first = buildLayer(layer);
    const second = buildLayer(layer);
    expect(Array.from(first.getAttribute('position').array)).toEqual(
      Array.from(second.getAttribute('position').array),
    );
  });
});
