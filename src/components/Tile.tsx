import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { hole, inStock, priceFrom, stamp, type Made, type Product } from '../data/products'
import { taka } from '../lib/money'
import { Photo } from './Photo'
import { RingStamp } from './RingStamp'
import { WishButton } from './WishButton'

/** No two name plates show the same piece of wood, and every name is as wide as its plate allows: 125 is the widest letter, 75 the narrowest. */
const board = (number: number, name: string) => ({ '--grain': `${(number * 137) % 480}px`, '--stretch': `${Math.max(75, Math.min(125, 158 - name.length * 4.2)).toFixed(1)}%` }) as CSSProperties

/** One pigeonhole of the shop wall: the goods stand inside, the name is on the board below. */
export function Tile({ product, first = false }: { product: Product; first?: boolean }) {
  const { slug, name, bangla, wide = false, options, number } = product
  const from = priceFrom(product)
  return (
    <li className={`tile ${wide ? 'tile--wide' : ''}`} style={board(number, name)}>
      <Link to={`/products/${slug}`} className="tile__link">
        <span className="tile__hole hole">
          <Photo name={`goods/${slug}`} alt="" wide={wide} first={first} sizes={wide ? '(min-width: 1100px) 480px, (min-width: 700px) 50vw, 100vw' : '(min-width: 1100px) 236px, (min-width: 700px) 25vw, 50vw'} />
          <RingStamp text={stamp(number)} colour={hole(product.hole).ring} />
          {!inStock(product) && <span className="tile__out">Sold out</span>}
        </span>
        <span className="tile__plate nameplate">
          <span className="tile__name">{name}</span>
          <span className="tile__bangla" lang="bn">{bangla}</span>
          <span className="tile__price">{options.length > 1 && <small>from </small>}{taka(from)}</span>
        </span>
      </Link>
      <WishButton slug={slug} name={name} />
    </li>
  )
}

/** Things that are made to order open their tool instead of a product page. */
export function MadeTile({ made }: { made: Made }) {
  return (
    <li className="tile tile--made" style={board(made.number, made.name)}>
      <Link to={made.tool} className="tile__link">
        <span className="tile__hole hole">
          <Photo name={`goods/${made.slug}`} alt="" sizes="(min-width: 1100px) 236px, (min-width: 700px) 25vw, 50vw" />
          <RingStamp text={stamp(made.number)} colour={hole(made.hole).ring} />
        </span>
        <span className="tile__plate nameplate">
          <span className="tile__name">{made.name}</span>
          <span className="tile__bangla" lang="bn">{made.bangla}</span>
          <span className="tile__price">Make it</span>
        </span>
      </Link>
    </li>
  )
}
