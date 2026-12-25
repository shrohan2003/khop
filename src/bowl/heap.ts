import { GRAINS, type GrainId } from '../data/grains'
import { BOWL, total, type Grams } from '../lib/mixer'

/**
 * The bowl from above. All lengths are in millimetres; the picture of the board is 200 mm wide.
 * No physics: every kernel gets its place by a rule. They are painted one over the other, the last ones lie on top.
 */
export const BOARD = 200
export const RIM = 75
const FLOOR = 24

/** Half length, half width and half thickness of one kernel. Small seed is drawn a little larger than life. */
const KERNEL: Record<GrainId, [length: number, width: number, thickness: number]> = {
  maize: [4.4, 3.7, 2.2],
  wheat: [3.05, 1.75, 1.55],
  sorghum: [1.95, 1.8, 1.6],
  peas: [3, 2.8, 2.7],
  safflower: [3.3, 1.75, 1.45],
  millet: [1.55, 1.35, 1.15],
  mustard: [1.1, 0.96, 0.96],
  barley: [4, 1.7, 1.4],
}
const area = (id: GrainId) => Math.PI * KERNEL[id][0] * KERNEL[id][1]
const volume = (id: GrainId) => KERNEL[id][0] * KERNEL[id][1] * KERNEL[id][2]

export const POSES = 16
/** More than this would only be slower, not nicer. */
export const MOST = 2600

export interface Kernel {
  id: GrainId
  /** Which of the 16 pictures of this grain. */
  pose: number
  x: number
  y: number
}

/** How far the grain reaches up the wall of the bowl: the radius of its surface. */
export function surface(grams: number) {
  const full = Math.min(1, grams / BOWL)
  // The bowl gets wider towards the top, so the first handfuls rise faster.
  const height = full ** 0.72
  return FLOOR + (RIM - FLOOR) * height ** (1 / 2.1)
}
export const fullness = (grams: number) => Math.min(1, grams / BOWL)

/** Evenly spread numbers between 0 and 1 (the R2 sequence). Neighbours in the row are far apart in the bowl. */
const G = 1.32471795724474602596
const spread = (k: number, power: number) => (0.5 + k / G ** power) % 1
/** A steady random number for each kernel, so that a small change of the mix moves only a few of them. */
export const noise = (k: number, seed: number) => {
  const s = Math.sin(k * 127.1 + seed * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** Shares by number of kernels: the same weight of millet has many more of them than of maize. */
export function numberShares(grams: Grams): [GrainId, number][] {
  const parts = GRAINS.flatMap(({ id }): [GrainId, number][] => (grams[id] ? [[id, grams[id] / volume(id)]] : []))
  const all = parts.reduce((sum, [, n]) => sum + n, 0)
  return parts.map(([id, n]) => [id, n / all])
}

export const usualArea = (shares: [GrainId, number][]) => shares.reduce((sum, [id, share]) => sum + area(id) * share, 0)
/** Picks a grain with a number between 0 and 1, so that each comes as often as its share says. */
export const pick = (shares: [GrainId, number][], chance: number) => {
  let sum = 0
  return (shares.find(([, share]) => (sum += share) > chance) ?? shares.at(-1)!)[0]
}

/** Half the size of a kernel, for its shadow. */
export const halfSize = (id: GrainId) => Math.sqrt(area(id) / Math.PI)

/** 1 for a few handfuls, 0 from half a bowl on: a small heap lies loosely, a full bowl is even. */
export const looseness = (grams: number) => Math.min(1, Math.max(0, 1 - (grams - 150) / 350))

/** Where every kernel lies, from the lowest to the uppermost. */
export function heap(grams: Grams): Kernel[] {
  const weight = total(grams)
  if (weight <= 0) return []
  const shares = numberShares(grams)
  const radius = surface(weight) - 1.5
  // One handful covers the floor loosely, from the third on nothing shines through.
  const layers = Math.min(2.3, 0.55 + weight / 85)
  const count = Math.min(MOST, Math.round((layers * Math.PI * radius * radius) / usualArea(shares)))
  const loose = looseness(weight)
  const shake = 2 + 2.6 * loose * Math.sqrt((Math.PI * radius * radius) / count)
  const kernels = Array.from({ length: count }, (_, k): Kernel => {
    const angle = spread(k, 2) * 2 * Math.PI
    // A small heap has an uneven edge, more kernels in the middle, and some that rolled away.
    const edge = 1 + loose * (0.1 * Math.sin(2 * angle + 1.3) + 0.07 * Math.sin(3 * angle + 4.1) + 0.05 * Math.sin(5 * angle + 0.7))
    const away = noise(k, 7) < 0.035 * loose ? 1.32 : 1
    const r = radius * edge * away * spread(k, 1) ** (0.5 + 0.11 * loose)
    const x = r * Math.cos(angle) + (noise(k, 3) - 0.5) * shake
    const y = r * Math.sin(angle) + (noise(k, 4) - 0.5) * shake
    const back = Math.max(1, Math.hypot(x, y) / (RIM - 3))
    return { id: pick(shares, noise(k, 1)), pose: Math.floor(noise(k, 2) * POSES), x: x / back, y: y / back }
  })
  if (loose === 0) return kernels
  // What lies in the middle of a heap lies higher, so it is painted later.
  const low = kernels.map(({ x, y }, k) => Math.hypot(x, y) + noise(k, 8) * radius * 1.1)
  return kernels.map((_, k) => k).sort((a, b) => low[b]! - low[a]!).map((k) => kernels[k]!)
}
