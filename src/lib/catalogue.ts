import { HOLES, MADE, hole as place, inStock, priceFrom, type HoleId, type Made, type Product } from '../data/products'
import { grain, type GrainId } from '../data/grains'

export const SORTS = { shelf: 'As on the wall', low: 'Lowest price', high: 'Highest price', name: 'Name' } as const
export type Sort = keyof typeof SORTS

export interface Filters {
  q: string
  hole: HoleId | ''
  stock: boolean
  sort: Sort
}

export const readFilters = (params: URLSearchParams): Filters => ({
  q: params.get('q')?.slice(0, 60) ?? '',
  hole: HOLES.find((h) => h.id === params.get('hole'))?.id ?? '',
  stock: params.get('stock') === '1',
  sort: (Object.keys(SORTS) as Sort[]).find((s) => s === params.get('sort')) ?? 'shelf',
})

/** Only what differs from the normal view goes into the address. */
export function writeFilters({ q, hole, stock, sort }: Filters): URLSearchParams {
  const params = new URLSearchParams()
  if (q.trim()) params.set('q', q.trim())
  if (hole) params.set('hole', hole)
  if (stock) params.set('stock', '1')
  if (sort !== 'shelf') params.set('sort', sort)
  return params
}

/** Capitals do not matter, and a Bangla letter like য় is the same in both of its spellings. */
const plain = (text: string) => text.normalize('NFC').toLowerCase()

/** "Bowls" and "boxes" also find a bowl and a box. */
const single = (word: string) => (word.length > 3 ? word.replace(/(x|ch|sh|ss)es$/, '$1').replace(/([^s'’])['’]?s$/, '$1') : word)
const wordsOf = (q: string) => plain(q).split(/\s+/).filter(Boolean).map(single)

/** Everything here is for pigeons, so in "pigeon ring" or "কবুতরের খাবার" one word says nothing. */
const BIRDS = new Set(['pigeon', 'bird', 'giribaz', 'kobutor', 'kobutorer', 'কবুতর', 'কবুতরের', 'পায়রা', 'পায়রার', 'গিরিবাজ'].map(plain))
/** Somebody wants a pigeon. */
export const asksForBirds = (q: string) => wordsOf(q).length > 0 && wordsOf(q).every((word) => BIRDS.has(word))

/** Is every word that somebody wants in this text? */
const matcher = (q: string) => {
  const wanted = wordsOf(q).filter((word) => !BIRDS.has(word))
  return (text: string) => wanted.every((word) => text.includes(word))
}

/** What a thing is called, on its board and by people. */
const names = ({ name, bangla, hole }: Product | Made, words = '') => plain([name, bangla, words, place(hole).name, place(hole).bangla].join(' '))
/** What is said about it. */
const story = (product: Product) => {
  const grains = Object.keys(product.mix ?? {}).map((id) => grain(id as GrainId).name)
  return plain([product.line, product.text, ...grains, ...product.facts.flat()].join(' '))
}

/** Every word must be found somewhere, so "wooden bowl" finds only wooden bowls. What is called a bowl comes before what only mentions one. */
export function search(products: Product[], q: string): Product[] {
  if (asksForBirds(q)) return []
  const matches = matcher(q)
  const called = products.filter((p) => matches(names(p, p.words)))
  const mentioned = products.filter((p) => !called.includes(p) && matches(`${names(p, p.words)} ${story(p)}`))
  return [...called, ...mentioned]
}

export function filterProducts(products: Product[], { q, hole, stock, sort }: Filters): Product[] {
  const found = search(products, q).filter((p) => (!hole || p.hole === hole) && (!stock || inStock(p)))
  if (sort === 'low') return [...found].sort((a, b) => priceFrom(a) - priceFrom(b))
  if (sort === 'high') return [...found].sort((a, b) => priceFrom(b) - priceFrom(a))
  if (sort === 'name') return [...found].sort((a, b) => a.name.localeCompare(b.name))
  return found
}

/** The two things made to order have no fixed price and no stock, so they stand on the wall in its normal order only. */
export function filterMade({ q, hole, stock, sort }: Filters): readonly Made[] {
  if (stock || sort !== 'shelf' || asksForBirds(q)) return []
  return MADE.filter((m) => (!hole || m.hole === hole) && matcher(q)(names(m)))
}
