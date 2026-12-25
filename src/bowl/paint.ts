import { GRAINS } from '../data/grains'
import { asset } from '../lib/asset'
import { total, type Grams } from '../lib/mixer'
import type { Mode } from '../lib/mode'
import { BOARD, POSES, fullness, halfSize, heap, looseness, surface, type Kernel } from './heap'
import { FLIGHT, GROWING, flight, type Falling } from './throw'

/** Every kernel picture is 64 pixels wide and shows 64 / 6 millimetres. */
const TILE = 64
const TILE_MM = 64 / 6
/** Where a shadow falls for each millimetre of height: the lamp hangs on the right, the sun stands on the left. */
const SHADOW: Record<Mode, [x: number, y: number]> = { night: [-0.54, 0.71], day: [0.71, 0.74] }
const DARK = '34 12 2'

type Canvas = HTMLCanvasElement
type Context = CanvasRenderingContext2D
/** The whole board, as the last four values of drawImage and the like. */
const WHOLE = [-BOARD / 2, -BOARD / 2, BOARD, BOARD] as const

/** Makes a canvas count in millimetres, with 0, 0 in the middle of the bowl. */
export function board(canvas: Canvas, pixels: number) {
  if (canvas.width !== pixels || canvas.height !== pixels) canvas.width = canvas.height = pixels
  const c = canvas.getContext('2d')
  c?.setTransform(pixels / BOARD, 0, 0, pixels / BOARD, pixels / 2, pixels / 2)
  return c
}

/* ---------- The pictures ---------- */

interface Pictures {
  /** One row for each grain, sixteen poses in a row. */
  kernels: HTMLImageElement
  /** The same in one dark colour. */
  shadows: Canvas
  /** The kernels as they lie in the heap, each with its small shadow on what is below it. */
  lying: Canvas
  /** The shade in a full bowl and in a nearly empty one. */
  full: Canvas
  low: Canvas
}

const load = async (src: string) => {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}
const copyOf = (image: HTMLImageElement) => {
  const copy = Object.assign(document.createElement('canvas'), { width: image.naturalWidth, height: image.naturalHeight })
  const c = copy.getContext('2d')!
  c.drawImage(image, 0, 0)
  return [copy, c] as const
}
function darkened(image: HTMLImageElement) {
  const [copy, c] = copyOf(image)
  c.globalCompositeOperation = 'source-in'
  c.fillStyle = `rgb(${DARK})`
  c.fillRect(0, 0, copy.width, copy.height)
  return copy
}
function withShadows(image: HTMLImageElement, shadows: Canvas, [sx, sy]: [x: number, y: number]) {
  const [copy, c] = copyOf(image)
  // The shadows go below the kernels.
  c.globalCompositeOperation = 'destination-over'
  c.globalAlpha = 0.42
  GRAINS.forEach(({ id }, row) => {
    const high = halfSize(id) * 0.42 * (TILE / TILE_MM)
    const dx = Math.round(sx * high)
    const dy = Math.round(sy * high)
    // Moved within its own tile, so that nothing reaches into the next one.
    const w = TILE - Math.abs(dx)
    const h = TILE - Math.abs(dy)
    for (let pose = 0; pose < POSES; pose++) {
      const x = pose * TILE + Math.max(0, -dx)
      const y = row * TILE + Math.max(0, -dy)
      c.drawImage(shadows, x, y, w, h, x + dx, y + dy, w, h)
    }
  })
  return copy
}
/** Turns a grey picture of the light into black that is thicker where less light comes. */
function shade(image: HTMLImageElement) {
  const [copy, c] = copyOf(image)
  const picture = c.getImageData(0, 0, copy.width, copy.height)
  for (let i = 0; i < picture.data.length; i += 4) picture.data.set([0, 0, 0, 255 - picture.data[i]!], i)
  c.putImageData(picture, 0, 0)
  return copy
}

const cache = new Map<Mode, Promise<Pictures>>()
export function pictures(mode: Mode) {
  const found = cache.get(mode)
  if (found) return found
  const file = (name: string) => load(asset(`/photos/mixer/${name}-${mode}.avif`))
  const all = Promise.all([file('kernels'), file('light-full'), file('light-low')]).then(([kernels, full, low]) => {
    const shadows = darkened(kernels)
    return { kernels, shadows, lying: withShadows(kernels, shadows, SHADOW[mode]), full: shade(full), low: shade(low) }
  })
  cache.set(mode, all)
  return all
}

/* ---------- The heap ---------- */

function paintKernel(c: Context, from: CanvasImageSource, { id, pose }: Kernel, x: number, y: number, size = 1) {
  const row = GRAINS.findIndex((g) => g.id === id)
  const w = TILE_MM * size
  c.drawImage(from, pose * TILE, row * TILE, TILE, TILE, x - w / 2, y - w / 2, w, w)
}

