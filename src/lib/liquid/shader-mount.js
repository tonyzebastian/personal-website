// Runs one fragment shader over a full-canvas quad (WebGL 2), from the old
// Sundial site (sundial-web, lib/shader-mount.ts, after Paper's ShaderMount),
// trimmed to what the footer gradient uses (float and vec4 uniforms, no
// seed). dispose() also frees the WebGL context (releaseContext), as the
// site's other WebGL pieces do.
import { releaseContext } from '@/lib/webgl';

const VERTEX_SHADER_SOURCE = `#version 300 es
layout(location = 0) in vec4 a_position;

void main() {
  gl_Position = a_position;
}
`;

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('An error occurred compiling the shaders: ' + gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vertexSource, fragmentSource) {
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) return null;

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Unable to initialize the shader program: ' + gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.detachShader(program, vertexShader);
  gl.detachShader(program, fragmentShader);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  return program;
}

export class ShaderMount {
  program = null;
  uniformLocations = {};
  rafId = null;
  lastFrameTime = 0;
  totalAnimationTime = 0;
  speed = 1;
  hasBeenDisposed = false;
  resolutionChanged = true;
  resizeObserver = null;

  constructor(canvas, fragmentShader, uniforms = {}, speed = 1) {
    this.canvas = canvas;
    this.fragmentShader = fragmentShader;
    this.providedUniforms = uniforms;

    const gl = canvas.getContext('webgl2');
    if (!gl) {
      throw new Error('WebGL not supported');
    }
    this.gl = gl;

    this.initWebGL();
    this.setupResizeObserver();
    this.setSpeed(speed);
    this.canvas.setAttribute('data-paper-shaders', 'true');
  }

  initWebGL() {
    const program = createProgram(this.gl, VERTEX_SHADER_SOURCE, this.fragmentShader);
    if (!program) return;
    this.program = program;
    this.setupPositionAttribute();
    this.setupUniforms();
    this.updateProvidedUniforms();
  }

  setupPositionAttribute() {
    if (!this.program) return;
    const positionAttributeLocation = this.gl.getAttribLocation(this.program, 'a_position');
    const positionBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, positionBuffer);
    const positions = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1];
    this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(positions), this.gl.STATIC_DRAW);
    this.gl.enableVertexAttribArray(positionAttributeLocation);
    this.gl.vertexAttribPointer(positionAttributeLocation, 2, this.gl.FLOAT, false, 0, 0);
  }

  setupUniforms() {
    if (!this.program) return;
    this.uniformLocations = {
      u_time: this.gl.getUniformLocation(this.program, 'u_time'),
      u_pixelRatio: this.gl.getUniformLocation(this.program, 'u_pixelRatio'),
      u_resolution: this.gl.getUniformLocation(this.program, 'u_resolution'),
      ...Object.fromEntries(
        Object.keys(this.providedUniforms).map((key) => [key, this.gl.getUniformLocation(this.program, key)]),
      ),
    };
  }

  setupResizeObserver() {
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.canvas);
    this.handleResize();
  }

  handleResize() {
    const pixelRatio = window.devicePixelRatio;
    const newWidth = this.canvas.clientWidth * pixelRatio;
    const newHeight = this.canvas.clientHeight * pixelRatio;
    if (this.canvas.width !== newWidth || this.canvas.height !== newHeight) {
      this.canvas.width = newWidth;
      this.canvas.height = newHeight;
      this.resolutionChanged = true;
      this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
      this.render(performance.now());
    }
  }

  render = (currentTime) => {
    if (this.hasBeenDisposed || !this.program) return;

    const dt = currentTime - this.lastFrameTime;
    this.lastFrameTime = currentTime;

    if (this.speed !== 0) {
      this.totalAnimationTime += dt * this.speed;
    }

    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
    this.gl.useProgram(this.program);
    this.gl.uniform1f(this.uniformLocations.u_time, this.totalAnimationTime * 1e-3);

    if (this.resolutionChanged) {
      this.gl.uniform2f(this.uniformLocations.u_resolution, this.gl.canvas.width, this.gl.canvas.height);
      this.gl.uniform1f(this.uniformLocations.u_pixelRatio, window.devicePixelRatio);
      this.resolutionChanged = false;
    }

    this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);

    if (this.speed !== 0) {
      this.requestRender();
    } else {
      this.rafId = null;
    }
  };

  requestRender() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = requestAnimationFrame(this.render);
  }

  updateProvidedUniforms() {
    if (!this.program) return;
    this.gl.useProgram(this.program);
    Object.entries(this.providedUniforms).forEach(([key, value]) => {
      if (value === undefined) return;
      const location = this.uniformLocations[key];
      if (!location) return;

      if (Array.isArray(value)) this.gl.uniform4fv(location, value);
      else this.gl.uniform1f(location, value);
    });
  }

  setSpeed(newSpeed = 1) {
    this.speed = newSpeed;
    if (this.rafId === null && newSpeed !== 0) {
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame(this.render);
    }
    if (this.rafId !== null && newSpeed === 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  setUniforms(newUniforms) {
    this.providedUniforms = { ...this.providedUniforms, ...newUniforms };
    this.updateProvidedUniforms();
    this.render(performance.now());
  }

  dispose() {
    this.hasBeenDisposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.gl && this.program) {
      this.gl.deleteProgram(this.program);
      this.program = null;
      this.gl.bindBuffer(this.gl.ARRAY_BUFFER, null);
      this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, null);
      this.gl.bindRenderbuffer(this.gl.RENDERBUFFER, null);
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
      this.gl.getError();
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.uniformLocations = {};
    releaseContext(this.gl);
  }
}
