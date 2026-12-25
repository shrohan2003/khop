import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { Photo } from '../components/Photo'
import { Quantity } from '../components/Quantity'
import { SmallHole } from '../components/SmallHole'
import { findProduct } from '../data/products'
import { addToBag, keyOf, lookUp } from '../lib/bag'
import { taka } from '../lib/money'
import { MAX_PAIRS, RULES, plan, shoppingList, type Loft } from '../lib/planner'
import { useUrlState } from '../lib/useUrlState'

const read = (params: URLSearchParams): Loft => ({
  pairs: Math.min(MAX_PAIRS, Math.max(1, Math.round(Number(params.get('pairs'))) || 4)),
  heavy: params.get('breed') === 'heavy',
  breeding: params.get('breeding') !== 'no',
})
const write = ({ pairs, heavy, breeding }: Loft) => {
  const params = new URLSearchParams({ pairs: String(pairs) })
  if (heavy) params.set('breed', 'heavy')
  if (!breeding) params.set('breeding', 'no')
  return params
}

/** Which picture of the sheet a hole can show (see SmallHole). */
const HENS = { light: [0, 1], heavy: [1, 12] }
const EGGS = [2, 3]
const SITTERS = { light: [4, 5, 6, 7, 8, 9], heavy: [10, 11, 13] }
const EMPTY = 14
/** Few holes are large, many are small, so the wall always fits on the screen. */
const columns = (count: number, steps: [upTo: number, columns: number][]) => (steps.find(([upTo]) => count <= upTo) ?? steps.at(-1)!)[1]
const NARROW: [number, number][] = [[12, 4], [24, 5], [40, 6], [70, 8], [Infinity, 9]]
const WIDE: [number, number][] = [[14, 6], [30, 8], [60, 10], [Infinity, 13]]

/** The loft itself. It grows with every pair. */
function Wall({ loft }: { loft: Loft }) {
  const { nests, perches, birds } = plan(loft)
  const kind = loft.heavy ? 'heavy' : 'light'
  const sitting = loft.breeding ? loft.pairs : 0
  const size = { '--narrow': columns(nests + perches, NARROW), '--wide': columns(nests + perches, WIDE) } as CSSProperties
  return (
    <div className="grow" style={size} role="img" aria-label={`A loft with ${nests} nest holes and ${perches} perches for ${birds} birds`}>
      {nests > 0 && (
        <>
          <p className="nameplate">{nests} nest holes</p>
          <ul>
            {Array.from({ length: nests }, (_, i) => <li key={i}><SmallHole tile={i % 2 === 0 ? HENS[kind][(i / 2) % 2]! : EGGS[((i - 1) / 2) % 2]!} /></li>)}
          </ul>
        </>
      )}
      <p className="nameplate">{perches} perches</p>
      <ul>
        {Array.from({ length: perches }, (_, i) => <li key={i}><SmallHole tile={i < birds - sitting ? SITTERS[kind][(i * 5 + (i >> 2)) % SITTERS[kind].length]! : EMPTY} /></li>)}
      </ul>
    </div>
  )
}

export function Planner() {
  const [loft, update] = useUrlState(read, write)
  const [without, setWithout] = useState<string[]>([])
  const [added, setAdded] = useState(0)
  const p = plan(loft)
  const list = shoppingList(loft)
  const wanted = list.filter((item) => !without.includes(keyOf(item)))
  const sum = wanted.reduce((all, item) => all + (lookUp(item)?.price ?? 0) * item.qty, 0)

  const change = (next: Partial<Loft>) => { update(next); setAdded(0) }
  const toggle = (key: string) => { setWithout((old) => (old.includes(key) ? old.filter((k) => k !== key) : [...old, key])); setAdded(0) }
  const buy = () => { addToBag(...wanted.map(({ slug, option, qty }) => ({ slug, option, qty }))); setAdded(wanted.length) }

  const numbers: [name: string, value: string, rule: string][] = [
    ['Floor', `${p.floorFeet} sq ft`, `${loft.pairs} × ${RULES.floorPerPair} sq ft for each pair${loft.heavy ? `, × ${RULES.heavyFloor} for a heavy breed` : ''}. That is ${p.floorMetres} m².`],
    ...(loft.breeding ? [['Nest holes', `${p.nests}`, 'Two for each pair, at least 9 × 9 inches. The next eggs come before the young are out.'] as [string, string, string]] : []),
    ['Perches', `${p.perches}`, `${p.birds} birds and a tenth more, so that nobody has to fight for the last one.`],
    ['Feed', `${p.feed} kg a month`, `${p.birds} birds × ${p.feedPerBird} g × 30 days${loft.breeding ? ', more when there are young' : ''}.`],
    ['Water', `${p.water} litres a day`, `${p.birds} birds × ${RULES.waterPerBird} ml, the upper end, for hot days. Fresh in the morning and in the afternoon.`],
  ]

  return (
    <div className="planner">
      <div className="planner__side">
        <div className="planner__ask">
          <h1>Loft planner <span lang="bn">খোপের হিসাব</span></h1>
          <div className="planner__pairs"><Quantity value={loft.pairs} max={MAX_PAIRS} onChange={(pairs) => change({ pairs })} label="pairs" /> <span>{loft.pairs === 1 ? 'pair' : 'pairs'}, {p.birds} birds</span></div>
          <div className="plates" role="group" aria-label="Breed">
            <button type="button" className="plate" aria-pressed={!loft.heavy} onClick={() => change({ heavy: false })}>Light breed</button>
            <button type="button" className="plate" aria-pressed={loft.heavy} onClick={() => change({ heavy: true })}>Heavy, like King</button>
          </div>
          <label className="tick"><input type="checkbox" checked={loft.breeding} onChange={(event) => change({ breeding: event.target.checked })} /> They will breed</label>
        </div>
        <dl className="planner__numbers" aria-live="polite">
          {numbers.map(([name, value, rule]) => <div key={name}><dt>{name}</dt><dd><b>{value}</b><small>{rule}</small></dd></div>)}
        </dl>
      </div>
      <div className="planner__main">
        <Wall loft={loft} />
        <section className="list" aria-labelledby="list">
          <h2 id="list">What to buy</h2>
          <ul>
            {list.map((item) => {
              const info = lookUp(item)!
              const key = keyOf(item)
              return (
                <li key={key}>
                  <label>
                    <input type="checkbox" checked={!without.includes(key)} onChange={() => toggle(key)} />
                    <span className="small-hole hole"><Photo name={`goods/${item.slug}`} alt="" wide={findProduct(item.slug)?.wide} sizes="80px" /></span>
                    <span><b>{item.qty} × {info.name}</b><small>{info.option === 'One size' ? '' : `${info.option}, `}{item.why}</small></span>
                    <span className="list__price">{taka(info.price * item.qty)}</span>
                  </label>
                </li>
              )
            })}
          </ul>
          <button type="button" className="button" onClick={buy} disabled={wanted.length === 0}>{wanted.length === 0 ? 'Nothing chosen' : `Put ${wanted.length === 1 ? 'it' : `these ${wanted.length}`} in the bag, ${taka(sum)}`}</button>
          <div className="after"><p role="status">{added > 0 && <>In your bag. <Link to="/bag">Open the bag</Link></>}</p></div>
        </section>
        <p className="planner__note">Floor and nests follow a guide of Virginia Tech, feed and water the values on <Link to="/about">our source list</Link>. The extra floor for heavy breeds and the amount of grit are our own rule of thumb.</p>
      </div>
    </div>
  )
}
