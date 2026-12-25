import { HOME, OUT, flyHome, flyOut, makeFlock, type Bird } from './flight'
import { clamp } from './math'
import { LIGHTS, createPainter, mixLight, type Drawn, type Painter, type Stage } from './render'

export type { Stage } from './render'
export type Journey = 'out' | 'home'

const BIRDS = 30
/** Slower than this for a frame and the picture gets less sharp, then the flock smaller. */
const SLOW = 24

export interface Flock {
  /** Ends when the birds are gone or home, or when another journey starts. */
  fly: (journey: Journey, stage: Stage) => Promise<void>
  stop: () => void
}

/** Everything in the air at one moment. */
export function moment(journey: Journey, stage: Stage, birds: Bird[], time: number): Drawn[] {
  const path = journey === 'out' ? flyOut : flyHome
  return birds.flatMap((bird) => {
    const pose = path(stage, bird, time)
    return pose ? [{ pose, size: bird.size, coat: bird.coat }] : []
  })
}

export const lightAt = (journey: Journey, time: number) =>
  journey === 'out' ? mixLight(LIGHTS.night, LIGHTS.day, time / 0.9) : mixLight(LIGHTS.day, LIGHTS.dusk, time / 0.8)

export async function createFlock(canvas: HTMLCanvasElement, feathers: string): Promise<Flock | null> {
  const painter: Painter | null = await createPainter(canvas, feathers)
  if (!painter) return null
  let sharp = Math.min(2, window.devicePixelRatio || 1)
  let number = BIRDS
  let request = 0
  let finish: (() => void) | undefined

  const stop = () => {
    cancelAnimationFrame(request)
    painter.clear()
    finish?.()
    finish = undefined
  }

  const fly = (journey: Journey, stage: Stage) => {
    stop()
    const birds = makeFlock(stage, BIRDS)
    const end = journey === 'out' ? OUT + 0.8 : HOME + 0.2
    let time = 0
    let last = 0
    let watched = 0
    const times: number[] = []

    const frame = (now: number) => {
      // A slow machine shows fewer pictures, but the birds are home when the bulb goes on.
      // A tab that comes back from the background goes on where it was.
      const passed = last ? Math.min(250, now - last) : 16
      last = now
      time += passed / 1000
      times.push(passed)
      watched += passed
      if (times.length === 20 || (times.length > 5 && watched > 600)) {
        const usual = times.sort((a, b) => a - b)[times.length >> 1]!
        if (usual > SLOW && sharp > 1) sharp = Math.max(1, sharp * 0.7)
        else if (usual > SLOW * 1.4) number = clamp(number - 8, 14, BIRDS)
        times.length = watched = 0
      }
      const width = Math.round(canvas.clientWidth * sharp)
      const height = Math.round(canvas.clientHeight * sharp)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      if (time >= end) return stop()
      painter.draw(stage, moment(journey, stage, birds.slice(0, number), time), lightAt(journey, time))
      request = requestAnimationFrame(frame)
    }
    return new Promise<void>((resolve) => {
      finish = resolve
      request = requestAnimationFrame(frame)
    })
  }
  return { fly, stop }
}
