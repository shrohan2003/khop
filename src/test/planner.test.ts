import { describe, expect, it } from 'vitest'
import { lookUp } from '../lib/bag'
import { MAX_PAIRS, packs, plan, shoppingList } from '../lib/planner'

describe('plan', () => {
  it('counts a light breeding loft of six pairs', () => {
    expect(plan({ pairs: 6, heavy: false, breeding: true })).toEqual({
      birds: 12, floorFeet: 24, floorMetres: 2.2, nests: 12, perches: 14, feedPerBird: 40, feed: 14.4, water: 0.6,
    })
  })
  it('gives heavy birds more floor and more feed', () => {
    const p = plan({ pairs: 4, heavy: true, breeding: true })
    expect(p.floorFeet).toBe(24)
    expect(p.feedPerBird).toBe(50)
  })
  it('needs no nests when nobody breeds', () => {
    expect(plan({ pairs: 5, heavy: false, breeding: false })).toMatchObject({ nests: 0, perches: 11, feed: 9 })
  })
  it('adds a tenth to the perches without counting errors', () => {
    expect(plan({ pairs: 10, heavy: false, breeding: false }).perches).toBe(22)
    expect(plan({ pairs: 1, heavy: false, breeding: false }).perches).toBe(3)
  })
})

describe('packs', () => {
  it('takes big packs first and never too little', () => {
    expect([...packs(26.4, [1, 5, 20])]).toEqual([[20, 1], [5, 1], [1, 2]])
    expect([...packs(0.2, [1, 5, 20])]).toEqual([[1, 1]])
    expect([...packs(16, [12, 4])]).toEqual([[12, 1], [4, 1]])
    expect([...packs(2.4, [5, 2])]).toEqual([[2, 2]])
  })
})

describe('shopping list', () => {
  const amount = (list: ReturnType<typeof shoppingList>, slug: string) => list.filter((l) => l.slug === slug).reduce((sum, l) => sum + l.qty, 0)
  it('fits six breeding pairs', () => {
    const list = shoppingList({ pairs: 6, heavy: false, breeding: true })
    expect(amount(list, 'loft-12')).toBe(1)
    expect(amount(list, 'clay-bowl')).toBe(6)
    expect(amount(list, 'straw')).toBe(2)
    expect(list.filter((l) => l.slug === 'breeding-mix').map((l) => [l.option, l.qty])).toEqual([['5kg', 3]])
    expect(amount(list, 'drinker-2')).toBe(1)
  })
  it('leaves nests out when nobody breeds', () => {
    const slugs = shoppingList({ pairs: 3, heavy: false, breeding: false }).map((l) => l.slug)
    expect(slugs).not.toContain('clay-bowl')
    expect(slugs).toContain('daily-mix')
  })
  it('only names things that exist, with room for everybody, for every size of loft', () => {
    for (let pairs = 1; pairs <= MAX_PAIRS; pairs++) {
      for (const heavy of [true, false]) for (const breeding of [true, false]) {
        const loft = { pairs, heavy, breeding }
        const list = shoppingList(loft)
        const p = plan(loft)
        for (const line of list) expect(lookUp(line), line.slug).toBeDefined()
        expect(amount(list, 'box-perches') * 8 + amount(list, 'v-perch') * 3).toBeGreaterThanOrEqual(p.perches)
        expect(amount(list, 'loft-12') * 12 + amount(list, 'loft-4') * 4).toBeGreaterThanOrEqual(p.nests)
      }
    }
  })
})
