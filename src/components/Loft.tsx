import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import { DOORS, type Door } from '../data/doors'
import type { Flock, Journey } from '../flock'
import { asset } from '../lib/asset'
import { onSwitch, wantsStillness, type Mode } from '../lib/mode'
import { stageFor } from '../lib/wall'

const WIDE = '(min-width: 700px)'
const NIGHT_ALT = 'A pigeon loft on a roof in Dhaka at night. Under one bulb, pigeons of many breeds sit in painted wooden holes. Behind the tin roof stand the lit windows of the city.'
const FEATHERS = asset('/textures/feathers.avif')
const files = (name: string, widths: number[]) => widths.map((w) => `${asset(`/photos/wall/${name}-${w}.avif`)} ${w}w`).join(', ')

/** One picture of the wall for phones, a wider one with more holes for everything else. For "data-first" see index.html. */
function Wall({ mode, image, onLoad }: { mode: Mode; image?: Ref<HTMLImageElement>; onLoad?: () => void }) {
  const night = mode === 'night'
  return (
    <picture className={`wall wall--${mode}`}>
      <source media={WIDE} srcSet={files(`wide-${mode}`, [1560, 2200, 3000])} sizes="clamp(100vw, 212svh, 156vw)" width={3000} height={1349} />
      <img
        ref={image}
        onLoad={onLoad}
        src={asset(`/photos/wall/phone-${mode}-780.avif`)}
        srcSet={files(`phone-${mode}`, [780, 1170])}
        sizes="100vw"
        width={1170}
        height={1789}
        alt={night ? NIGHT_ALT : ''}
        loading="lazy"
        data-first={mode}
        fetchPriority={night ? undefined : 'low'}
        decoding={night ? 'sync' : 'async'}
      />
    </picture>
  )
}

/** The homer above the water turns to whoever points at it. On a touch screen nobody points, so it looks up by itself now and then. */
function Glance() {
  const [looking, setLooking] = useState(false)
  useEffect(() => {
    if (wantsStillness() || window.matchMedia('(hover: hover)').matches) return
    let timer = 0
    const plan = (next: boolean) => {
      timer = window.setTimeout(() => {
        setLooking(next)
        plan(!next)
      }, next ? 5000 + Math.random() * 6000 : 1800)
    }
    plan(true)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <picture className={looking ? 'door__glance is-looking' : 'door__glance'}>
      <source media={WIDE} srcSet={asset('/photos/wall/glance-wide.avif')} />
      <img src={asset('/photos/wall/glance-phone.avif')} width={341} height={345} alt="" decoding="async" />
    </picture>
  )
}

/** A name plate that is also the small door of its hole. By day it falls open and shows its other side. */
function Plate({ door: { to, name, bangla, stretch, phone, wide }, index, children }: { door: Door; index: number; children?: ReactNode }) {
  const [column, row, span] = phone
  const [wideColumn, wideRow, wideSpan] = wide
  const place = { '--c': column, '--r': row, '--s': span, '--wc': wideColumn, '--wr': wideRow, '--ws': wideSpan, '--n': (index * 5) % 8, '--stretch': `${stretch}%` } as CSSProperties
  return (
    <li className={`door ${name.length > 9 ? 'door--long' : ''}`} style={place}>
      <Link to={to}>
        {children}
        <span className="door__leaf">
          <span className="door__face"><b>{name}</b> <i lang="bn">{bangla}</i></span>
          <span className="door__face door__face--day" aria-hidden="true"><i lang="bn">{bangla}</i> <b>{name}</b></span>
        </span>
      </Link>
    </li>
  )
}

export function Loft() {
  const box = useRef<HTMLElement>(null)
  const wall = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const flock = useRef<Promise<Flock | null>>(undefined)
  // The second picture waits until the page is ready.
  const [ready, setReady] = useState(false)
  const [hasDay, setHasDay] = useState(false)
  const dayImage = useRef<HTMLImageElement>(null)
  const [journey, setJourney] = useState<Journey>()

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1200))
    const cancel = window.cancelIdleCallback ?? window.clearTimeout
    const id = idle(() => setReady(true), { timeout: 3000 })
    return () => cancel(id)
  }, [])

  // On a page that starts by day the picture may be there before React is.
  useEffect(() => {
    if (dayImage.current?.complete && dayImage.current.naturalWidth > 0) setHasDay(true)
  }, [ready])

  useEffect(() => onSwitch((mode) => {
    const seen = (box.current?.getBoundingClientRect().bottom ?? 0) > 160
    // At once: the doors take their timing from the class that is there when the colours change.
    flushSync(() => {
      setReady(true)
      if (seen && !wantsStillness()) setJourney(mode === 'day' ? 'out' : 'home')
    })
  }), [])

  // Last of all the two small files of the flock. After that the switch has nothing to load.
  useEffect(() => {
    if (!hasDay || wantsStillness()) return
    import('../flock').catch(() => null)
    new Image().src = FEATHERS
  }, [hasDay])

  useEffect(() => {
    if (!journey) return
    let current = true
    const done = () => current && setJourney(undefined)
    flock.current ??= import('../flock').then(({ createFlock }) => createFlock(canvas.current!, FEATHERS)).catch(() => null)
    flock.current.then(async (birds) => {
      if (!current || !canvas.current || !wall.current) return
      const layout = window.matchMedia(WIDE).matches ? 'wide' : 'phone'
      const started = performance.now()
      await birds?.fly(journey, stageFor(canvas.current.getBoundingClientRect(), wall.current.getBoundingClientRect(), layout))
      // Without WebGL the evening still needs its time.
      const rest = (journey === 'home' ? 3500 : 0) - (performance.now() - started)
      window.setTimeout(done, Math.max(0, rest))
    })
    return () => {
      current = false
      flock.current?.then((birds) => birds?.stop())
    }
  }, [journey])

  return (
    <section ref={box} className={['loft', ready && 'is-ready', hasDay && 'has-day', journey && `is-flying-${journey}`].filter(Boolean).join(' ')}>
      <div className="loft__frame">
        <h1 className="headline"><span>Everything</span> <span>a pigeon needs,</span> <span>except the pigeon.</span></h1>
        <div className="loft__wall" ref={wall}>
          <Wall mode="night" />
          <Wall mode="day" image={dayImage} onLoad={() => setHasDay(true)} />
          <span className="loft__dusk" />
          <ul>{DOORS.map((door, index) => <Plate key={door.name} door={door} index={index}>{ready && door.name === 'Water' && <Glance />}</Plate>)}</ul>
        </div>
      </div>
      <canvas ref={canvas} className="loft__flock" aria-hidden="true" />
    </section>
  )
}
