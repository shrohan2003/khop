import { FRAGMENT, VERTEX } from './shader'

/** What the picture of the board shows, in millimetres. */
export const FRAME = { left: -9.5, bottom: -1.3, width: 19, height: 14.25, eye: [0, 27, 52] } as const

export interface RingLook {
  size: number
  paint: [r: number, g: number, b: number]
  neck: boolean
  plain: boolean
  text: string
  day: boolean
}
export interface RingPainter {
  /** Changes the ring. It shows with the next `turn`. */
  set: (look: RingLook) => void
  /** Draws the ring at this angle. False while the picture before it is not finished. */
  turn: (angle: number) => boolean
}

const TEXT = { width: 2048, height: 512 }

/** Writes the engraving once around: first the visitor's text, then the small name of the shop. */
function engrave(canvas: HTMLCanvasElement, { text, size }: RingLook) {
  canvas.width = TEXT.width
  canvas.height = TEXT.height
  const c = canvas.getContext('2d')!
  const around = Math.PI * (size + 1.1)
  const perMm = TEXT.width / around
  c.fillStyle = '#000'
  c.fillRect(0, 0, TEXT.width, TEXT.height)
  c.fillStyle = '#fff'
  c.textBaseline = 'middle'
  // One millimetre is not the same number of pixels in both directions.
  const high = TEXT.height / 8
  c.save()
  c.scale(perMm / high, 1)
  c.font = `700 ${3.5 * high}px "Anek Latin", sans-serif`
  const room = (around * 0.88 * high) / 1
  const wide = c.measureText(text).width
  const squeeze = Math.min(1.12, room / wide)
  c.scale(squeeze, 1)
  c.textAlign = 'center'
  c.fillText(text, (TEXT.width / 2 / (perMm / high)) / squeeze, TEXT.height * 0.54)
  c.restore()
  // Two thin lines, turned into the metal.
  for (const y of [0.115, 0.885]) c.fillRect(0, TEXT.height * y - 5, TEXT.width, 10)
}

interface Part { x: number; y: number; width: number; height: number }

/** The part of the picture in which the ring stands, in pixels from the upper left. For its place on the board see shader.ts. */
function ringPart(size: number, width: number, height: number): Part {
  const [, eyeY, eyeZ] = FRAME.eye
  const half = size / 2 + 0.65
  // The upper edge at the back is the highest point, the foot at the front the lowest.
  const top = eyeY - ((eyeY - 8) * eyeZ) / (eyeZ + size + 2.75) + 0.1
  const foot = 0.7
  const across = width / FRAME.width
  const down = height / FRAME.height
  const x = Math.floor((-half - FRAME.left) * across)
  const y = Math.max(0, Math.floor((FRAME.bottom + FRAME.height - top) * down))
  return { x, y, width: Math.ceil(2 * half * across), height: Math.ceil((top - foot) * down) }
}

const PLAIN: WebGLContextAttributes = { alpha: true, premultipliedAlpha: false, antialias: false }
/** Pixels of one picture when the processor draws: sharp on a phone, and ready in about a tenth of a second. */
const ENOUGH = 450_000

/** Does the processor have to draw, because there is no graphics chip? The browser knows it by name. */
function withoutChip(gl: WebGL2RenderingContext) {
  const known: string = gl.getParameter(gl.RENDERER)
  const names = known.startsWith('WebKit') ? gl.getExtension('WEBGL_debug_renderer_info') : null
  return /swiftshader|llvmpipe|software|basic render/i.test(names ? gl.getParameter(names.UNMASKED_RENDERER_WEBGL) : known)
}

/**
 * With a graphics chip the ring is drawn straight onto the page. Without one the page would stand still for every
 * picture: then the ring is drawn beside the page and fetched when it is finished.
 * Null when there is no WebGL2 at all: the page shows the flat ring.
 */
