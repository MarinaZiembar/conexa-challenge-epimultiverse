import { createPortalRenderer } from './portal-renderer';
import { WINDOW_PALETTE } from './portal-shader';

type Overrides = Partial<Record<'compiles' | 'links' | 'shader' | 'program', unknown>>;

function fakeGl({ compiles = true, links = true, shader = {}, program = {} }: Overrides = {}) {
  return {
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    COMPILE_STATUS: 3,
    LINK_STATUS: 4,
    ARRAY_BUFFER: 5,
    STATIC_DRAW: 6,
    FLOAT: 7,
    TRIANGLES: 8,
    createShader: jest.fn(() => shader),
    shaderSource: jest.fn(),
    compileShader: jest.fn(),
    getShaderParameter: jest.fn(() => compiles),
    getShaderInfoLog: jest.fn(() => 'syntax error'),
    createProgram: jest.fn(() => program),
    attachShader: jest.fn(),
    linkProgram: jest.fn(),
    getProgramParameter: jest.fn(() => links),
    getProgramInfoLog: jest.fn(() => 'link error'),
    useProgram: jest.fn(),
    getUniformLocation: jest.fn((_: unknown, name: string) => name),
    uniform3fv: jest.fn(),
    uniform1f: jest.fn(),
    uniform2f: jest.fn(),
    createBuffer: jest.fn(() => 'buffer'),
    bindBuffer: jest.fn(),
    bufferData: jest.fn(),
    getAttribLocation: jest.fn(() => 0),
    enableVertexAttribArray: jest.fn(),
    vertexAttribPointer: jest.fn(),
    drawArrays: jest.fn(),
    viewport: jest.fn(),
    deleteBuffer: jest.fn(),
    deleteProgram: jest.fn(),
  };
}

function canvasWith(gl: ReturnType<typeof fakeGl> | null) {
  const canvas = document.createElement('canvas');
  jest.spyOn(canvas, 'getContext').mockReturnValue(gl as unknown as RenderingContext);
  return canvas;
}

describe('createPortalRenderer', () => {
  it('compiles the shader and sends the palette', () => {
    const gl = fakeGl();
    expect(createPortalRenderer(canvasWith(gl), WINDOW_PALETTE)).not.toBeNull();
    expect(gl.compileShader).toHaveBeenCalledTimes(2);
    expect(gl.uniform3fv).toHaveBeenCalledWith('uDark', WINDOW_PALETTE.dark);
    expect(gl.uniform3fv).toHaveBeenCalledWith('uAccent', WINDOW_PALETTE.accent);
  });

  it('draws a frame with the time and glow', () => {
    const gl = fakeGl();
    createPortalRenderer(canvasWith(gl), WINDOW_PALETTE)?.render(2.5, 1);
    expect(gl.uniform1f).toHaveBeenCalledWith('uTime', 2.5);
    expect(gl.uniform1f).toHaveBeenCalledWith('uGlow', 1);
    expect(gl.drawArrays).toHaveBeenCalledWith(gl.TRIANGLES, 0, 3);
  });

  it('resizes the drawing buffer and the resolution uniform', () => {
    const gl = fakeGl();
    const canvas = canvasWith(gl);
    createPortalRenderer(canvas, WINDOW_PALETTE)?.resize(320, 180);
    expect(canvas).toMatchObject({ width: 320, height: 180 });
    expect(gl.viewport).toHaveBeenCalledWith(0, 0, 320, 180);
    expect(gl.uniform2f).toHaveBeenCalledWith('uResolution', 320, 180);
  });

  it('frees the GPU resources', () => {
    const gl = fakeGl();
    createPortalRenderer(canvasWith(gl), WINDOW_PALETTE)?.dispose();
    expect(gl.deleteBuffer).toHaveBeenCalledWith('buffer');
    expect(gl.deleteProgram).toHaveBeenCalled();
  });

  it.each([
    ['there is no WebGL', null],
    ['a shader does not compile', fakeGl({ compiles: false })],
    ['the program does not link', fakeGl({ links: false })],
    ['the shader cannot be created', fakeGl({ shader: null })],
    ['the program cannot be created', fakeGl({ program: null })],
  ])('returns null when %s, so the CSS fallback stays', (_, gl) => {
    expect(createPortalRenderer(canvasWith(gl), WINDOW_PALETTE)).toBeNull();
  });
});
