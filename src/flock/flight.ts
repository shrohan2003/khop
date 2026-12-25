import { add, clamp, cross, hermite, mix, mixVec, randoms, scale, smooth, sub, unit, type Vec } from './math'

/** The loft in metres: x to the right, y up, z towards the visitor. The wall stands at z = 0. */
export interface Scene {
  eye: Vec
  /** Middle of each hole, where birds start and land. */
  holes: Vec[]
  /** Upper line of the roof in the picture, and the open sky above it. */
  roof: number
  sky: number
  /** Half the visible width at the wall. */
  half: number
}

export interface Bird {
  hole: Vec
  /** Place in the flock: seconds behind the leader, metres to the side, metres up. */
  lag: number
  side: number
  up: number
  /** When it leaves the hole, in seconds. */
  start: number
  beat: number
  phase: number
  size: number
  coat: number
}

export interface Pose {
  at: Vec
  forward: Vec
  /** Lean in the turn, in radians. */
  bank: number
  /** Position in the wing beat, 0 to 1 is one full beat. */
  beat: number
  /** Height of the wing beat, 0 = gliding. */
  power: number
  /** 0 = folded, 1 = open. */
  open: number
  /** 1 = braking with a wide tail. */
  brake: number
  alpha: number
}

export const LAUNCH = 1.3
export const LOOP = 3.9
export const OUT = 10.6
export const HOME = 3.3
export const COATS = 5

/** The round begins so that the flock crosses the middle of the picture when the last bird has joined. */
const START = -Math.PI / 2 - ((LAUNCH + 0.3) / LOOP) * 2 * Math.PI

/** Where the leader is after u rounds. The flock circles over the roofs: small and low when it is far, large and high when it is near. */
export function round(scene: Scene, u: number, side = 0, up = 0): Vec {
  const angle = START + u * 2 * Math.PI
  const [eyeX, eyeY, eyeZ] = scene.eye
  const far = Math.sin(angle)
  const x = eyeX + Math.cos(angle) * (scene.half * 1.75 + 1.1 + side)
  const z = -7.6 - far * (3.9 + side)
  // First the height in the picture, then the height in the world that belongs to it.
  const seen = scene.roof + scene.sky * (0.6 - 0.25 * far + 0.05 * Math.sin(angle * 2 + 0.6))
  return [x, eyeY + ((seen - eyeY) * (eyeZ - z)) / eyeZ + up, z]
}

export function makeFlock(scene: Scene, count: number, seed = 11): Bird[] {
  const random = randoms(seed)
  return Array.from({ length: count }, (_, i) => {
    const hole = scene.holes[i % scene.holes.length]!
    const wave = Math.floor(i / scene.holes.length)
    return {
      hole: add(hole, [(random() - 0.5) * 0.12, 0, 0]),
      lag: random() * 0.66,
      side: (random() - 0.5) * 1.8,
      up: (random() - 0.5) * 0.7,
      start: 0.12 + wave * 0.17 + random() * 0.2,
      beat: 5.6 + random() * 1.1,
      phase: random(),
      size: 0.92 + random() * 0.16,
      coat: Math.floor(random() * COATS),
    }
  })
}

const path = (scene: Scene, bird: Bird, t: number) => round(scene, (t - bird.lag) / LOOP, bird.side, bird.up)

/** Finds direction and lean from three close points of any path. */
function along(at: (t: number) => Vec, t: number) {
  const step = 0.03
  const before = at(t - step)
  const now = at(t)
  const after = at(t + step)
  const v0 = scale(sub(now, before), 1 / step)
  const v1 = scale(sub(after, now), 1 / step)
  const forward = unit(add(v0, v1))
  const pull = scale(sub(v1, v0), 1 / step)
  // Sideways pull against gravity gives the lean, softened so that a bird never flies on its back.
  const right = unit(cross(forward, [0, 1, 0]))
  const bank = Math.atan2(pull[0] * right[0] + pull[2] * right[2], 9.8 + 9)
  return { at: now, forward, bank: clamp(bank, -1.05, 1.05) }
}

