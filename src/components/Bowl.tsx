import { useEffect, useRef } from 'react'
import { board, paintHeap, pictures, show, throwPainter } from '../bowl/paint'
import { handful } from '../bowl/throw'
import { total, type Grams } from '../lib/mixer'
import { useMode, wantsStillness } from '../lib/mode'
import { Photo } from './Photo'

export interface Throw {
  /** What was in the hand. */
  of: Grams
  /** Changes with every handful, also when it is the same grain again. */
  key: number
}
interface Props {
  grams: Grams
  /** The last throw, so that it can be seen falling. */
  thrown?: Throw
  label: string
}

/** A clay bowl from above. Handfuls fall in, and the heap grows under them. */
export function Bowl({ grams, thrown, label }: Props) {
  const mode = useMode()
  const canvas = useRef<HTMLCanvasElement>(null)
  const shown = useRef<HTMLCanvasElement>(undefined)
  const lastThrow = useRef(thrown?.key)

  useEffect(() => {
    let request = 0
    let current = true
    const isNew = thrown?.key !== lastThrow.current
    lastThrow.current = thrown?.key

    pictures(mode).then((pics) => {
      const target = canvas.current
      if (!current || !target) return
      const pixels = Math.round(target.clientWidth * Math.min(2, window.devicePixelRatio || 1))
      const c = board(target, pixels)
      if (!c) return
      const before = shown.current
      const after = paintHeap(grams, pics, pixels, mode)
      shown.current = after
      if (!thrown || !isNew || !before || wantsStillness()) return show(c, after)

      const weight = total(grams)
      const paint = throwPainter(c, { pics, mode, before, after, weight, falling: handful(thrown.of, weight) })
      // The first milliseconds of the fall are over when the first picture appears, so the answer comes at once.
      const start = performance.now() - 45
      const frame = (now: number) => {
        if (!paint(now - start)) request = requestAnimationFrame(frame)
      }
      request = requestAnimationFrame(frame)
    }).catch(() => {
      // Without the kernel pictures the numbers still work.
    })
    return () => {
      current = false
      cancelAnimationFrame(request)
    }
  }, [grams, thrown, mode])

  return (
    <div className="bowl">
      <Photo name="mixer/bowl" alt="" sizes="(min-width: 1080px) 560px, 100vw" widths={[560, 1120]} first />
      <canvas ref={canvas} role="img" aria-label={label} />
    </div>
  )
}
