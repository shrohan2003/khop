import { findMade, findProduct, inStock } from '../data/products'
import { PACKS, packPrice, readMix, recipe, type Pack } from './mixer'
import { createPersisted } from './persisted'
import { lastNumber, readRing, ringText, runPrice, three } from './rings'

export interface BagLine {
  slug: string
  option: string
  qty: number
  /** The recipe of a mix or the text of a ring, for things that are made to order. */
  made?: string
}
export type BagItem = Omit<BagLine, 'qty'>

export interface ItemInfo {
  name: string
  bangla: string
  option: string
  price: number
  kg: number
  stock: number
  /** Where to look at it, or change it. */
  link: string
}
const MADE_LIMIT = 9

/** Everything the bag shows about an item. Nothing for items that do not exist (any more). */
export function lookUp(item: BagItem): ItemInfo | undefined {
  const { name = '', bangla = '' } = findMade(item.slug) ?? {}
  if (item.slug === 'my-mix') {
    const mix = readMix(item.made ?? null)
    const kg = PACKS.find((size) => `${size}kg` === item.option)
    if (!kg || Object.keys(mix).length === 0) return undefined
    return { name, bangla, option: `${kg} kg: ${recipe(mix)}`, price: packPrice(mix, kg), kg, stock: MADE_LIMIT, link: `/mixer?mix=${item.made}` }
  }
  if (item.slug === 'my-rings') {
    const ring = readRing(item.made)
    if (!ring) return undefined
    const option = `${ring.count} rings, ${ring.size} mm: ${ringText(ring)} to ${three(lastNumber(ring))}`
    return { name, bangla, option, price: runPrice(ring), kg: 0.05, stock: MADE_LIMIT, link: `/rings?ring=${item.made}` }
  }
  const product = findProduct(item.slug)
  const option = product?.options.find((o) => o.id === item.option)
  if (!product || !option) return undefined
  return { name: product.name, bangla: product.bangla, option: option.name, price: option.price, kg: option.kg, stock: option.stock, link: `/products/${product.slug}` }
}

const PER_LINE = 20
export const maxQty = (item: BagItem) => Math.min(PER_LINE, lookUp(item)?.stock ?? 0)
export const sameItem = (a: BagItem, b: BagItem) => a.slug === b.slug && a.option === b.option && a.made === b.made
export const keyOf = (item: BagItem) => [item.slug, item.option, item.made ?? ''].join('|')

export function addLine(lines: BagLine[], line: BagLine): BagLine[] {
  const limit = maxQty(line)
  if (limit === 0 || line.qty < 1) return lines
  const existing = lines.find((l) => sameItem(l, line))
  if (!existing) return [...lines, { ...line, qty: Math.min(line.qty, limit) }]
  return lines.map((l) => (l === existing ? { ...l, qty: Math.min(l.qty + line.qty, limit) } : l))
}

export function setQty(lines: BagLine[], item: BagItem, qty: number): BagLine[] {
  if (qty < 1) return lines.filter((l) => !sameItem(l, item))
  return lines.map((l) => (sameItem(l, item) ? { ...l, qty: Math.min(qty, maxQty(l)) } : l))
}

export const countItems = (lines: BagLine[]) => lines.reduce((sum, l) => sum + l.qty, 0)

/** Couriers charge by weight: a base price with two kilos in it, then for each kilo, up to the price of a small van. */
export const DELIVERY = { dhaka: { name: 'Inside Dhaka', base: 70, kilo: 12, van: 900 }, outside: { name: 'Outside Dhaka', base: 130, kilo: 20, van: 2400 } } as const
export type Zone = keyof typeof DELIVERY
const INCLUDED = 2

export function deliveryCost(kg: number, zone: Zone): number {
  if (kg <= 0) return 0
  const { base, kilo, van } = DELIVERY[zone]
  return Math.min(van, base + Math.ceil(Math.max(0, kg - INCLUDED) - 1e-9) * kilo)
}

export function totals(lines: BagLine[], zone: Zone) {
  let goods = 0
  let kg = 0
  for (const line of lines) {
    const info = lookUp(line)
    goods += (info?.price ?? 0) * line.qty
    kg += (info?.kg ?? 0) * line.qty
  }
  kg = Math.round(kg * 10) / 10
  const delivery = deliveryCost(kg, zone)
  return { goods, kg, delivery, total: goods + delivery }
}

/** Drops anything that no longer exists or is sold out, and trims quantities. */
export function parseBag(saved: unknown): BagLine[] {
  if (!Array.isArray(saved)) return []
  return saved.reduce<BagLine[]>((lines, l) => {
    if (typeof l?.slug !== 'string' || typeof l.option !== 'string' || !Number.isInteger(l.qty)) return lines
    const line: BagLine = { slug: l.slug, option: l.option, qty: l.qty }
    if (typeof l.made === 'string') line.made = l.made
    return addLine(lines, line)
  }, [])
}

export const bagStore = createPersisted<BagLine[]>('khop-bag', [], parseBag)
export const addToBag = (...lines: BagLine[]) => bagStore.set(lines.reduce(addLine, bagStore.get()))

export const zoneStore = createPersisted<Zone>('khop-zone', 'dhaka', (saved) => (saved === 'outside' ? 'outside' : 'dhaka'))

export const wishStore = createPersisted<string[]>('khop-wishlist', [], (saved) =>
  Array.isArray(saved) ? [...new Set(saved.filter((slug): slug is string => typeof slug === 'string' && !!findProduct(slug)))] : [],
)
export const toggleWish = (slug: string) => {
  const now = wishStore.get()
  wishStore.set(now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug])
}
/** The first option that can be bought, for "add" buttons in lists. */
export function firstOption(slug: string): BagLine | undefined {
  const product = findProduct(slug)
  const option = product && inStock(product) ? product.options.find((o) => o.stock > 0) : undefined
  return option && { slug, option: option.id, qty: 1 }
}
export type { Pack }
