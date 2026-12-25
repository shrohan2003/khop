import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { Empty } from '../components/Empty'
import { Icon } from '../components/Icon'
import { MadeTile, Tile } from '../components/Tile'
import { breedCalled } from '../data/breeds'
import { HOLES, PRODUCTS, hole } from '../data/products'
import { SORTS, asksForBirds, filterMade, filterProducts, readFilters, writeFilters, type Sort } from '../lib/catalogue'
import { useUrlState } from '../lib/useUrlState'

/** Why the hole is empty. Some people look for birds. */
function Reason({ q }: { q: string }) {
  const breed = breedCalled(q)
  if (!q.trim()) return <p>Everything in here is sold out.</p>
  if (breed) return <p>We sell no birds. But there is a page about the <Link to={`/breeds?breed=${breed.slug}`}>{breed.name}</Link>.</p>
  if (asksForBirds(q)) return <p>We sell no birds. Everything else that a pigeon needs is on the wall.</p>
  return <p>Nothing here matches “{q}”. Try one word less, or a grain, or the Bangla name.</p>
}

export function Shop() {
  const [filters, update] = useUrlState(readFilters, writeFilters)
  const found = filterProducts(PRODUCTS, filters)
  const place = filters.hole ? hole(filters.hole) : undefined
  const goods = found.map((product, index) => <Tile key={product.slug} product={product} first={index < 2} />)
  const made = filterMade(filters).map((m) => <MadeTile key={m.slug} made={m} />)
  const count = goods.length + made.length
  const reset = () => update({ q: '', hole: '', stock: false, sort: 'shelf' })
  // The word may fit something in another hole, or something that is sold out.
  const everywhere = { ...filters, hole: '', stock: false } as const
  const elsewhere = count === 0 && filters.q.trim() ? filterProducts(PRODUCTS, everywhere).length + filterMade(everywhere).length : 0

  return (
    <div className="shop">
      <div className="shop__head">
        <h1>{place ? place.name : 'The whole wall'} <span lang="bn">{place ? place.bangla : 'দোকান'}</span></h1>
        <form role="search" className="search" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="q" className="hidden">Search the shop</label>
          <Icon name="search" size={20} />
          <input id="q" name="q" type="search" placeholder="bowl, পানি, millet …" value={filters.q} onChange={(event) => update({ q: event.target.value })} autoComplete="off" enterKeyHint="search" />
        </form>
      </div>

      <div className="plates" role="group" aria-label="Holes of the wall">
        <button type="button" className="plate" aria-pressed={!filters.hole} onClick={() => update({ hole: '' })}>All</button>
        {HOLES.map((h) => (
          <button key={h.id} type="button" className={`plate plate--${h.ring}`} aria-pressed={filters.hole === h.id} onClick={() => update({ hole: filters.hole === h.id ? '' : h.id })}>{h.name}</button>
        ))}
      </div>

      <div className="shop__bar">
        <p aria-live="polite">{count} {count === 1 ? 'thing' : 'things'}{place && <span className="shop__about">. {place.about}</span>}</p>
        <label className="tick"><input type="checkbox" checked={filters.stock} onChange={(event) => update({ stock: event.target.checked })} /> In stock</label>
        <label className="sort">
          <span className="hidden">Order</span>
          <select value={filters.sort} onChange={(event) => update({ sort: event.target.value as Sort })}>
            {Object.entries(SORTS).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      </div>

      {count > 0 ? (
        <ul className="tiles" style={{ '--count': count } as CSSProperties}>
          {/* Who looks for "ring" meets the workshop first. On the whole wall it stands at the end. */}
          {filters.q ? [...made, ...goods] : [...goods, ...made]}
        </ul>
      ) : (
        <Empty title="This hole is empty.">
          {elsewhere > 0 ? (
            <>
              <p>Nothing in here matches “{filters.q}”, but {elsewhere === 1 ? 'one thing on the whole wall does' : `${elsewhere} things on the whole wall do`}.</p>
              <button type="button" className="button" onClick={() => update({ hole: '', stock: false })}>{elsewhere === 1 ? 'Show it' : 'Show them'}</button>
            </>
          ) : (
            <>
              <Reason q={filters.q} />
              <button type="button" className="button" onClick={reset}>Show the whole wall</button>
            </>
          )}
        </Empty>
      )}
    </div>
  )
}
