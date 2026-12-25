import { describe, expect, it } from 'vitest'
import { HOLES, PRODUCTS, findProduct } from '../data/products'
import { addLine, addToBag, bagStore, countItems, deliveryCost, lookUp, parseBag, setQty, toggleWish, totals, wishStore, type BagLine } from '../lib/bag'

const bowl: BagLine = { slug: 'clay-bowl', option: 'one', qty: 1 }
const mix: BagLine = { slug: 'my-mix', option: '5kg', qty: 1, made: 'm50w50' }

describe('bag', () => {
  it('adds the same thing to its line and different options to a new one', () => {
    const lines = [bowl, { ...bowl, qty: 2 }, { ...bowl, option: 'pair' }].reduce(addLine, [] as BagLine[])
    expect(lines).toEqual([{ ...bowl, qty: 3 }, { ...bowl, option: 'pair' }])
    expect(countItems(lines)).toBe(4)
  })
  it('never holds more than the shop has', () => {
    const stock = findProduct('loft-12')!.options[0]!.stock
    expect(addLine([], { slug: 'loft-12', option: 'one', qty: 9 })[0]!.qty).toBe(stock)
  })
  it('takes nothing that is sold out or unknown', () => {
    expect(addLine([], { slug: 'numbered-rings', option: '12', qty: 1 })).toEqual([])
    expect(addLine([], { slug: 'falcon', option: 'one', qty: 1 })).toEqual([])
  })
  it('keeps two recipes apart', () => {
    const lines = [mix, { ...mix, made: 'm40w60' }, mix].reduce(addLine, [] as BagLine[])
    expect(lines.map((l) => l.qty)).toEqual([2, 1])
  })
  it('changes and removes', () => {
    expect(setQty([bowl], bowl, 5)[0]!.qty).toBe(5)
    expect(setQty([bowl], bowl, 0)).toEqual([])
  })
  it('shows recipe and ring text as the option', () => {
    expect(lookUp(mix)).toMatchObject({ option: '5 kg: 50% maize, 50% wheat', price: 275, kg: 5 })
    expect(lookUp({ slug: 'my-rings', option: 'one', made: '8-coral-26-KHOP-1-10' })).toMatchObject({ option: '10 rings, 8 mm: BD 26 KHOP 001 to 010', price: 260 })
    expect(lookUp({ slug: 'my-rings', option: 'one', made: 'nonsense' })).toBeUndefined()
  })
})

describe('what was saved', () => {
  it('drops broken lines', () => {
    expect(parseBag('hello')).toEqual([])
    expect(parseBag([null, {}, { slug: 'clay-bowl', option: 'one', qty: 1.5 }, { slug: 'x', option: 'y', qty: 1 }, bowl])).toEqual([bowl])
  })
  it('stays in the browser', () => {
    addToBag(bowl)
    toggleWish('bath')
    expect(JSON.parse(localStorage.getItem('khop-bag')!)).toEqual([bowl])
    expect(JSON.parse(localStorage.getItem('khop-wishlist')!)).toEqual(['bath'])
    toggleWish('bath')
    expect(wishStore.get()).toEqual([])
    bagStore.set([])
  })
})

describe('delivery', () => {
  it('has two kilos in the base price and then counts each started kilo', () => {
    expect(deliveryCost(0, 'dhaka')).toBe(0)
    expect(deliveryCost(1.2, 'dhaka')).toBe(70)
    expect(deliveryCost(2.1, 'dhaka')).toBe(82)
    expect(deliveryCost(20, 'outside')).toBe(130 + 18 * 20)
  })
  it('never costs more than a small van', () => expect(deliveryCost(200, 'dhaka')).toBe(900))
  it('adds up', () => {
    expect(totals([{ ...bowl, qty: 2 }], 'dhaka')).toEqual({ goods: 180, kg: 2.4, delivery: 82, total: 262 })
  })
})

describe('the shelf', () => {
  it('has at least 26 products, all complete', () => {
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(26)
    expect(new Set(PRODUCTS.map((p) => p.slug)).size).toBe(PRODUCTS.length)
    for (const p of PRODUCTS) {
      expect(p.options.length, p.slug).toBeGreaterThan(0)
      expect(p.with.filter((slug) => !findProduct(slug) || slug === p.slug), p.slug).toEqual([])
      expect(HOLES.some((h) => h.id === p.hole)).toBe(true)
    }
  })
  it('has no dashes that nobody can type', () => {
    expect(JSON.stringify(PRODUCTS)).not.toMatch(/[—–]/)
  })
})
