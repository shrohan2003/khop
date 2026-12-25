import { HANDFUL, total, type Grams } from '../lib/mixer'
import { POSES, noise, numberShares, pick, surface, usualArea, type Kernel } from './heap'

/** A kernel on its way from the hand into the bowl. */
export interface Falling extends Kernel {
  /** When it leaves the hand, in milliseconds. */
  delay: number
}
/** The hand is held over the upper edge of the picture. Lengths are millimetres, times are milliseconds. */
const HAND = { x: 14, y: -80, height: 260 }
const EYE = 760
const STREAM = 230
const ROLL = 170
/** The time in the air. After it the first kernel lands and the heap begins to grow. */
export const FLIGHT = 270
export const GROWING = STREAM + 210

/** What falls in one throw into a bowl that holds `weight` afterwards. Small seed comes in larger numbers, as in a real hand. */
export function handful(grams: Grams, weight: number): Falling[] {
  const shares = numberShares(grams)
  if (shares.length === 0) return []
  const hands = total(grams) > 2 * HANDFUL ? 2 : 1
  const count = Math.round(Math.min(190 * hands, (2600 * hands) / usualArea(shares)))
  const reach = surface(weight) * 0.6
  return Array.from({ length: count }, (_, k) => {
    const r = reach * Math.sqrt(noise(k, 9))
    const angle = noise(k, 10) * 2 * Math.PI
    return { id: pick(shares, noise(k, 5)), pose: k % POSES, x: r * Math.cos(angle), y: r * Math.sin(angle), delay: (STREAM * k) / count }
  })
}

/** Where a kernel is `time` milliseconds after the throw, seen from above. What is higher is nearer to the eye, so it looks larger. */
export function flight({ x, y, delay }: Falling, time: number) {
  const t = (time - delay) / FLIGHT
  if (t <= 0) return null
  const air = Math.min(1, t)
  // On the heap it hops once and rolls a few millimetres on.
  const rest = Math.min(1, Math.max(0, time - delay - FLIGHT) / ROLL)
  const on = air + 0.1 * (1 - (1 - rest) ** 2)
  const height = HAND.height * (1 - air * air) + 9 * Math.sin(Math.PI * rest)
  return { x: HAND.x + (x - HAND.x) * on, y: HAND.y + (y - HAND.y) * on, height, size: EYE / (EYE - height), flying: air < 1 }
}
