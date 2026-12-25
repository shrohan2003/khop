import { FEATHER_CORNERS, STRIDE, bodyMesh, featherFaces, writeFeathers } from './bird'
import type { Pose, Scene } from './flight'
import { add, clamp, cross, mix, scale, sub, dot, unit, type Vec } from './math'
import { FRAGMENT, VERTEX } from './shaders'
import { wingShape } from './wing'

type Paint = [r: number, g: number, b: number]

/** Plumage: back, bars, head, belly, underside of the wing, white flight feathers, sheen. */
const COATS: { back: Paint; bar: Paint; head: Paint; belly: Paint; under: Paint; extra: [white: number, sheen: number] }[] = [
  { back: [0.6, 0.65, 0.72], bar: [0.15, 0.16, 0.19], head: [0.3, 0.34, 0.41], belly: [0.6, 0.64, 0.71], under: [0.9, 0.91, 0.93], extra: [0, 1] },
  { back: [0.96, 0.95, 0.92], bar: [0.93, 0.92, 0.9], head: [0.96, 0.95, 0.92], belly: [0.95, 0.94, 0.91], under: [0.98, 0.98, 0.96], extra: [0, 0] },
  { back: [0.78, 0.66, 0.6], bar: [0.45, 0.19, 0.13], head: [0.5, 0.24, 0.17], belly: [0.7, 0.55, 0.5], under: [0.93, 0.87, 0.82], extra: [0, 0.35] },
  { back: [0.24, 0.25, 0.29], bar: [0.1, 0.1, 0.12], head: [0.16, 0.17, 0.2], belly: [0.27, 0.28, 0.32], under: [0.55, 0.57, 0.61], extra: [0, 0.9] },
  { back: [0.4, 0.27, 0.23], bar: [0.24, 0.13, 0.1], head: [0.33, 0.18, 0.14], belly: [0.42, 0.29, 0.25], under: [0.7, 0.62, 0.58], extra: [1, 0.5] },
]

export interface Light {
  sun: Paint
  sky: Paint
  ground: Paint
  haze: Paint
}
/** Lamp and night sky, morning sun, and the blue minutes before dark. */
export const LIGHTS = {
  night: { sun: [0.5, 0.36, 0.2], sky: [0.16, 0.2, 0.3], ground: [0.12, 0.1, 0.08], haze: [0.05, 0.07, 0.1] },
  day: { sun: [1.15, 1.04, 0.9], sky: [0.62, 0.72, 0.84], ground: [0.42, 0.38, 0.34], haze: [0.62, 0.81, 0.86] },
  dusk: { sun: [0.34, 0.26, 0.3], sky: [0.34, 0.42, 0.62], ground: [0.2, 0.18, 0.2], haze: [0.2, 0.29, 0.4] },
} satisfies Record<string, Light>
const SUN_AT: Vec = unit([-0.36, 0.5, 0.78])

export const mixLight = (a: Light, b: Light, t: number): Light => {
  const blend = (key: keyof Light) => a[key].map((value, i) => mix(value, b[key][i]!, clamp(t))) as Paint
  return { sun: blend('sun'), sky: blend('sky'), ground: blend('ground'), haze: blend('haze') }
}

export interface Drawn {
  pose: Pose
  size: number
  coat: number
}
export interface Stage extends Scene {
  /** The part of the wall plane that the canvas covers: left, bottom, width, height in metres. */
  plane: [left: number, bottom: number, width: number, height: number]
}

export interface Painter {
  draw: (stage: Stage, birds: Drawn[], light: Light) => void
  clear: () => void
}

function program(gl: WebGL2RenderingContext) {
  const it = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(it, shader)
  }
  gl.linkProgram(it)
  return gl.getProgramParameter(it, gl.LINK_STATUS) ? it : null
}