/** Paints the whole heap once into its own canvas. A throw then only moves finished pictures. */
export function paintHeap(grams: Grams, pics: Pictures, pixels: number, mode: Mode) {
  const canvas = document.createElement('canvas')
  const c = board(canvas, pixels)
  const weight = total(grams)
  if (!c || weight <= 0) return canvas
  const [sx, sy] = SHADOW[mode]
  const radius = surface(weight)
  const loose = looseness(weight)
  if (loose === 0) {
    c.fillStyle = '#2a190c'
    c.beginPath()
    c.arc(0, 0, radius - 1, 0, 2 * Math.PI)
    c.fill()
  }
  for (const kernel of heap(grams)) paintKernel(c, pics.lying, kernel, kernel.x, kernel.y)
  // The light in the bowl: darker at the wall, brighter on the side of the lamp or the sun.
  const full = fullness(weight)
  c.globalCompositeOperation = 'source-atop'
  c.globalAlpha = 1 - full
  c.drawImage(pics.low, ...WHOLE)
  c.globalAlpha = full
  c.drawImage(pics.full, ...WHOLE)
  // The shadow of a small heap lies on the clay, below everything else.
  if (loose > 0) {
    const dusk = c.createRadialGradient(4 * sx, 4 * sy, radius * 0.7, 4 * sx, 4 * sy, radius * 1.2)
    dusk.addColorStop(0, `rgb(${DARK} / ${0.47 * loose})`)
    dusk.addColorStop(1, `rgb(${DARK} / 0)`)
    c.globalAlpha = 1
    c.globalCompositeOperation = 'destination-over'
    c.fillStyle = dusk
    c.fillRect(...WHOLE)
  }
  return canvas
}

/** Shows a finished heap, without any motion. */
export function show(c: Context, finished: Canvas) {
  c.clearRect(...WHOLE)
  c.drawImage(finished, ...WHOLE)
}

/* ---------- The throw ---------- */

/** Kernels in the air, turning as they fall, each with a shadow that meets it on the heap. What the heap has reached is part of it. */
function paintFalling(c: Context, pics: Pictures, kernels: Falling[], time: number, reached: number, [sx, sy]: [x: number, y: number]) {
  const seen = kernels.flatMap((kernel) => {
    const place = flight(kernel, time)
    return place && (place.flying || Math.hypot(place.x, place.y) > reached) ? [{ kernel, ...place }] : []
  })
  c.globalAlpha = 0.36
  for (const { kernel, x, y, height } of seen) if (height < 110) paintKernel(c, pics.shadows, kernel, x + sx * (height + 2), y + sy * (height + 2))
  c.globalAlpha = 1
  for (const { kernel, x, y, size, flying } of seen) {
    const pose = flying ? (kernel.pose + Math.floor(time / 55)) % POSES : kernel.pose
    paintKernel(c, pics.kernels, { ...kernel, pose }, x * size, y * size, size)
  }
}

interface Scene {
  pics: Pictures
  mode: Mode
  before: Canvas
  after: Canvas
  falling: Falling[]
  /** What the bowl holds in the end. */
  weight: number
}
/** Gives back a painter. Call it with the milliseconds since the throw. It answers true when the heap lies still. */
export function throwPainter(c: Context, { pics, mode, before, after, falling, weight }: Scene) {
  const layer = document.createElement('canvas')
  const l = board(layer, after.width)!
  /** Paints a heap only inside, or only outside, of a circle with a soft edge. */
  const part = (picture: Canvas, radius: number, side: 'inside' | 'outside') => {
    l.globalCompositeOperation = 'copy'
    l.drawImage(picture, ...WHOLE)
    const edge = l.createRadialGradient(0, 0, Math.max(0, radius - 9), 0, 0, radius + 0.01)
    edge.addColorStop(0, '#000')
    edge.addColorStop(1, 'transparent')
    l.globalCompositeOperation = side === 'inside' ? 'destination-in' : 'destination-out'
    l.fillStyle = edge
    l.fillRect(...WHOLE)
    c.drawImage(layer, ...WHOLE)
  }
  const wide = surface(weight) * 1.4
  return (time: number) => {
    const grown = Math.min(1, Math.max(0, time - FLIGHT) / GROWING)
    if (grown === 1) {
      show(c, after)
      return true
    }
    // A heap that gets the same grain every second grows quickly at first, then slowly.
    const radius = wide * grown ** 0.6
    c.clearRect(...WHOLE)
    part(before, radius, 'outside')
    part(after, radius, 'inside')
    paintFalling(c, pics, falling, time, radius - 5, SHADOW[mode])
    return false
  }
}
