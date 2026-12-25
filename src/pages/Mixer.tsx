import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { Bowl, type Throw } from '../components/Bowl'
import { ProteinScale } from '../components/ProteinScale'
import { Quantity } from '../components/Quantity'
import { Share } from '../components/Share'
import { GRAINS, MIXES, NEEDS, type NeedId } from '../data/grains'
import { addToBag } from '../lib/bag'
import { grainPicture } from '../lib/grainPicture'
import { BOWL, HANDFUL, PACKS, addHandful, advise, daysPerPack, packPrice, pricePerKilo, protein, readMix, readNeed, recipe, setShare, toGrams, toMix, total, writeMix, type Grams, type Pack } from '../lib/mixer'
import { taka } from '../lib/money'
import { useUrlState } from '../lib/useUrlState'

interface State {
  grams: Grams
  need: NeedId
  birds: number
}
const MAX_BIRDS = 200
const readBirds = (value: string | null) => Math.min(MAX_BIRDS, Math.max(1, Math.round(Number(value)) || 10))

const read = (params: URLSearchParams): State => ({ grams: toGrams(readMix(params.get('mix'))), need: readNeed(params.get('for')), birds: readBirds(params.get('birds')) })
const write = ({ grams, need, birds }: State) => {
  const params = new URLSearchParams()
  const mix = writeMix(toMix(grams))
  if (mix) params.set('mix', mix)
  if (need !== 'resting') params.set('for', need)
  if (birds !== 10) params.set('birds', String(birds))
  return params
}

/** Five mixes that are right already, as a place to start. */
function Starts({ onChoose }: { onChoose: (grams: Grams) => void }) {
  return (
    <div className="starts-row" role="group" aria-label="Start from a ready mix">
      {Object.entries(MIXES).map(([id, { name, mix }]) => <button key={id} type="button" className="textbutton" aria-label={`Start from the ${name} mix`} onClick={() => onChoose(toGrams(mix))}>{name}</button>)}
    </div>
  )
}

