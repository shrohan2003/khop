import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Photo } from '../components/Photo'
import { Quantity } from '../components/Quantity'
import { Recipe } from '../components/Recipe'
import { RingStamp } from '../components/RingStamp'
import { WishButton } from '../components/WishButton'
import { findProduct, hole, inStock, stamp, type Product as Item } from '../data/products'
import { addToBag, bagStore, maxQty, sameItem } from '../lib/bag'
import { writeMix } from '../lib/mixer'
import { taka } from '../lib/money'
import { NotFound } from './NotFound'

const stockText = (stock: number) => (stock === 0 ? 'Sold out' : stock <= 5 ? `Only ${stock} left` : 'In stock')

function Buy({ product }: { product: Item }) {
  const [chosen, setChosen] = useState((product.options.find((o) => o.stock > 0) ?? product.options[0]!).id)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(0)
  const option = product.options.find((o) => o.id === chosen)!
  const item = { slug: product.slug, option: chosen }
  const inBag = bagStore.use().find((line) => sameItem(line, item))?.qty ?? 0
  const room = maxQty(item) - inBag

  const choose = (id: string) => { setChosen(id); setQty(1); setAdded(0) }
  const add = () => { addToBag({ ...item, qty }); setAdded(qty); setQty(1) }

  return (
    <div className="buy">
      {product.options.length > 1 && (
        <fieldset className="options">
          <legend>{product.choose}</legend>
          {product.options.map((o) => (
            <label key={o.id} className={o.stock === 0 ? 'is-out' : ''}>
              <input type="radio" name="option" value={o.id} checked={o.id === chosen} onChange={() => choose(o.id)} />
              <span>{o.name}<small>{o.stock === 0 ? 'sold out' : taka(o.price)}</small></span>
            </label>
          ))}
        </fieldset>
      )}
      <p className="buy__price">
        <strong>{taka(option.price)}</strong>
        {option.kg >= 5 && option.price / option.kg < 200 && <span>{taka(Math.round(option.price / option.kg))} a kilo</span>}
        <span className={option.stock <= 5 ? 'buy__low' : ''}>{stockText(option.stock)}</span>
      </p>
      <div className="buy__row">
        <Quantity value={Math.min(qty, Math.max(1, room))} max={Math.max(1, room)} onChange={setQty} label={product.name} />
        <button type="button" className="button" onClick={add} disabled={room < 1}>{option.stock === 0 ? 'Sold out' : room < 1 ? 'All of them are in your bag' : 'Add to bag'}</button>
      </div>
      <div className="after">
        <WishButton slug={product.slug} name={product.name} label />
        <p role="status">{added > 0 && <>{added} in your bag. <Link to="/bag">Open the bag</Link></>}</p>
      </div>
    </div>
  )
}

export function Product() {
  const product = findProduct(useParams().slug ?? '')
  if (!product) return <NotFound />
  const place = hole(product.hole)
  return (
    <article className="product" key={product.slug}>
      <div className={`product__wall ${product.wide ? 'product__wall--wide' : ''}`}>
        <div className="product__hole hole">
          <Photo name={`goods/${product.slug}`} alt="" wide={product.wide} first sizes={product.wide ? '(min-width: 900px) 56vw, 100vw' : '(min-width: 900px) 44vw, 100vw'} />
        </div>
        <h1 className="product__plate nameplate">{product.name} <span lang="bn">{product.bangla}</span></h1>
      </div>
      <div className="product__text">
        <p className="product__place"><RingStamp text={stamp(product.number)} colour={place.ring} /> <Link to={`/shop?hole=${place.id}`}>{place.name}</Link></p>
        <p className="product__line">{product.line}</p>
        <Buy product={product} />
        <p>{product.text}</p>
        <dl className="facts">
          {product.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
      {product.mix && Object.keys(product.mix).length > 1 && (
        <section className="product__mix" aria-labelledby="inside">
          <h2 id="inside">What is inside</h2>
          <Recipe mix={product.mix} />
          <Link className="button button--quiet" to={`/mixer?mix=${writeMix(product.mix)}`}>Change it in the mixer</Link>
        </section>
      )}
      <section className="product__with" aria-labelledby="with">
        <h2 id="with">Goes with it</h2>
        <ul>
          {product.with.map(findProduct).filter((p) => p !== undefined).map((p) => (
            <li key={p.slug}>
              <Link to={`/products/${p.slug}`}>
                <span className="small-hole hole"><Photo name={`goods/${p.slug}`} alt="" wide={p.wide} sizes="120px" /></span>
                <span><b>{p.name}</b>{inStock(p) ? taka(Math.min(...p.options.map((o) => o.price))) : 'sold out'}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
