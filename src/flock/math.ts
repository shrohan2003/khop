export type Vec = [x: number, y: number, z: number]

export const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const length = (a: Vec) => Math.hypot(a[0], a[1], a[2])
export const unit = (a: Vec): Vec => scale(a, 1 / (length(a) || 1))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const mixVec = (a: Vec, b: Vec, t: number): Vec => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x))
/** 0 before a, 1 after b, soft in between. */
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** A curve through two points that leaves and arrives in given directions. */
export function hermite(p0: Vec, d0: Vec, p1: Vec, d1: Vec, t: number): Vec {
  const t2 = t * t
  const t3 = t2 * t
  const [a, b, c, d] = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, 3 * t2 - 2 * t3, t3 - t2]
  return [0, 1, 2].map((i) => a * p0[i]! + b * d0[i]! + c * p1[i]! + d * d1[i]!) as Vec
}

/** Small repeatable random numbers, so that every flight looks good and none is a surprise. */
export function randoms(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}
