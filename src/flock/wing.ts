import { mix } from './math'

/** Points along the bone of the wing, from the shoulder to the tip. */
export const STATIONS = 13
export const SPAN = 0.345

export interface WingShape {
  /** Sideways and upwards position of every station. */
  x: number[]
  y: number[]
  /** How far the hand is swept back, in metres. */
  back: number[]
  /** Turn of the feathers around the bone, in radians. */
  twist: number[]
}

/**
 * One wing at one moment. The arm leads, the hand follows a little later. On the way up the hand
 * folds back and down, on the way down it is stretched: that is what makes a beat look real.
 */
export function wingShape(beat: number, power: number, open: number): WingShape {
  const phase = beat * 2 * Math.PI
  const arm = 0.16 + power * (0.62 * Math.cos(phase) + 0.06)
  const hand = power * (0.62 * Math.cos(phase - 1.05) - 0.12) - 0.05
  const rising = Math.max(0, -Math.sin(phase - 0.25))
  const fold = Math.min(1, (1 - open) * 0.95 + rising * 0.42 * Math.min(1, power))
  const turning = Math.sin(phase) * 0.34 * power
  const shape: WingShape = { x: [0.026], y: [0.018], back: [0], twist: [0.06] }
  for (let i = 1; i < STATIONS; i++) {
    const s = i / (STATIONS - 1)
    const wrist = Math.min(1, Math.max(0, (s - 0.3) / 0.34))
    const bend = wrist * wrist * (3 - 2 * wrist)
    const angle = arm * mix(1, 0.86, bend) + hand * bend - 0.1 * s * s
    // A folded wing is short: the hand lies back along the body.
    const piece = (SPAN / (STATIONS - 1)) * mix(1, mix(0.62, 0.3, bend), fold)
    shape.x.push(shape.x[i - 1]! + Math.cos(angle) * piece)
    shape.y.push(shape.y[i - 1]! + Math.sin(angle) * piece)
    shape.back.push(shape.back[i - 1]! + (SPAN / (STATIONS - 1)) * fold * bend * 0.92)
    shape.twist.push(0.05 - turning * (0.35 + 0.9 * s))
  }
  return shape
}
