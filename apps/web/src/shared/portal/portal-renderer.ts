import { FULLSCREEN_FRAGMENT, FULLSCREEN_VERTEX, type PortalPalette } from './portal-shader';

export type PortalRenderer = {
  render: (time: number, glow: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

type Uniforms = Record<'time' | 'resolution' | 'glow', WebGLUniformLocation | null>;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('No se pudo crear el shader');
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? 'Error de compilación');
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  if (!program) {
    throw new Error('No se pudo crear el programa');
  }
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, FULLSCREEN_VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FULLSCREEN_FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'Error de enlace');
  }
  return program;
}

function setPalette(gl: WebGLRenderingContext, program: WebGLProgram, palette: PortalPalette) {
  const entries: [string, [number, number, number]][] = [
    ['uDark', palette.dark],
    ['uMid', palette.mid],
    ['uLight', palette.light],
    ['uHighlight', palette.highlight],
    ['uAccent', palette.accent],
  ];
  entries.forEach(([name, color]) => gl.uniform3fv(gl.getUniformLocation(program, name), color));
}

function drawTriangle(gl: WebGLRenderingContext, program: WebGLProgram) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  return buffer;
}

export function createPortalRenderer(
  canvas: HTMLCanvasElement,
  palette: PortalPalette,
): PortalRenderer | null {
  const gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    powerPreference: 'low-power',
  });
  if (!gl) {
    return null;
  }

  try {
    const program = createProgram(gl);
    gl.useProgram(program);
    setPalette(gl, program, palette);
    const buffer = drawTriangle(gl, program);
    const uniforms: Uniforms = {
      time: gl.getUniformLocation(program, 'uTime'),
      resolution: gl.getUniformLocation(program, 'uResolution'),
      glow: gl.getUniformLocation(program, 'uGlow'),
    };

    return {
      render: (time, glow) => {
        gl.uniform1f(uniforms.time, time);
        gl.uniform1f(uniforms.glow, glow);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      resize: (width, height) => {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uniforms.resolution, width, height);
      },
      dispose: () => {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
      },
    };
  } catch {
    return null;
  }
}
