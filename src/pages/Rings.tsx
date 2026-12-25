import { useState } from 'react'
import { Link } from 'react-router'
import { Quantity } from '../components/Quantity'
import { RingStamp } from '../components/RingStamp'
import { RingView } from '../components/RingView'
import { Share } from '../components/Share'
import { BREEDS, findBreed } from '../data/breeds'
import { addToBag } from '../lib/bag'
import { taka } from '../lib/money'
import { LETTERS, RING_COLOURS, RING_SIZES, RUN, cleanLetters, lastNumber, ringPrice, ringProblem, ringText, runPrice, three, writeRing, type RingColour, type RingOrder } from '../lib/rings'
import { useUrlState } from '../lib/useUrlState'

interface State extends RingOrder {
  breed: string
}
const START: State = { breed: '', size: 8, colour: 'neck', year: '26', letters: 'KHOP', from: 1, count: 10 }

/** Reads what can be read. A half-typed order must survive a refresh, so nothing is thrown away here. */
const read = (params: URLSearchParams): State => {
  const breed = findBreed(params.get('breed'))
  const [size, colour, year, letters, from, count] = (params.get('ring') ?? '').split('-')
  return {
    breed: breed?.slug ?? '',
    size: RING_SIZES.find((s) => s === Number(size)) ?? breed?.ring ?? START.size,
    colour: RING_COLOURS.find((c) => c.id === colour)?.id ?? START.colour,
    year: /^\d\d$/.test(year ?? '') ? year! : START.year,
    letters: letters === undefined ? START.letters : cleanLetters(letters),
    from: Math.min(999, Math.max(1, Math.round(Number(from)) || START.from)),
    count: Math.min(RUN.max, Math.max(RUN.min, Math.round(Number(count)) || START.count)),
  }
}
const write = ({ breed, ...ring }: State) => {
  const params = new URLSearchParams({ ring: writeRing(ring) })
  if (breed) params.set('breed', breed)
  return params
}

export function Rings() {
  const [state, update] = useUrlState(read, write)
  const [added, setAdded] = useState('')
  const breed = findBreed(state.breed)
  const problem = ringProblem(state)
  const last = `BD ${state.year} ${state.letters} ${three(lastNumber(state))}`
  const change = (next: Partial<State>) => { update(next); setAdded('') }

  return (
    <div className="rings">
      <div className="rings__view">
        <h1>Ring workshop <span lang="bn">রিং বানান</span></h1>
        <RingView text={ringText(state)} size={state.size} colour={state.colour} />
        <p className="rings__run" aria-live="polite">{problem ? <span className="problem">{problem}</span> : <><b>{ringText(state)}</b> to <b>{last}</b></>}</p>
      </div>

      <form className="rings__form" onSubmit={(event) => event.preventDefault()}>
        <div className="field">
          <label htmlFor="breed">Breed <small>gives the size</small></label>
          <select id="breed" value={state.breed} onChange={(event) => change({ breed: event.target.value, ...(findBreed(event.target.value) && { size: findBreed(event.target.value)!.ring }) })}>
            <option value="">I know the size</option>
            {BREEDS.map((b) => <option key={b.slug} value={b.slug}>{b.name}, {b.ring} mm</option>)}
          </select>
        </div>
        <fieldset className="options options--sizes">
          <legend>Inside <small>{breed && breed.ring !== state.size ? `${breed.name} usually wears ${breed.ring} mm` : 'the size of the grown bird'}</small></legend>
          {RING_SIZES.map((size) => (
            <label key={size}><input type="radio" name="size" checked={state.size === size} onChange={() => change({ size })} /><span>{size} mm</span></label>
          ))}
        </fieldset>
        <fieldset className="swatches">
          <legend>Colour <small>{RING_COLOURS.find((c) => c.id === state.colour)!.name}, {taka(ringPrice(state))} each</small></legend>
          <div className="swatches__row">
            {RING_COLOURS.map(({ id, name }) => (
              <label key={id} title={name}><input type="radio" name="colour" checked={state.colour === id} onChange={() => change({ colour: id as RingColour })} aria-label={name} /><RingStamp text="" colour={id} /></label>
            ))}
          </div>
        </fieldset>
        <div className="rings__text">
          <div className="field">
            <label htmlFor="year">Year</label>
            <select id="year" value={state.year} onChange={(event) => change({ year: event.target.value })}>
              {['25', '26', '27'].map((year) => <option key={year} value={year}>20{year}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="letters">Your letters <small>{LETTERS.min} to {LETTERS.max}</small></label>
            <input id="letters" value={state.letters} onChange={(event) => change({ letters: cleanLetters(event.target.value) })} autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-invalid={state.letters.length < LETTERS.min} />
          </div>
          <div className="field">
            <label htmlFor="from">First number</label>
            <input id="from" type="number" inputMode="numeric" min={1} max={999} value={state.from} onChange={(event) => change({ from: Math.min(999, Math.max(1, Math.round(Number(event.target.value)) || 1)) })} />
          </div>
        </div>
        <div className="rings__count"><Quantity value={state.count} min={RUN.min} max={RUN.max} onChange={(count) => change({ count })} label="rings" /> <span>rings, numbered in a row</span></div>
        <button type="button" className="button" disabled={!!problem} onClick={() => { addToBag({ slug: 'my-rings', option: 'run', qty: 1, made: writeRing(state) }); setAdded(`${state.count} rings`) }}>Put {state.count} rings in the bag, {taka(runPrice(state))}</button>
        <div className="after">
          <Share title="My pigeon rings">Share this ring</Share>
          <p role="status">{added && <>{added} in your bag. <Link to="/bag">Open the bag</Link></>}</p>
        </div>
      </form>
      <p className="rings__note">A closed ring goes over the foot between day five and day eight. After that the foot is too big, and it stays on for life. The sizes are inside sizes from the list of the European breeders’ association. When are your chicks ready? Ask the <Link to="/eggs">egg calendar</Link>.</p>
    </div>
  )
}