/** From the hole up over the roof, two rounds, and away over the city. Null when the bird has not left yet or is gone. */
export function flyOut(scene: Scene, bird: Bird, time: number): Pose | null {
  const t = time - bird.start
  if (t < 0) return null
  const join = path(scene, bird, bird.start + LAUNCH)
  const ahead = path(scene, bird, bird.start + LAUNCH + 0.05)
  // The time runs a little faster at the end of the start, see below.
  const speed = scale(sub(ahead, join), (20 * LAUNCH) / 1.34)
  const away: Vec = [scene.eye[0] + scene.half * 5, scene.eye[1] + 8.4, -34]
  const at = (s: number): Vec => {
    if (s < LAUNCH) {
      // Out towards the visitor and apart from each other, then up and back over the roof.
      const q = s / LAUNCH
      return hermite(bird.hole, [(bird.hole[0] - scene.eye[0]) * 2.2 + bird.side * 1.7, 2.9, 3.6], join, speed, q * (0.66 + 0.34 * q * q))
    }
    const orbit = path(scene, bird, bird.start + s)
    const leave = smooth(LOOP * 2.02, OUT - 0.6, s)
    return leave > 0 ? mixVec(orbit, add(away, [bird.side, bird.up, -bird.lag * 6]), leave * leave) : orbit
  }
  const { at: now, forward, bank } = along(at, t)
  const flying = smooth(LAUNCH * 0.7, LAUNCH * 1.2, t)
  // Twice in each round the whole flock glides for a moment, all at once.
  const calm = Math.max(0, Math.sin((time / LOOP) * 4 * Math.PI + 0.9)) ** 5
  const rate = mix(9.5, bird.beat, flying)
  return {
    at: now,
    forward,
    bank: bank * flying,
    beat: bird.phase + (t < LAUNCH ? t * rate : LAUNCH * bird.beat + (t - LAUNCH) * bird.beat + 0.4),
    power: mix(1.35, 1 - 0.86 * calm, flying),
    open: smooth(0.02, 0.24, t),
    brake: 0,
    alpha: 1 - smooth(OUT - 1.3, OUT - 0.4, t),
  }
}

const TURN = 1.45
const SOFT = 1.7

/** Half a round in the evening sky, then each bird comes over the roof, brakes, and drops into its own hole. */
export function flyHome(scene: Scene, bird: Bird, time: number): Pose | null {
  const land = HOME - 0.8 + bird.start * 0.9
  const turn = land - TURN
  if (time > land) return null
  // All of them leave the round a little before its nearest point.
  const leaveAt = (-0.62 * Math.PI - START) / (2 * Math.PI)
  const sky = (s: number) => round(scene, leaveAt + (s - turn - bird.lag * 0.35) / LOOP, bird.side, bird.up)
  const leave = sky(turn)
  const speed = scale(sub(sky(turn + 0.05), leave), (20 * TURN) / SOFT)
  const at = (s: number): Vec =>
    s < turn ? sky(s) : hermite(leave, speed, bird.hole, [bird.side * -0.8, -1.2, -5.8], 1 - (1 - clamp((s - turn) / TURN)) ** SOFT)
  const { at: now, forward, bank } = along(at, time)
  const near = smooth(land - 0.8, land - 0.2, time)
  // Over the roof edge the bird looks at the visitor, then it turns to its hole. The angle is counted from the way into the picture.
  const [vx, , vz] = speed
  const first = (Math.atan2(vx, -vz) + 2 * Math.PI) % (2 * Math.PI)
  const around = smooth(turn, land - 0.3, time)
  const angle = mix(first, 2 * Math.PI, around)
  const climb = mix(clamp(forward[1], -0.5, 0.3), 0.75, near)
  const landing = time > turn
  return {
    at: now,
    forward: landing ? unit([Math.sin(angle), climb, -Math.cos(angle)]) : forward,
    bank: landing ? 0.65 * Math.sin(around * Math.PI) : bank,
    // Braking: the body stands up, the tail opens, the wings beat fast against the air.
    beat: bird.phase + time * bird.beat + near * near * 1.6,
    power: mix(0.95, 1.3, near),
    open: 1 - 0.6 * smooth(land - 0.12, land, time),
    brake: near,
    alpha: smooth(0, 0.35, time) * (1 - smooth(land - 0.12, land, time)),
  }
}
