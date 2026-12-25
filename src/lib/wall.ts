import type { Stage } from '../flock'

/**
 * The two pictures of the loft were made with a camera in front of the wall. The birds use the same
 * camera, so all sizes are in metres here. One hole is 36 cm wide.
 */
const HOLE = 0.36
const WALLS = {
  phone: { width: 1.08, left: 0, top: 1.593, eye: [0.54, 0.6317, 3.5], roof: 1.318, first: 0.93, step: 0.376 },
  wide: { width: 2.808, left: -0.504, top: 1.205, eye: [0.864, 0.3696, 3.9], roof: 0.888, first: 0.49, step: 0.33 },
} as const

/** Column (half steps are allowed) and row of every place where a bird sits at night and flies by day. */
const BIRDS = {
  phone: [[0.55, 0], [1.45, 0], [2.5, 0], [1.5, 1], [2.5, 1], [1.5, 2], [2.5, 2]],
  wide: [[0.55, 0], [1.45, 0], [2.5, 0], [4.5, 0], [1.5, 1], [2.5, 1], [3.5, 1], [4.4, 1], [-0.5, 0], [5.5, 0], [-0.5, 1], [5.5, 1]],
} as const

/** Translates the place of the picture on the screen into the world of the birds. */
export function stageFor(canvas: DOMRect, wall: DOMRect, layout: 'phone' | 'wide'): Stage {
  const { width, left, top, eye, roof, first, step } = WALLS[layout]
  const metre = wall.width / width
  const canvasTop = top + (wall.top - canvas.top) / metre
  const canvasLeft = left - (wall.left - canvas.left) / metre
  const size: [number, number] = [canvas.width / metre, canvas.height / metre]
  return {
    eye: [...eye],
    holes: BIRDS[layout].map(([column, row]) => [column * HOLE, first - row * step, 0]),
    roof,
    // Leave a little air at the upper edge of the picture.
    sky: Math.max(0.3, canvasTop - roof - 0.06),
    half: Math.min(width, size[0]) / 2,
    plane: [canvasLeft, canvasTop - size[1], ...size],
  }
}