export function Mixer() {
  const [{ grams, need: needId, birds }, update] = useUrlState(read, write)
  const [thrown, setThrown] = useState<Throw>()
  const [before, setBefore] = useState<Grams[]>([])
  const [pack, setPack] = useState<Pack>(5)
  const [added, setAdded] = useState('')

  const need = NEEDS.find((n) => n.id === needId)!
  const mix = toMix(grams)
  const weight = Math.round(total(grams))
  const percent = protein(mix)
  const advice = advise(mix, need)
  const code = writeMix(mix)
  const days = daysPerPack(pack, birds, need.grams)

  /** `falling` is what the visitor sees dropping into the bowl. */
  const change = (next: Grams, falling?: Grams) => {
    setBefore((old) => [...old.slice(-30), grams])
    if (falling) setThrown((last) => ({ of: falling, key: (last?.key ?? 0) + 1 }))
    update({ grams: next })
    setAdded('')
  }
  const undo = () => {
    const last = before.at(-1)
    if (!last) return
    setBefore(before.slice(0, -1))
    update({ grams: last })
  }

  return (
    <div className="mixer">
      <div className="mixer__head">
        <h1>Feed mixer <span lang="bn">খাবার মেশান</span></h1>
        <div className="plates" role="group" aria-label="What do your birds do now?">
          {NEEDS.map((n) => <button key={n.id} type="button" className="plate" aria-pressed={n.id === needId} onClick={() => update({ need: n.id })}>{n.name}</button>)}
        </div>
      </div>

      <div className="mixer__left">
        <div className="mixer__bowl">
          <Bowl grams={grams} thrown={thrown} label={weight ? `A bowl with ${recipe(mix)}` : 'An empty bowl'} />
          <button type="button" className="corner corner--undo" onClick={undo} disabled={before.length === 0}>Take back</button>
          <button type="button" className="corner corner--empty" onClick={() => change({})} disabled={weight === 0}>Empty</button>
          <p className="corner corner--protein"><b>{weight ? percent.toFixed(1) : 0}%</b> protein</p>
          <p className="corner corner--price"><b>{weight ? taka(pricePerKilo(mix)) : taka(0)}</b> a kilo</p>
        </div>

        <div className="mixer__result">
          <ProteinScale protein={percent} need={need} verdict={advice.verdict} />
          <div className={`advice advice--${advice.verdict}`} aria-live="polite">
            <p><b>{advice.text}</b></p>
            {advice.note && <p>{advice.note}</p>}
            {weight === 0 && <Starts onChoose={(ready) => change(ready, ready)} />}
          </div>
        </div>
      </div>

      <ul className="grains" aria-label="Throw in a handful">
        {GRAINS.map(({ id, name, bangla }) => (
          <li key={id}>
            <button type="button" onClick={() => change(addHandful(grams, id), { [id]: HANDFUL })}>
              <span className="hidden">A handful of</span>{' '}
              <span className="grains__plate nameplate">{name} <i lang="bn">{bangla}</i></span>
              <span className="grains__box" style={grainPicture(id) as CSSProperties}>
                {mix[id] && <b><span className="hidden">now</span> {mix[id]}%</b>}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <section className="shares" aria-labelledby="shares">
        <h2 id="shares">Exact shares</h2>
        {/* Both keep their place, so that nothing moves when the first grain falls. */}
        <div className="shares__top">
          <p className={weight === 0 ? '' : 'is-away'}>The first grain fills the whole bowl. The next ones take their share of it.</p>
          <div className={weight === 0 ? 'shares__starts is-away' : 'shares__starts'}><span>Ready mixes</span><Starts onChoose={(ready) => change(ready, ready)} /></div>
        </div>
        <ul>
          {GRAINS.map(({ id, name, protein: p, price, note }) => (
            <li key={id}>
              <label htmlFor={`share-${id}`}>{name} <small>{p}% protein, {taka(price)}</small></label>
              <input id={`share-${id}`} type="range" min={0} max={100} value={mix[id] ?? 0} onChange={(event) => change(setShare(grams, id, Number(event.target.value)))} title={note} style={{ '--value': `${mix[id] ?? 0}%` } as CSSProperties} />
              <span className="shares__number"><input type="number" inputMode="numeric" min={0} max={100} value={mix[id] ?? 0} onChange={(event) => change(setShare(grams, id, Number(event.target.value)))} aria-label={`${name}, percent`} />%</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="order" aria-labelledby="order">
        <h2 id="order">One sack of it</h2>
        <div className="order__birds"><Quantity value={birds} max={MAX_BIRDS} onChange={(value) => update({ birds: value })} label="birds" /> <span>{birds === 1 ? 'bird' : 'birds'}, {need.grams} g each a day</span></div>
        <fieldset className="options">
          <legend>Pack</legend>
          {PACKS.map((kg) => (
            <label key={kg}>
              <input type="radio" name="pack" checked={pack === kg} onChange={() => setPack(kg)} />
              <span>{kg} kg<small>{weight ? taka(packPrice(mix, kg)) : ''}</small></span>
            </label>
          ))}
        </fieldset>
        <p className="order__days" aria-live="polite">{weight ? <>{pack} kg feed your {birds} {birds === 1 ? 'bird' : 'birds'} for <b>{days} {days === 1 ? 'day' : 'days'}</b>. Keep grit beside it.</> : <>The bowl holds {BOWL / 1000} kg. Tap a grain to throw in a handful of {HANDFUL} g.</>}</p>
        <button type="button" className="button" disabled={weight === 0} onClick={() => { addToBag({ slug: 'my-mix', option: `${pack}kg`, qty: 1, made: code }); setAdded(`${pack} kg of your mix`) }}>Put my mix in the bag</button>
        <div className="after">
          {weight > 0 && <Share title="My pigeon mix">Share this mix</Share>}
          <p role="status">{added && <>{added} in your bag. <Link to="/bag">Open the bag</Link></>}</p>
        </div>
      </section>
    </div>
  )
}
