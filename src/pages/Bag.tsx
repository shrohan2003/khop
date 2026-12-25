import { Link } from 'react-router'
import { Empty } from '../components/Empty'
import { Photo } from '../components/Photo'
import { Quantity } from '../components/Quantity'
import { Sums } from '../components/Sums'
import { findProduct } from '../data/products'
import { bagStore, keyOf, lookUp, maxQty, setQty } from '../lib/bag'
import { taka } from '../lib/money'
import { useHydrated } from '../lib/persisted'

export function Bag() {
  const lines = bagStore.use()
  const ready = useHydrated()
  if (!ready) return <div className="bag"><h1>Bag</h1><p className="wait" role="status">Opening your bag …</p></div>
  if (lines.length === 0) {
    return (
      <div className="bag">
        <h1>Bag <span lang="bn">থলে</span></h1>
        <Empty title="Empty, and very light.">
          <p>Start with a sack of grain, or let the planner write the list for you.</p>
          <p className="empty__ways"><Link className="button" to="/shop">To the shop</Link> <Link className="button button--quiet" to="/planner">Plan a loft</Link></p>
        </Empty>
      </div>
    )
  }
  return (
    <div className="bag">
      <h1>Bag <span lang="bn">থলে</span></h1>
      <ul className="bag__lines">
        {lines.map((line) => {
          const info = lookUp(line)!
          return (
            <li key={keyOf(line)}>
              <Link to={info.link} className="small-hole hole" tabIndex={-1} aria-hidden="true"><Photo name={`goods/${line.slug}`} alt="" wide={findProduct(line.slug)?.wide} sizes="110px" /></Link>
              <div className="bag__what">
                <h2><Link to={info.link}>{info.name}</Link></h2>
                <p>{info.option}</p>
              </div>
              <Quantity value={line.qty} max={maxQty(line)} onChange={(qty) => bagStore.set(setQty(lines, line, qty))} label={info.name} />
              <button type="button" className="textbutton" onClick={() => bagStore.set(setQty(lines, line, 0))} aria-label={`Remove ${info.name}`}>Remove</button>
              <p className="bag__price">{taka(info.price * line.qty)}</p>
            </li>
          )
        })}
      </ul>
      <aside className="bag__side" aria-label="Costs">
        <Sums lines={lines} />
        <Link className="button" to="/checkout">Go to checkout</Link>
      </aside>
    </div>
  )
}
