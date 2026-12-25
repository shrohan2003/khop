import { cross, length, scale, sub, type Vec } from './math'
import { STATIONS, type WingShape } from './wing'

/** Every corner has 9 numbers: place, normal, texture position, and which part of the bird it is. */
export const STRIDE = 9
export const PART = { body: 0, feathers: 1, feet: 2 } as const

/** The texture has 1500 pixels for a metre. The wing starts at its top left corner, the tail lies below. */
const SHEET = { width: 544, height: 640, pixels: 1500, tailTop: 392 }

/** Bird space in metres: x to its right, y up, z towards the beak. */
interface Mesh {
  corners: number[]
  faces: number[]
}

/** Rings along the body: position, height of the middle, half width, half height. From the beak to the tail. */
const BODY: [z: number, y: number, w: number, h: number][] = [
  [0.153, 0.004, 0.0008, 0.0008], [0.144, 0.007, 0.0028, 0.0026], [0.134, 0.009, 0.0062, 0.0058], [0.131, 0.0105, 0.0098, 0.0104],
  [0.123, 0.012, 0.0146, 0.0152], [0.111, 0.0122, 0.0166, 0.0172], [0.099, 0.0095, 0.0164, 0.0172], [0.086, 0.005, 0.0188, 0.0194],
  [0.069, 0, 0.0262, 0.0262], [0.045, -0.0045, 0.0362, 0.0344], [0.015, -0.0066, 0.0428, 0.0392], [-0.015, -0.0056, 0.0424, 0.038],
  [-0.045, -0.0022, 0.0368, 0.0322], [-0.075, 0.0016, 0.0276, 0.0232], [-0.1, 0.0044, 0.018, 0.0142], [-0.124, 0.006, 0.0078, 0.0056],
]
const AROUND = 14

function tube(mesh: Mesh, rings: [z: number, y: number, w: number, h: number][], part: number, middle = 0) {
  const start = mesh.corners.length / STRIDE
  rings.forEach(([z, y, w, h], i) => {
    // The slope of the skin along the body turns the normal forwards or backwards.
    const [za, , wa] = rings[Math.max(0, i - 1)]!
    const [zb, , wb] = rings[Math.min(rings.length - 1, i + 1)]!
    const slope = (wa - wb) / (za - zb || 1)
    for (let j = 0; j <= AROUND; j++) {
      const angle = (j / AROUND) * 2 * Math.PI
      const normal: Vec = [Math.cos(angle) / w, Math.sin(angle) / h, 0]
      const size = length(normal)
      mesh.corners.push(middle + Math.cos(angle) * w, y + Math.sin(angle) * h, z, normal[0] / size, normal[1] / size, -slope, 0, 0, part)
    }
  })
  grid(mesh.faces, start, rings.length, AROUND + 1)
}

/** Two triangles for each field of a grid of corners. */
function grid(faces: number[], start: number, rows: number, columns: number) {
  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < columns - 1; j++) {
      const a = start + i * columns + j
      faces.push(a, a + 1, a + columns, a + 1, a + columns + 1, a + columns)
    }
  }
}

/** Body and tucked-in feet never change their shape. */
export function bodyMesh() {
  const mesh: Mesh = { corners: [], faces: [] }
  tube(mesh, BODY, PART.body)
  for (const side of [-1, 1]) tube(mesh, [[-0.056, -0.0305, 0.002, 0.002], [-0.074, -0.0245, 0.0028, 0.0024], [-0.086, -0.0195, 0.0052, 0.0022], [-0.102, -0.0135, 0.0012, 0.001]], PART.feet, side * 0.0125)
  return { corners: new Float32Array(mesh.corners), faces: new Uint16Array(mesh.faces) }
}

/** Lines from the front edge of the wing to its back edge, in metres from the bone. */
const CHORD = [0.052, 0.03, 0.006, -0.03, -0.075, -0.13, -0.2]
const BONE = 0.036
const TAIL_ROWS = 4
const TAIL_COLUMNS = 7
export const FEATHER_CORNERS = 2 * STATIONS * CHORD.length + TAIL_ROWS * TAIL_COLUMNS

export function featherFaces() {
  const faces: number[] = []
  grid(faces, 0, STATIONS, CHORD.length)
  grid(faces, STATIONS * CHORD.length, STATIONS, CHORD.length)
  grid(faces, 2 * STATIONS * CHORD.length, TAIL_ROWS, TAIL_COLUMNS)
  return new Uint16Array(faces)
}

/** The normal of a grid corner from its neighbours. */
function gridNormal(points: Vec[], rows: number, columns: number, i: number, j: number): Vec {
  const at = (r: number, c: number) => points[Math.min(rows - 1, Math.max(0, r)) * columns + Math.min(columns - 1, Math.max(0, c))]!
  const normal = cross(sub(at(i + 1, j), at(i - 1, j)), sub(at(i, j + 1), at(i, j - 1)))
  const n = scale(normal, 1 / (length(normal) || 1))
  return n
}

/** Writes both wings and the tail for this moment. `spread` opens the tail from 0 to 1. */
export function writeFeathers(target: Float32Array, wing: WingShape, spread: number) {
  let o = 0
  const put = (p: Vec, n: Vec, u: number, v: number) => {
    target.set([p[0], p[1], p[2], n[0], n[1], n[2], u, v, PART.feathers], o)
    o += STRIDE
  }
  const columns = CHORD.length
  for (const side of [1, -1]) {
    const points: Vec[] = []
    for (let i = 0; i < STATIONS; i++) {
      const twist = wing.twist[i]!
      for (const c of CHORD) {
        // A wing is not a board: it is arched from front to back.
        const arch = 0.011 * (1 - ((c + 0.03) / 0.14) ** 2)
        points.push([side * wing.x[i]!, wing.y[i]! + c * Math.sin(twist) + arch, 0.012 + BONE + c * Math.cos(twist) - wing.back[i]!])
      }
    }
    for (let i = 0; i < STATIONS; i++) {
      for (let j = 0; j < columns; j++) {
        const n = gridNormal(points, STATIONS, columns, i, j)
        // Always the upper side of the wing.
        const up = n[1] < 0 ? -1 : 1
        const x = (i / (STATIONS - 1)) * 0.352
        const y = BONE + CHORD[j]!
        put(points[i * columns + j]!, scale(n, up), (x * SHEET.pixels) / SHEET.width, ((0.088 - y) * SHEET.pixels) / SHEET.height)
      }
    }
  }
  const width = 0.42 + 0.58 * spread
  for (let i = 0; i < TAIL_ROWS; i++) {
    const back = i / (TAIL_ROWS - 1)
    for (let j = 0; j < TAIL_COLUMNS; j++) {
      const across = (j / (TAIL_COLUMNS - 1)) * 2 - 1
      const x = across * 0.085
      const y = 0.012 - back * 0.147
      const p: Vec = [x * width, 0.008 - 0.012 * across * across - back * (0.004 + 0.045 * spread), -0.082 + y]
      put(p, [0, 0.98, 0.18], ((x + 0.085) * SHEET.pixels) / SHEET.width, (SHEET.tailTop + (0.012 - y) * SHEET.pixels) / SHEET.height)
    }
  }
}
