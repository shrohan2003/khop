import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../components/Icon'
import { Photo } from '../components/Photo'
import { SmallHole } from '../components/SmallHole'
import { addDays, calendar, eggSteps, isDate, range, weekday } from '../lib/eggs'
import { useHydrated } from '../lib/persisted'
import { useUrlState } from '../lib/useUrlState'

const read = (params: URLSearchParams) => ({ egg: isDate(params.get('egg') ?? '') ? params.get('egg')! : '' })
const write = ({ egg }: { egg: string }) => (egg ? new URLSearchParams({ egg }) : new URLSearchParams())
/** Today in the visitor's own time zone. */
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
const between = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000)

/** What the hole beside each date shows: eggs, a bird that sits, the other bird on the next eggs, a young one on its feet. */
const HOLES = { laid: 2, hatch: 0, next: 1, leave: 5 }
const GOODS = { hatch: ['breeding-mix', 'Breeding mix'], ring: ['numbered-rings', 'Numbered rings'], next: ['clay-bowl', 'A second bowl'], leave: ['box-perches', 'Box perches'], laid: ['oyster-shell', 'Oyster shell'] } as const

export function Eggs() {
  const [{ egg }, update] = useUrlState(read, write)
  const ready = useHydrated()
  const [link, setLink] = useState('')
  // The finished page has all steps but knows no day yet. The dates come in when the browser takes over.
  const now = ready ? today() : ''
  const date = egg || now

  // The file is made here in the browser. Nothing is sent anywhere.
  useEffect(() => {
    if (!isDate(date)) return
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')
    const url = URL.createObjectURL(new Blob([calendar(date, stamp)], { type: 'text/calendar' }))
    setLink(url)
    return () => URL.revokeObjectURL(url)
  }, [date])

  return (
    <div className="eggs">
      <div className="eggs__ask">
        <h1>Egg calendar <span lang="bn">ডিমের তারিখ</span></h1>
        <p>A pair lays two eggs. The day of the second one decides everything that follows.</p>
        <label className="eggs__date" htmlFor="egg">Second egg laid on</label>
        <input id="egg" type="date" value={date} onChange={(event) => isDate(event.target.value) && update({ egg: event.target.value })} />
        <div className="eggs__near">
          <button type="button" className="textbutton" onClick={() => update({ egg: addDays(date, -1) })}>A day earlier</button>
          <button type="button" className="textbutton" onClick={() => update({ egg: addDays(date, 1) })}>A day later</button>
        </div>
        <a className="button" href={link || undefined} download={`khop-eggs-${date}.ics`}><Icon name="calendar" size={20} /> Put it in my calendar</a>
      </div>
      <ol className="eggs__steps" aria-live={egg ? 'polite' : undefined}>
        {eggSteps(date || '2026-01-01').map((step) => {
          const days = between(now, step.from)
          const [slug, name] = GOODS[step.id]
          const state = between(now, step.to) < 0 ? 'past' : days <= 0 ? 'now' : 'coming'
          return (
            <li key={step.id} className={`egg is-${state}`}>
              <span className="egg__hole" aria-hidden="true">{step.id === 'ring' ? <Photo name="goods/my-rings" alt="" sizes="132px" /> : <SmallHole tile={HOLES[step.id]} />}</span>
              <p className="egg__when">{date ? <><b>{range(step.from, step.to)}</b> <small>{state === 'now' ? 'now' : state === 'past' ? 'over' : days === 1 ? 'tomorrow' : `in ${days} days`}</small></> : <b>…</b>}</p>
              <div className="egg__text">
                <h2>{step.name}</h2>
                <p>{step.text} <small>{date && `From ${weekday(step.from)}.`}</small></p>
                <Link to={`/products/${slug}`}>{name}</Link>
              </div>
            </li>
          )
        })}
      </ol>
      <p className="eggs__note">Pigeons do not read calendars. A cold week or a young pair can move every date by a day or two.</p>
    </div>
  )
}
