import { describe, expect, it } from 'vitest'
import { PRODUCTS, inStock, priceFrom } from '../data/products'
import { breedCalled } from '../data/breeds'
import { asksForBirds, filterMade, filterProducts, readFilters, search, writeFilters, type Filters } from '../lib/catalogue'

const all: Filters = { q: '', hole: '', stock: false, sort: 'shelf' }
const slugs = (f: Partial<Filters>) => filterProducts(PRODUCTS, { ...all, ...f }).map((p) => p.slug)

describe('filters', () => {
  it('shows one hole of the wall', () => {
    expect(slugs({ hole: 'water' })).toEqual(['drinker-2', 'drinker-5', 'water-dish', 'bath'])
  })
  it('hides what is sold out completely', () => {
    expect(filterProducts(PRODUCTS, { ...all, stock: true }).every(inStock)).toBe(true)
  })
  it('sorts by price both ways', () => {
    const prices = filterProducts(PRODUCTS, { ...all, sort: 'low' }).map(priceFrom)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
    expect(slugs({ sort: 'high' })[0]).toBe('loft-12')
  })
})

describe('search', () => {
  const find = (q: string) => search(PRODUCTS, q).map((p) => p.slug)
  it('needs every word', () => expect(find('wooden bowl')).toContain('wood-bowl'))
  it('puts what is called a bowl before what only mentions one', () => {
    expect(find('bowl').slice(0, 3)).toEqual(['water-dish', 'clay-bowl', 'wood-bowl'])
    expect(find('bowl')).toContain('nest-tray')
  })
  it('finds Bangla names, spoken names and grains', () => {
    expect(find('পানি')).toContain('drinker-2')
    expect(find('jharu')).toEqual(['broom'])
    expect(find('mustard')).toContain('moulting-mix')
  })
  it('knows that everything is for pigeons', () => {
    expect(find('pigeon ring')).toEqual(find('ring'))
    expect(find('কবুতরের খাবার')).toEqual(find('খাবার'))
    expect(find('pigeon')).toEqual([])
    expect(['Pigeons', 'কবুতর', 'giribaz'].every(asksForBirds)).toBe(true)
    expect(['', 'pigeon feed', 'bowl'].some(asksForBirds)).toBe(false)
  })
  it('finds the two things made to order by their names', () => {
    const made = (f: Partial<Filters>) => filterMade({ ...all, ...f }).map((m) => m.slug)
    expect(made({})).toEqual(['my-mix', 'my-rings'])
    expect(made({ q: 'pigeon rings' })).toEqual(['my-rings'])
    expect(made({ q: 'মিশ্রণ' })).toEqual(['my-mix'])
    expect(made({ hole: 'rings' })).toEqual(['my-rings'])
    expect([...made({ q: 'bowl' }), ...made({ q: 'pigeon' }), ...made({ sort: 'low' }), ...made({ stock: true })]).toEqual([])
  })
  it('reads a plural as one', () => {
    expect(find('drinkers')).toEqual(find('drinker'))
    expect(find('boxes')).toEqual(find('box'))
    expect(find('bowls').slice(0, 3)).toEqual(['water-dish', 'clay-bowl', 'wood-bowl'])
    expect(find('pigeon’s nests')).toEqual(find('nest'))
    expect(find('glass')).toEqual([])
  })
  it('finds a Bangla letter in both spellings', () => {
    expect(find('ধো\u09df\u09be')).toEqual(['loft-wash'])
    expect(find('ধো\u09af\u09bc\u09be')).toEqual(['loft-wash'])
  })
  it('knows the breeds by name', () => {
    expect(breedCalled('siraji')?.slug).toBe('siraji')
    expect(breedCalled('হোমার')?.slug).toBe('homer')
    expect(breedCalled('zebra') ?? breedCalled('')).toBeUndefined()
  })
  it('ignores capitals and spaces, and finds nothing for nonsense', () => {
    expect(find('  LOFT  kit ')).toEqual(['loft-4', 'loft-12'])
    expect(find('falcon')).toEqual([])
  })
})

describe('the address bar', () => {
  it('carries only what differs', () => {
    expect(writeFilters(all).toString()).toBe('')
    const filters: Filters = { q: 'clay', hole: 'nest', stock: true, sort: 'low' }
    expect(readFilters(writeFilters(filters))).toEqual(filters)
  })
  it('ignores nonsense', () => expect(readFilters(new URLSearchParams('hole=garage&sort=fun&stock=yes'))).toEqual(all))
})
