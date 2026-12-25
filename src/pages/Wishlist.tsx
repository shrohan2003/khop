import { Link } from 'react-router'
import { Empty } from '../components/Empty'
import { Tile } from '../components/Tile'
import { findProduct } from '../data/products'
import { addToBag, firstOption, wishStore } from '../lib/bag'
import { useHydrated } from '../lib/persisted'

export function Wishlist() {
  const products = wishStore.use().map(findProduct).filter((p) => p !== undefined)
  const ready = useHydrated()
  const lines = products.map((p) => firstOption(p.slug)).filter((l) => l !== undefined)
  return (
    <div className="shop">
      <div className="shop__head"><h1>Wishlist <span lang="bn">পছন্দ</span></h1></div>
      {!ready ? <p className="wait" role="status">Looking for your list …</p> : products.length === 0 ? (
        <Empty title="Nothing on the list yet.">
          <p>Press the heart on anything you like. The list stays in this browser and nobody else sees it.</p>
          <Link className="button" to="/shop">Look around</Link>
        </Empty>
      ) : (
        <>
          <div className="shop__bar">
            <p>{products.length} {products.length === 1 ? 'thing' : 'things'}, kept in this browser.</p>
            {lines.length > 0 && <button type="button" className="button button--small" onClick={() => addToBag(...lines)}>Put all in the bag</button>}
          </div>
          <ul className="tiles">{products.map((p) => <Tile key={p.slug} product={p} />)}</ul>
        </>
      )}
    </div>
  )
}
