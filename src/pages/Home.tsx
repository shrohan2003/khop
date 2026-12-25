import { useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../components/Icon'
import { Loft } from '../components/Loft'
import { Photo } from '../components/Photo'
import { Quantity } from '../components/Quantity'
import { RingStamp } from '../components/RingStamp'
import { BREEDS } from '../data/breeds'
import { MIXES, NEEDS } from '../data/grains'
import { MADE, PRODUCTS } from '../data/products'
import { addToBag, lookUp, type BagLine } from '../lib/bag'
import { eggSteps, isDate, range } from '../lib/eggs'
import { protein, writeMix } from '../lib/mixer'
import { taka } from '../lib/money'
import { MAX_PAIRS, plan } from '../lib/planner'
import { cleanLetters } from '../lib/rings'

const STARTS = [['daily', 'resting'], ['race', 'racing'], ['breeding', 'breeding'], ['moulting', 'moulting']] as const

function MixerCard() {
  return (
    <section className="tool tool--mixer" aria-labelledby="t-mixer">
      <Link to="/mixer" className="tool__hole hole" tabIndex={-1} aria-hidden="true"><Photo name="mixer/full" alt="" sizes="(min-width: 1080px) 420px, 100vw" /></Link>
      <h3 id="t-mixer" className="tool__plate nameplate"><Link to="/mixer">Feed mixer</Link> <span lang="bn">খাবার মেশান</span></h3>
      <div className="tool__body">
        <p>Throw eight grains into a bowl by the handful. It counts the protein and tells you what is missing.</p>
        <ul className="starts" aria-label="Start with">
          {STARTS.map(([mix, need]) => (
            <li key={mix}><Link to={`/mixer?mix=${writeMix(MIXES[mix].mix)}&for=${need}`}>{NEEDS.find((n) => n.id === need)!.name} <b>{Math.round(protein(MIXES[mix].mix))}%</b></Link></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function PlannerCard() {
  const [pairs, setPairs] = useState(3)
  const p = plan({ pairs, heavy: false, breeding: true })
  return (
    <section className="tool" aria-labelledby="t-planner">
      <h3 id="t-planner" className="tool__plate nameplate"><Link to="/planner">Loft planner</Link> <span lang="bn">খোপের হিসাব</span></h3>
      <div className="tool__body">
        <div className="tool__ask"><Quantity value={pairs} max={MAX_PAIRS} onChange={setPairs} label="breeding pairs" /> <span>{pairs === 1 ? 'pair needs' : 'pairs need'}</span></div>
        <p className="tool__answer" aria-live="polite"><b>{p.nests}</b> nest holes, <b>{p.floorFeet}</b>{'\u00a0'}sq{'\u00a0'}ft of floor, <b>{p.perches}</b> perches and <b>{p.feed} kg</b> of feed a month.</p>
        <Link className="tool__go" to={`/planner?pairs=${pairs}`}>Plan it and get the list <Icon name="right" size={20} /></Link>
      </div>
    </section>
  )
}

function EggCard() {
  const [date, setDate] = useState('')
  const steps = isDate(date) ? eggSteps(date) : undefined
  const hatch = steps?.find((s) => s.id === 'hatch')
  const ring = steps?.find((s) => s.id === 'ring')
  return (
    <section className="tool" aria-labelledby="t-eggs">
      <h3 id="t-eggs" className="tool__plate nameplate"><Link to="/eggs">Egg calendar</Link> <span lang="bn">ডিমের তারিখ</span></h3>
      <div className="tool__body">
        <label className="tool__ask">Second egg on <input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
        <p className="tool__answer" aria-live="polite">{hatch && ring ? <>Hatches <b>{range(hatch.from, hatch.to)}</b>, rings go on <b>{range(ring.from, ring.to)}</b>.</> : 'Pick the day and see when it hatches.'}</p>
        <Link className="tool__go" to={isDate(date) ? `/eggs?egg=${date}` : '/eggs'}>All dates <Icon name="right" size={20} /></Link>
      </div>
    </section>
  )
}

function RingCard() {
  const [letters, setLetters] = useState('KHOP')
  return (
    <section className="tool tool--rings" aria-labelledby="t-rings">
      <Link to="/rings" className="tool__hole hole" tabIndex={-1} aria-hidden="true"><Photo name="goods/my-rings" alt="" sizes="420px" /></Link>
      <h3 id="t-rings" className="tool__plate nameplate"><Link to="/rings">Ring workshop</Link> <span lang="bn">রিং বানান</span></h3>
      <div className="tool__body">
        <RingStamp text={`BD 26 ${letters || '··'} 001`} colour="neck" className="stamp--large" />
        <label className="tool__ask">Your letters <input value={letters} onChange={(event) => setLetters(cleanLetters(event.target.value))} autoCapitalize="characters" autoComplete="off" spellCheck={false} size={7} /></label>
        <Link className="tool__go" to={letters.length > 1 ? `/rings?ring=8-neck-26-${letters}-1-10` : '/rings'}>Choose size and colour <Icon name="right" size={20} /></Link>
      </div>
    </section>
  )
}

function BreedsCard() {
  return (
    <section className="tool tool--breeds" aria-labelledby="t-breeds">
      <ul>
        {['frillback', 'jacobin', 'pouter', 'mukkhi'].map((slug) => {
          const breed = BREEDS.find((b) => b.slug === slug)!
          return <li key={slug}><Link to={`/breeds?breed=${slug}`} className="hole" aria-label={breed.name}><Photo name={`breeds/${slug}`} alt="" sizes="(min-width: 700px) 220px, 25vw" /></Link></li>
        })}
      </ul>
      <h3 id="t-breeds" className="tool__plate nameplate"><Link to="/breeds">Twelve breeds</Link> <span lang="bn">জাত</span></h3>
    </section>
  )
}

/** What two birds need on their first evening. */
const FIRST_PAIR: BagLine[] = [
  { slug: 'loft-4', option: 'one', qty: 1 },
  { slug: 'clay-bowl', option: 'pair', qty: 1 },
  { slug: 'straw', option: 'one', qty: 1 },
  { slug: 'drinker-2', option: 'one', qty: 1 },
  { slug: 'daily-mix', option: '5kg', qty: 1 },
  { slug: 'red-grit', option: '1kg', qty: 1 },
]

function FirstPair() {
  const [added, setAdded] = useState(false)
  const total = FIRST_PAIR.reduce((sum, line) => sum + (lookUp(line)?.price ?? 0) * line.qty, 0)
  return (
    <section className="first" aria-labelledby="first">
      <div className="first__text">
        <h2 id="first">The first pair</h2>
        <p>All that two birds need on their first evening. The birds themselves come from a neighbour who has too many. There is always one.</p>
      </div>
      <ul>
        {FIRST_PAIR.map((line) => {
          const { name, option, price, link } = lookUp(line)!
          // "Loft kit, 4 holes" already says which one.
          const which = name.includes(option) ? '' : `${option}, `
          return (
            <li key={line.slug}><Link to={link}><span className="small-hole hole"><Photo name={`goods/${line.slug}`} alt="" sizes="(min-width: 700px) 200px, 33vw" /></span><b>{name}</b><span>{which}{taka(price)}</span></Link></li>
          )
        })}
      </ul>
      <div className="first__buy">
        <button type="button" className="button" onClick={() => { addToBag(...FIRST_PAIR); setAdded(true) }}>Put all six in the bag, {taka(total)}</button>
        <p role="status">{added && <>In your bag. <Link to="/bag">Open the bag</Link></>}</p>
      </div>
    </section>
  )
}

export function Home() {
  return (
    <>
      <Loft />
      <div className="home">
        <p className="home__ways">
          <Link className="button" to="/shop">All {PRODUCTS.length + MADE.length} things</Link>
          <Link className="button button--quiet" to="/mixer">Mix your own feed</Link>
        </p>
        <section id="tools" className="tools" aria-labelledby="tools-title">
          <h2 id="tools-title">Do the sums before you climb the stairs</h2>
          <div className="tools__grid">
            <MixerCard />
            <PlannerCard />
            <EggCard />
            <RingCard />
            <BreedsCard />
          </div>
        </section>
        <FirstPair />
      </div>
    </>
  )
}
