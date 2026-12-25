import { describe, expect, it } from 'vitest'
import { GRAINS } from '../data/grains'
import { MOST, POSES, RIM, fullness, heap, looseness, numberShares, surface } from '../bowl/heap'
import { FLIGHT, GROWING, flight, handful } from '../bowl/throw'

describe('the heap in the bowl', () => {
  it('is empty without grain', () => {
    expect(heap({})).toEqual([])
    expect(fullness(0)).toBe(0)
  })

  it('rises with every handful and stops at the rim', () => {
    expect(surface(50)).toBeLessThan(surface(100))
    expect(surface(100)).toBeLessThan(surface(1000))
    expect(surface(1000)).toBeCloseTo(RIM)
    expect(surface(5000)).toBeCloseTo(RIM)
  })

  it('keeps every kernel inside the bowl', () => {
    const kernels = heap({ maize: 300, millet: 300, peas: 400 })
    expect(kernels.length).toBeGreaterThan(400)
    expect(kernels.length).toBeLessThanOrEqual(MOST)
    for (const { x, y, pose } of kernels) {
      expect(Math.hypot(x, y)).toBeLessThan(RIM)
      expect(pose).toBeLessThan(POSES)
    }
  })

  it('lies loosely after a few handfuls and evenly in a full bowl', () => {
    expect(looseness(50)).toBe(1)
    expect(looseness(1000)).toBe(0)
    const full = heap({ wheat: 1000 })
    const quarter = full.filter(({ x, y }) => x > 0 && y > 0).length
    expect(quarter / full.length).toBeCloseTo(0.25, 1)
  })

  it('shows small seed more often than big grain of the same weight', () => {
    const shares = Object.fromEntries(numberShares({ maize: 500, millet: 500 }))
    expect(shares.millet! + shares.maize!).toBeCloseTo(1)
    expect(shares.millet).toBeGreaterThan(0.9)
  })

  it('paints the shares that it was given', () => {
    const grams = { wheat: 500, barley: 500 }
    const kernels = heap(grams)
    const wheat = kernels.filter((k) => k.id === 'wheat').length / kernels.length
    expect(wheat).toBeCloseTo(Object.fromEntries(numberShares(grams)).wheat!, 1)
  })

  it('draws a bowl of one grain with that grain only', () => {
    for (const { id } of GRAINS) expect(new Set(heap({ [id]: 200 }).map((k) => k.id))).toEqual(new Set([id]))
  })
})

describe('a handful in the air', () => {
  it('has more kernels when the seed is small', () => {
    expect(handful({ mustard: 50 }, 50).length).toBeGreaterThan(handful({ maize: 50 }, 50).length * 3)
    expect(handful({}, 0)).toEqual([])
  })

  it('holds only what was thrown', () => {
    expect(new Set(handful({ peas: 50 }, 400).map((k) => k.id))).toEqual(new Set(['peas']))
    expect(new Set(handful({ maize: 500, wheat: 500 }, 1000).map((k) => k.id))).toEqual(new Set(['maize', 'wheat']))
  })

  it('starts at the hand, falls, and lies in the bowl at the end', () => {
    for (const kernel of handful({ wheat: 50 }, 50)) {
      expect(flight(kernel, kernel.delay)).toBeNull()
      const early = flight(kernel, kernel.delay + 60)!
      const late = flight(kernel, kernel.delay + 200)!
      expect(early.height).toBeGreaterThan(late.height)
      expect(early.size).toBeGreaterThan(late.size)
      const end = flight(kernel, FLIGHT + GROWING + 100)!
      expect(end.height).toBeCloseTo(0)
      expect(end.size).toBeCloseTo(1)
      expect(Math.hypot(end.x, end.y)).toBeLessThan(surface(50) + 8)
    }
  })
})
