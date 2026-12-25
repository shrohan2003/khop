import { useRef } from 'react'
import { Link } from 'react-router'
import { Icon } from '../components/Icon'
import { Photo } from '../components/Photo'
import { RingStamp } from '../components/RingStamp'
import { BREEDS, KINDS, findBreed, type Breed } from '../data/breeds'
import { findProduct } from '../data/products'
import { wantsStillness } from '../lib/mode'
import { useUrlState } from '../lib/useUrlState'

const read = (params: URLSearchParams) => ({ breed: findBreed(params.get('breed'))?.slug ?? BREEDS[0]!.slug })
const write = ({ breed }: { breed: string }) => new URLSearchParams({ breed })

function Card({ breed: b }: { breed: Breed }) {
  return (
    <article className="breed" aria-labelledby="breed-name" aria-live="polite">
      <div className="breed__hole hole"><Photo key={b.slug} name={`breeds/${b.slug}`} alt={`${b.name} pigeon`} first sizes="(min-width: 900px) 520px, 100vw" /></div>
      <div className="breed__text">
        <h2 id="breed-name">{b.name} {b.bangla && <span lang="bn">{b.bangla}</span>}</h2>
        <p>{b.text}</p>
        <dl className="facts">
          <div><dt>From</dt><dd>{b.from}</dd></div>
          <div><dt>Weight</dt><dd>{b.weight}</dd></div>
          <div><dt>Kept for</dt><dd>{b.keptFor}</dd></div>
          <div><dt>Closed ring</dt><dd>{b.ring} mm inside</dd></div>
        </dl>
        <p><b>Care.</b> {b.care}</p>
      </div>
      <div className="breed__more">
        <ul className="breed__goods" aria-label={`Good for ${b.name}`}>
          {b.products.map(findProduct).filter((p) => p !== undefined).map((p) => (
            <li key={p.slug}><Link to={`/products/${p.slug}`}><span className="small-hole hole"><Photo name={`goods/${p.slug}`} alt="" wide={p.wide} sizes="120px" /></span>{p.name}</Link></li>
          ))}
        </ul>
        <Link className="button button--quiet" to={`/rings?breed=${b.slug}`}>Make rings for it <Icon name="right" size={20} /></Link>
      </div>
    </article>
  )
}

export function Breeds() {
  const [{ breed }, update] = useUrlState(read, write)
  const top = useRef<HTMLDivElement>(null)
  const chosen = findBreed(breed)!
  const choose = (slug: string) => {
    update({ breed: slug })
    top.current?.scrollIntoView({ block: 'start', behavior: wantsStillness() ? 'auto' : 'smooth' })
  }
  return (
    <div className="breeds">
      <div ref={top} className="breeds__top">
        <h1>Twelve breeds <span lang="bn">জাত</span></h1>
        <Card breed={chosen} />
      </div>
      <ul className="breeds__wall">
        {BREEDS.map((b) => (
          <li key={b.slug}>
            <button type="button" aria-pressed={b.slug === chosen.slug} onClick={() => choose(b.slug)}>
              <span className="breeds__plate nameplate"><b>{b.name}</b> <small>{KINDS[b.kind]}</small></span>
              <span className="breeds__hole hole">
                <Photo name={`breeds/${b.slug}`} alt="" sizes="(min-width: 1080px) 210px, (min-width: 700px) 24vw, 32vw" />
                <RingStamp text={`${b.ring} mm`} colour="silver" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="breeds__note">The Giribaz (<span lang="bn">গিরিবাজ</span>), Dhaka’s own high flyer, is missing here. We found no free photo that is surely one, and we do not guess with somebody’s bird. Do you have one? <Link to="/contact">Tell us.</Link></p>
    </div>
  )
}
