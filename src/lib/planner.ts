import type { BagLine } from './bag'

/** Numbers behind the planner. Sources are named on the page and on /about. */
export const RULES = {
  floorPerPair: 4, // square feet, Virginia Tech extension APSC-186
  heavyFloor: 1.5, // our own rule of thumb for King, Strasser and the like
  nestsPerPair: 2,
  perchesPerBird: 1.1,
  waterPerBird: 50, // ml, upper end of 20 to 50
  grams: { light: { rest: 30, breeding: 40 }, heavy: { rest: 45, breeding: 50 } },
  birdsPerTrough: 16,
  birdsPerKiloGrit: 20, // for a month, our own rule of thumb
  nestsPerStraw: 6,
} as const

export interface Loft {
  pairs: number
  heavy: boolean
  breeding: boolean
}
export const MAX_PAIRS = 24

export interface Plan {
  birds: number
  floorFeet: number
  floorMetres: number
  nests: number
  perches: number
  feedPerBird: number
  /** Kilos for 30 days. */
  feed: number
  /** Litres for one day. */
  water: number
}

export function plan({ pairs, heavy, breeding }: Loft): Plan {
  const birds = pairs * 2
  const floorFeet = pairs * RULES.floorPerPair * (heavy ? RULES.heavyFloor : 1)
  const feedPerBird = RULES.grams[heavy ? 'heavy' : 'light'][breeding ? 'breeding' : 'rest']
  return {
    birds,
    floorFeet,
    floorMetres: Math.round(floorFeet * 0.0929 * 10) / 10,
    nests: breeding ? pairs * RULES.nestsPerPair : 0,
    // The small number keeps 20 * 1.1 = 22.000000000000004 from becoming 23.
    perches: Math.ceil(birds * RULES.perchesPerBird - 1e-9),
    feedPerBird,
    feed: Math.round((birds * feedPerBird * 30) / 100) / 10,
    water: Math.round((birds * RULES.waterPerBird) / 100) / 10,
  }
}

/** Splits an amount into packs: big ones first, never less than needed. */
export function packs(amount: number, sizes: readonly number[]): Map<number, number> {
  const result = new Map<number, number>()
  const down = [...sizes].sort((a, b) => b - a)
  const smallest = down.at(-1)!
  let left = Math.ceil(amount / smallest - 1e-9) * smallest
  for (const size of down) {
    const count = Math.floor(left / size + 1e-9)
    if (count > 0) result.set(size, count)
    left -= count * size
  }
  return result
}

export interface ListItem extends BagLine {
  /** Why it is on the list. */
  why: string
}

/** What to buy for this loft, with amounts. */
export function shoppingList(loft: Loft): ListItem[] {
  const p = plan(loft)
  const list: ListItem[] = []
  const add = (slug: string, option: string, qty: number, why: string) => qty > 0 && list.push({ slug, option, qty, why })
  if (p.nests > 0) {
    const kits = packs(p.nests, [12, 4])
    add('loft-12', 'one', kits.get(12) ?? 0, `${p.nests} nest holes`)
    add('loft-4', 'one', kits.get(4) ?? 0, `${p.nests} nest holes`)
    const pairs = Math.floor(p.nests / 2)
    add('clay-bowl', 'pair', pairs, 'one bowl in every nest hole')
    const straw = packs(p.nests / RULES.nestsPerStraw, [5, 1])
    add('straw', 'five', straw.get(5) ?? 0, `a bundle for ${RULES.nestsPerStraw} nests`)
    add('straw', 'one', straw.get(1) ?? 0, `a bundle for ${RULES.nestsPerStraw} nests`)
  }
  const boxes = Math.floor(p.perches / 8)
  const rest = p.perches - boxes * 8
  add('box-perches', 'one', boxes + (rest > 6 ? 1 : 0), `${p.perches} places to sit`)
  add('v-perch', 'one', rest > 6 ? 0 : Math.ceil(rest / 3), `${p.perches} places to sit`)
  const mix = loft.breeding ? 'breeding-mix' : 'daily-mix'
  for (const [size, count] of packs(p.feed, [20, 5, 1])) add(mix, `${size}kg`, count, `${p.feed} kg for 30 days`)
  add('red-grit', '1kg', Math.ceil(p.birds / RULES.birdsPerKiloGrit), 'always beside the feed')
  add('trough', 'one', Math.ceil(p.birds / RULES.birdsPerTrough), `${RULES.birdsPerTrough} birds at each trough`)
  const drinkers = packs(p.water, [5, 2])
  add('drinker-5', 'one', drinkers.get(5) ?? 0, `${p.water} litres a day`)
  add('drinker-2', 'one', drinkers.get(2) ?? 0, `${p.water} litres a day`)
  add('scraper', 'one', 1, 'ten minutes a day')
  return list
}
