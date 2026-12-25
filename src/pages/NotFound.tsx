import { Link } from 'react-router'
import { Photo } from '../components/Photo'
import { RingStamp } from '../components/RingStamp'

export function NotFound() {
  return (
    <div className="missing">
      <div className="missing__hole hole"><Photo name="goods/empty" alt="" first sizes="(min-width: 900px) 44vw, 100vw" /></div>
      <div>
        <RingStamp text="KHOP 404" colour="silver" />
        <h1>This hole is empty.</h1>
        <p>A bird lived here once, or somebody typed the address with their elbow. The other holes are full.</p>
        <p className="missing__ways"><Link className="button" to="/shop">To the shop</Link> <Link className="button button--quiet" to="/">Back to the loft</Link></p>
      </div>
    </div>
  )
}