export function createRing(canvas: HTMLCanvasElement): RingPainter | null {
  const beside = document.createElement('canvas').getContext('webgl2', PLAIN)
  if (!beside) return null
  const page = withoutChip(beside) ? canvas.getContext('2d') : null
  const gl = page ? beside : canvas.getContext('webgl2', PLAIN)
  if (!gl) return null
  const paint = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(paint, shader)
  }
  gl.linkProgram(paint)
  if (!gl.getProgramParameter(paint, gl.LINK_STATUS)) return null
  gl.useProgram(paint)
  const at = (name: string) => gl.getUniformLocation(paint, name)
  // A fetched picture begins with its lowest line, so it is drawn upside down.
  if (page) gl.uniform4f(at('uFrame'), FRAME.left, FRAME.bottom + FRAME.height, FRAME.width, -FRAME.height)
  else gl.uniform4f(at('uFrame'), FRAME.left, FRAME.bottom, FRAME.width, FRAME.height)
  gl.uniform3fv(at('uEye'), FRAME.eye)
  gl.enable(gl.SCISSOR_TEST)
  const turnAt = at('uTurn')
  const pixelsAt = at('uPixels')

  const writing = document.createElement('canvas')
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)

  let size = 0
  /** Must everything be drawn again, or only the ring? */
  let whole = true
  let busy = false
  /** Asks for a part of the picture and goes on. When it is there, it is shown, and the processor rests a little. */
  const fetchFor = (page: CanvasRenderingContext2D, { x, y, width, height }: Part) => {
    busy = true
    const begin = performance.now()
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer)
    gl.bufferData(gl.PIXEL_PACK_BUFFER, width * height * 4, gl.STREAM_READ)
    gl.readPixels(x, y, width, height, gl.RGBA, gl.UNSIGNED_BYTE, 0)
    const finished = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!
    gl.flush()
    const look = () => {
      if (gl.getSyncParameter(finished, gl.SYNC_STATUS) !== gl.SIGNALED) return void requestAnimationFrame(look)
      const picture = new ImageData(width, height)
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, picture.data)
      gl.deleteBuffer(buffer)
      gl.deleteSync(finished)
      if (canvas.width !== gl.canvas.width) canvas.width = gl.canvas.width
      if (canvas.height !== gl.canvas.height) canvas.height = gl.canvas.height
      page.putImageData(picture, x, y)
      window.setTimeout(() => { busy = false }, (performance.now() - begin) / 3)
    }
    requestAnimationFrame(look)
  }

  return {
    set(look) {
      size = look.size
      whole = true
      engrave(writing, look)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, writing)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.uniform1f(at('uInner'), look.size / 2)
      gl.uniform3fv(at('uPaint'), look.paint)
      gl.uniform1f(at('uNeck'), look.neck ? 1 : 0)
      gl.uniform1f(at('uPlain'), look.plain ? 1 : 0)
      gl.uniform1f(at('uDay'), look.day ? 1 : 0)
    },
    turn(angle) {
      if (busy) return false
      const { clientWidth, clientHeight } = canvas
      const sharp = Math.min(2, window.devicePixelRatio || 1, page ? Math.sqrt(ENOUGH / (clientWidth * clientHeight)) : 2)
      const width = Math.round(clientWidth * sharp)
      const height = Math.round(clientHeight * sharp)
      if (gl.canvas.width !== width || gl.canvas.height !== height) {
        gl.canvas.width = width
        gl.canvas.height = height
        whole = true
      }
      gl.viewport(0, 0, width, height)
      gl.uniform2f(pixelsAt, width, height)
      gl.uniform1f(turnAt, angle)
      // The board and its shadow stay as they are while the ring turns. The processor leaves them out.
      const part = page && !whole ? ringPart(size, width, height) : { x: 0, y: 0, width, height }
      gl.scissor(part.x, part.y, part.width, part.height)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (page) fetchFor(page, part)
      whole = false
      return true
    },
  }
}
