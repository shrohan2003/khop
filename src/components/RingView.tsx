import { useEffect, useRef, useState } from 'react'
import { useMode, wantsStillness } from '../lib/mode'
import type { RingColour } from '../lib/rings'
import type { RingPainter } from '../ring'
import { Photo } from './Photo'
import { RingStamp } from './RingStamp'

const PAINT: Record<RingColour, [number, number, number]> = {
  silver: [0.74, 0.75, 0.77],
  coral: [0.72, 0.1, 0.055],
  yellow: [0.82, 0.5, 0.045],
  green: [0.04, 0.33, 0.15],
  blue: [0.035, 0.17, 0.52],
  violet: [0.24, 0.1, 0.48],
  neck: [0.1, 0.3, 0.3],
}
/** One slow turn, in seconds. */
const ROUND = 14

/** The ring, large. It turns by itself until somebody turns it with a finger. */
export function RingView({ text, size, colour }: { text: string; size: number; colour: RingColour }) {
  const day = useMode() === 'day'
  const canvas = useRef<HTMLCanvasElement>(null)
  const painter = useRef<RingPainter | null>(null)
  const angle = useRef(0)
  /** The angle that the picture shows now. Nothing is drawn again until it changes. NaN asks for a new picture. */
  const drawn = useRef(NaN)
  const held = useRef(false)
  const [state, setState] = useState<'wait' | 'ready' | 'flat'>('wait')

  useEffect(() => {
    let current = true
    // The engraving needs the real letters, so the font comes first.
    Promise.all([import('../ring'), document.fonts?.load('700 40px "Anek Latin"')])
      .then(([{ createRing }]) => {
        if (!current || !canvas.current) return
        painter.current = createRing(canvas.current)
        setState(painter.current ? 'ready' : 'flat')
      })
      .catch(() => setState('flat'))
    return () => {
      current = false
    }
  }, [])

  useEffect(() => {
    painter.current?.set({ size, text, paint: PAINT[colour], neck: colour === 'neck', plain: colour === 'silver', day })
    drawn.current = NaN
  }, [state, size, text, colour, day])

  useEffect(() => {
    if (state !== 'ready') return
    let request = 0
    let last = 0
    let seen = true
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry!.isIntersecting
    })
    watch.observe(canvas.current!)
    const sizes = new ResizeObserver(() => {
      drawn.current = NaN
    })
    sizes.observe(canvas.current!)
    const frame = (now: number) => {
      const passed = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      if (seen && !held.current && !wantsStillness()) angle.current -= (passed * 2 * Math.PI) / ROUND
      if (seen && angle.current !== drawn.current && painter.current!.turn(angle.current)) drawn.current = angle.current
      request = requestAnimationFrame(frame)
    }
    request = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(request)
      watch.disconnect()
      sizes.disconnect()
    }
  }, [state])

  return (
    <div className="ringview">
      <Photo name="ring/board" alt="" sizes="(min-width: 1000px) 640px, 100vw" widths={[600, 1200]} height={900} first />
      <canvas
        ref={canvas}
        role="img"
        aria-label={`A ring with the text ${text}`}
        onPointerDown={(event) => { held.current = true; event.currentTarget.setPointerCapture(event.pointerId) }}
        onPointerMove={(event) => { if (held.current) angle.current -= event.movementX * 0.012 }}
        onPointerUp={() => { held.current = false }}
        onPointerCancel={() => { held.current = false }}
      />
      {state === 'flat' && <RingStamp text={text} colour={colour} className="stamp--large" />}
    </div>
  )
}
