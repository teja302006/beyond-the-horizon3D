import { isCapture, clamp } from './env'

export interface ShaderQuad {
  gl: WebGL2RenderingContext
  program: WebGLProgram
  canvas: HTMLCanvasElement
  width: number
  height: number
  scale: number
  resize: (budgetPx?: number) => void
  uniform: (name: string) => WebGLUniformLocation | null
  draw: () => void
  tickFrame: (dtSec: number) => void
  dispose: () => void
}

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, source)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('[umbra/gl] Shader compile error:', gl.getShaderInfoLog(s))
    gl.deleteShader(s)
    return null
  }
  return s
}

export interface CreateQuadOptions {
  /** Max total pixels before downscaling (keeps ray-traced shaders responsive). */
  pixelBudget?: number
  /** Cap DPR on dense displays. */
  maxDpr?: number
  /** Minimum adaptive resolution scale (0.45..1). */
  minScale?: number
}

export function createShaderQuad(
  canvas: HTMLCanvasElement,
  fragSrc: string,
  opts: CreateQuadOptions = {},
): ShaderQuad | null {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: isCapture,
  })
  if (!gl) return null

  const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC)
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragSrc)
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs)
    if (fs) gl.deleteShader(fs)
    return null
  }

  const program = gl.createProgram()
  if (!program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.deleteShader(vs)
  gl.deleteShader(fs)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('[umbra/gl] Program link error:', gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }

  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.useProgram(program)

  const locs = new Map<string, WebGLUniformLocation | null>()
  const pixelBudget = opts.pixelBudget ?? 1_550_000
  const maxDpr = opts.maxDpr ?? 2
  const minScale = opts.minScale ?? 0.52

  let adaptiveScale = 1
  let smoothDt = 1 / 60
  let framesSinceAdjust = 0
  let width = 1
  let height = 1

  const resize = (overrideBudget?: number) => {
    const rect = canvas.getBoundingClientRect()
    const cssW = Math.max(1, rect.width || window.innerWidth)
    const cssH = Math.max(1, rect.height || window.innerHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
    const rawW = cssW * dpr
    const rawH = cssH * dpr
    const budget = overrideBudget ?? pixelBudget
    const budgetScale = Math.min(1, Math.sqrt(budget / Math.max(1, rawW * rawH)))
    const finalScale = isCapture ? budgetScale : budgetScale * adaptiveScale
    const nextW = Math.max(1, Math.round(rawW * finalScale))
    const nextH = Math.max(1, Math.round(rawH * finalScale))
    if (nextW !== width || nextH !== height || canvas.width !== nextW || canvas.height !== nextH) {
      width = nextW
      height = nextH
      canvas.width = nextW
      canvas.height = nextH
      gl.viewport(0, 0, nextW, nextH)
    }
  }

  const uniform = (name: string): WebGLUniformLocation | null => {
    if (locs.has(name)) return locs.get(name) ?? null
    const loc = gl.getUniformLocation(program, name)
    locs.set(name, loc)
    return loc
  }

  const tickFrame = (dtSec: number) => {
    if (isCapture) return
    smoothDt = smoothDt * 0.92 + dtSec * 0.08
    framesSinceAdjust++
    if (framesSinceAdjust < 28) return
    if (smoothDt > 0.026 && adaptiveScale > minScale) {
      adaptiveScale = clamp(adaptiveScale - 0.1, minScale, 1)
      framesSinceAdjust = 0
      resize()
    } else if (smoothDt < 0.0175 && adaptiveScale < 1) {
      adaptiveScale = clamp(adaptiveScale + 0.06, minScale, 1)
      framesSinceAdjust = 0
      resize()
    }
  }

  const draw = () => {
    gl.useProgram(program)
    gl.bindVertexArray(vao)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const dispose = () => {
    gl.deleteVertexArray(vao)
    gl.deleteProgram(program)
  }

  resize()

  return {
    gl,
    program,
    canvas,
    get width() { return width },
    get height() { return height },
    get scale() { return adaptiveScale },
    resize,
    uniform,
    draw,
    tickFrame,
    dispose,
  }
}
