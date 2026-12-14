import {
  initialQuality,
  isSoftwareRenderer,
  lowerQuality,
  sceneConfig,
  supportsWebGL,
} from './scene-config';

describe('scene config', () => {
  it.each([
    [{ cores: 2, memory: 8, width: 1440 }, 'low'],
    [{ cores: 8, memory: 2, width: 1440 }, 'low'],
    [{ cores: 4, memory: 8, width: 1440 }, 'medium'],
    [{ cores: 8, memory: 8, width: 600 }, 'medium'],
    [{ cores: 8, memory: 8, width: 1440 }, 'high'],
    [{ width: 1440 }, 'high'],
  ] as const)('picks the quality for %o', (device, quality) => {
    expect(initialQuality(device)).toBe(quality);
  });

  it('keeps between 80 and 120 bright stars and a DPR of 1.5 at most', () => {
    for (const quality of ['high', 'medium', 'low'] as const) {
      const config = sceneConfig(quality, false);
      expect(config.stars).toBeGreaterThanOrEqual(80);
      expect(config.stars).toBeLessThanOrEqual(120);
      expect(config.dpr[1]).toBeLessThanOrEqual(1.5);
    }
  });

  it('renders a static frame on demand with reduced motion', () => {
    expect(sceneConfig('high', true)).toMatchObject({ frameloop: 'demand', animate: false });
    expect(sceneConfig('high', false)).toMatchObject({ frameloop: 'always', animate: true });
  });

  it('drops the dust before anything else when the device struggles', () => {
    expect(lowerQuality('high')).toBe('medium');
    expect(lowerQuality('medium')).toBe('low');
    expect(lowerQuality('low')).toBe('low');
    expect(sceneConfig('low', false).dust).toBe(0);
  });

  it('detects hardware accelerated WebGL', () => {
    const context = (renderer: string) =>
      ({
        RENDERER: 1,
        getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 2 }),
        getParameter: () => renderer,
      }) as unknown as RenderingContext;
    const getContext = jest.spyOn(HTMLCanvasElement.prototype, 'getContext');
    getContext.mockReturnValue(null);
    expect(supportsWebGL()).toBe(false);
    getContext.mockReturnValue(context('ANGLE (Apple, Apple M1, OpenGL 4.1)'));
    expect(supportsWebGL()).toBe(true);
    getContext.mockReturnValue(context('Google SwiftShader'));
    expect(supportsWebGL()).toBe(false);
    getContext.mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(supportsWebGL()).toBe(false);
    getContext.mockRestore();
  });

  it('recognises software renderers', () => {
    expect(isSoftwareRenderer('llvmpipe (LLVM 15.0.7, 256 bits)')).toBe(true);
    expect(isSoftwareRenderer('Microsoft Basic Render Driver')).toBe(true);
    expect(isSoftwareRenderer('NVIDIA GeForce RTX 3060')).toBe(false);
  });
});
