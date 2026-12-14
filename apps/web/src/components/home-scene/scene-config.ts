export type SceneQuality = 'high' | 'medium' | 'low';

export type SceneConfig = {
  stars: number;
  dust: number;
  nebulae: number;
  dpr: [number, number];
  multisampling: number;
  frameloop: 'always' | 'demand';
  animate: boolean;
};

type Device = {
  cores?: number;
  memory?: number;
  width: number;
};

export function initialQuality({ cores = 8, memory = 8, width }: Device): SceneQuality {
  if (cores <= 2 || memory <= 2) {
    return 'low';
  }
  return cores <= 4 || memory <= 4 || width < 768 ? 'medium' : 'high';
}

const QUALITY: Record<SceneQuality, Omit<SceneConfig, 'frameloop' | 'animate'>> = {
  high: { stars: 120, dust: 1600, nebulae: 3, dpr: [1, 1.5], multisampling: 4 },
  medium: { stars: 110, dust: 600, nebulae: 2, dpr: [1, 1.25], multisampling: 0 },
  low: { stars: 90, dust: 0, nebulae: 1, dpr: [1, 1], multisampling: 0 },
};

export function sceneConfig(quality: SceneQuality, reducedMotion: boolean): SceneConfig {
  return {
    ...QUALITY[quality],
    frameloop: reducedMotion ? 'demand' : 'always',
    animate: !reducedMotion,
  };
}

export const lowerQuality = (quality: SceneQuality): SceneQuality =>
  quality === 'high' ? 'medium' : 'low';

export function readDevice(): Device {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return { cores: nav.hardwareConcurrency, memory: nav.deviceMemory, width: window.innerWidth };
}

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|software|basic render/i;

export function isSoftwareRenderer(renderer: string) {
  return SOFTWARE_RENDERER.test(renderer);
}

function rendererName(gl: WebGLRenderingContext) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
}

export function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') ??
      canvas.getContext('webgl')) as WebGLRenderingContext | null;
    return Boolean(gl) && !isSoftwareRenderer(rendererName(gl!));
  } catch {
    return false;
  }
}