/** Loads the feathers and prepares the birds. Null when this browser cannot do it: the page works without the flock. */
export async function createPainter(canvas: HTMLCanvasElement, feathers: string): Promise<Painter | null> {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
  const paint = gl && program(gl)
  if (!gl || !paint) return null
  const image = new Image()
  image.src = feathers
  try {
    await image.decode()
  } catch {
    return null
  }

  const names = ['uTurn', 'uAt', 'uSize', 'uEye', 'uPlane', 'uBack', 'uBar', 'uHead', 'uBelly', 'uUnder', 'uExtra', 'uSunAt', 'uSun', 'uSky', 'uGround', 'uHaze', 'uAlpha'] as const
  const at = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(paint, name)])) as Record<(typeof names)[number], WebGLUniformLocation | null>

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  /** One set of corners with its faces. */
  const shape = (corners: Float32Array, faces: Uint16Array, usage: number) => {
    const vao = gl.createVertexArray()
    const buffer = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, corners, usage)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW)
    for (const place of [0, 1, 2]) {
      gl.enableVertexAttribArray(place)
      gl.vertexAttribPointer(place, 3, gl.FLOAT, false, STRIDE * 4, place * 12)
    }
    return { vao, buffer, count: faces.length }
  }
  const body = bodyMesh()
  const bodyShape = shape(body.corners, body.faces, gl.STATIC_DRAW)
  const feather = new Float32Array(FEATHER_CORNERS * STRIDE)
  const featherShape = shape(feather, featherFaces(), gl.DYNAMIC_DRAW)
  // The loft hides whatever flies behind it: an invisible board that only writes depth.
  const board = shape(new Float32Array(4 * STRIDE), new Uint16Array([0, 1, 2, 1, 3, 2]), gl.DYNAMIC_DRAW)

  gl.useProgram(paint)
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const clear = () => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  }

  const hideBehindLoft = ({ eye, plane, roof }: Stage) => {
    const depth = -0.28
    const away = (eye[2] - depth) / eye[2]
    const corners = new Float32Array(4 * STRIDE)
    const [left, bottom, width] = plane
    ;[[left - 1, bottom - 1], [left + width + 1, bottom - 1], [left - 1, roof], [left + width + 1, roof]].forEach(([x, y], i) => {
      corners.set([eye[0] + (x! - eye[0]) * away, eye[1] + (y! - eye[1]) * away, depth], i * STRIDE)
    })
    gl.uniformMatrix3fv(at.uTurn, false, [1, 0, 0, 0, 1, 0, 0, 0, 1])
    gl.uniform3f(at.uAt, 0, 0, 0)
    gl.uniform1f(at.uSize, 1)
    gl.colorMask(false, false, false, false)
    gl.bindVertexArray(board.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, board.buffer)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, corners)
    gl.drawElements(gl.TRIANGLES, board.count, gl.UNSIGNED_SHORT, 0)
    gl.colorMask(true, true, true, true)
  }

  const drawBird = ({ pose, size, coat }: Drawn) => {
    // Direction, then the lean of the turn.
    const flat = unit(cross(pose.forward, [0, 1, 0]))
    const over = cross(flat, pose.forward)
    const [c, s] = [Math.cos(pose.bank), Math.sin(pose.bank)]
    const right = add(scale(flat, c), over, -s)
    const up = add(scale(over, c), flat, s)
    // The mirror image keeps left and right wing equal, so the third axis may simply be the way forward.
    gl.uniformMatrix3fv(at.uTurn, false, [...right, ...up, ...pose.forward])
    gl.uniform3fv(at.uAt, pose.at)
    gl.uniform1f(at.uSize, size)
    gl.uniform1f(at.uAlpha, pose.alpha)
    const { back, bar, head, belly, under, extra } = COATS[coat % COATS.length]!
    gl.uniform3fv(at.uBack, back)
    gl.uniform3fv(at.uBar, bar)
    gl.uniform3fv(at.uHead, head)
    gl.uniform3fv(at.uBelly, belly)
    gl.uniform3fv(at.uUnder, under)
    gl.uniform2fv(at.uExtra, extra)
    writeFeathers(feather, wingShape(pose.beat, pose.power, pose.open), Math.max(pose.brake, 0.35 * Math.min(1, Math.abs(pose.bank))))
    gl.bindVertexArray(bodyShape.vao)
    gl.drawElements(gl.TRIANGLES, bodyShape.count, gl.UNSIGNED_SHORT, 0)
    gl.bindVertexArray(featherShape.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, featherShape.buffer)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, feather)
    gl.drawElements(gl.TRIANGLES, featherShape.count, gl.UNSIGNED_SHORT, 0)
  }

  const draw = (stage: Stage, birds: Drawn[], light: Light) => {
    clear()
    gl.uniform3fv(at.uEye, stage.eye)
    gl.uniform4fv(at.uPlane, stage.plane)
    gl.uniform3fv(at.uSunAt, SUN_AT)
    gl.uniform3fv(at.uSun, light.sun)
    gl.uniform3fv(at.uSky, light.sky)
    gl.uniform3fv(at.uGround, light.ground)
    gl.uniform3fv(at.uHaze, light.haze)
    hideBehindLoft(stage)
    const distance = (bird: Drawn) => {
      const line = sub(bird.pose.at, stage.eye)
      return dot(line, line)
    }
    // The soft edges of the feathers need the far birds first.
    for (const bird of [...birds].sort((a, b) => distance(b) - distance(a))) if (bird.pose.alpha > 0.01) drawBird(bird)
  }
  return { draw, clear }
}
