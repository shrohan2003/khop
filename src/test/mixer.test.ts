import { describe, expect, it } from 'vitest'
import { GRAINS, MIXES, NEEDS, type Need, type NeedId } from '../data/grains'
import { BOWL, HANDFUL, addHandful, advise, daysPerPack, packPrice, pricePerKilo, protein, readMix, readNeed, recipe, setShare, takeHandful, toGrams, toMix, total, writeMix } from '../lib/mixer'

const need = (id: NeedId): Need => NEEDS.find((n) => n.id === id)!
const sum = (mix: object) => Object.values(mix).reduce((a: number, b: number) => a + b, 0)

describe('handfuls', () => {
  it('adds 50 g at a time', () => {
    expect(addHandful(addHandful({}, 'maize'), 'maize')).toEqual({ maize: 2 * HANDFUL })
  })
  it('keeps one kilo when the bowl is full, and pushes the others down', () => {
    const full = toGrams({ maize: 50, wheat: 50 })
    const next = addHandful(full, 'peas')
    expect(total(next)).toBeCloseTo(BOWL)
    expect(next.maize).toBeLessThan(500)
    expect(next.maize).toBeCloseTo(next.wheat!)
    expect(toMix(next)).toEqual({ maize: 48, wheat: 47, peas: 5 })
  })
  it('takes a handful away, and the rest with the last one', () => {
    expect(takeHandful({ peas: 150 }, 'peas')).toEqual({ peas: 100 })
    expect(takeHandful({ peas: 50, maize: 50 }, 'peas')).toEqual({ maize: 50 })
    expect(takeHandful({}, 'peas')).toEqual({})
  })
})

describe('exact shares', () => {
  it('sets one grain and lets the others share the rest in their old proportion', () => {
    const next = toMix(setShare(toGrams({ maize: 40, wheat: 20, peas: 40 }), 'peas', 70))
    expect(next).toEqual({ maize: 20, wheat: 10, peas: 70 })
  })
  it('removes a grain at zero', () => {
    expect(toMix(setShare(toGrams({ maize: 60, peas: 40 }), 'peas', 0))).toEqual({ maize: 100 })
  })
  it('gives a single grain everything, whatever is asked', () => {
    expect(toMix(setShare({}, 'wheat', 30))).toEqual({ wheat: 100 })
  })
  it('handles 100 percent and wrong numbers', () => {
    expect(toMix(setShare(toGrams({ maize: 60, peas: 40 }), 'maize', 250))).toEqual({ maize: 100 })
    expect(toMix(setShare(toGrams({ maize: 60, peas: 40 }), 'maize', -5))).toEqual({ peas: 100 })
  })
  it('always adds up to 100', () => {
    expect(toMix({ maize: 1, wheat: 1, peas: 1 })).toEqual({ maize: 34, wheat: 33, peas: 33 })
    for (let i = 1; i < 60; i += 7) expect(sum(toMix({ maize: i, wheat: 13, sorghum: 7, peas: 29, millet: 3 }))).toBe(100)
  })
})

describe('protein and price', () => {
  it('knows an empty bowl', () => {
    expect(protein({})).toBe(0)
    expect(pricePerKilo({})).toBe(0)
    expect(packPrice({}, 20)).toBe(0)
    expect(toMix({})).toEqual({})
  })
  it('gives a single grain its own protein, and its price with mixing', () => {
    expect(protein({ peas: 100 })).toBe(23)
    expect(pricePerKilo({ peas: 100 })).toBe(82 + 8)
  })
  it('weighs a real mix', () => {
    // 30x9 + 25x11 + 15x10.5 + 15x23 + 5x12 + 5x14 + 5x10.5 = 1230
    expect(protein(MIXES.daily.mix)).toBe(12.3)
    // 12.6 + 13 + 12.75 + 12.3 + 4.75 + 8.25 + 3.75 = 67.4
    expect(pricePerKilo(MIXES.daily.mix)).toBe(67 + 8)
  })
  it('makes big packs cheaper for each kilo', () => {
    const mix = MIXES.daily.mix
    expect([packPrice(mix, 1), packPrice(mix, 5), packPrice(mix, 20)]).toEqual([81, 375, 1440])
  })
  it('keeps the mixes of the shop inside the window they are made for', () => {
    const inside = (mix: keyof typeof MIXES, id: NeedId) => advise(MIXES[mix].mix, need(id)).verdict
    expect(inside('daily', 'resting')).toBe('right')
    expect(inside('race', 'racing')).toBe('right')
    expect(inside('breeding', 'breeding')).toBe('right')
    expect(inside('moulting', 'moulting')).toBe('right')
    for (const { mix } of Object.values(MIXES)) expect(sum(mix)).toBe(100)
  })
})

describe('advice', () => {
  it('says what to do with an empty bowl', () => {
    expect(advise({}, need('resting'))).toMatchObject({ verdict: 'empty', text: 'Throw in some wheat, or start from a mix.' })
  })
  it('asks for peas when a mix is too light for young birds', () => {
    // Daily mix 12.3%: (16.2 - 12.3) / (23 - 12.3) = 36%
    expect(advise(MIXES.daily.mix, need('breeding'))).toMatchObject({ verdict: 'light', text: 'Too light for young birds: add about 40% peas.' })
    expect(advise({ peas: 38, maize: 22, wheat: 25, sorghum: 15 }, need('breeding')).text).toBe('Too light for young birds: add about 15% peas.')
  })
  it('gives advice that really works', () => {
    for (const { mix } of Object.values(MIXES)) {
      for (const n of NEEDS) {
        const { verdict, text } = advise(mix, n)
        const amount = Number(/about (\d+)%/.exec(text)?.[1])
        if (verdict === 'light') expect(protein(toMix(setShare(toGrams({ ...mix }), 'peas', amount + ((mix as { peas?: number }).peas ?? 0) * (1 - amount / 100))))).toBeGreaterThanOrEqual(n.protein[0])
        if (verdict === 'rich') expect(protein(toMix(setShare(toGrams({ ...mix }), 'maize', amount + ((mix as { maize?: number }).maize ?? 0) * (1 - amount / 100))))).toBeLessThanOrEqual(n.protein[1])
      }
    }
  })
  it('asks for maize when a mix is too rich', () => {
    expect(advise({ peas: 60, wheat: 40 }, need('resting'))).toMatchObject({ verdict: 'rich' })
    expect(advise({ peas: 60, wheat: 40 }, need('resting')).text).toMatch(/^Too rich for resting birds: add about \d+% maize\.$/)
  })
  it('warns about one grain alone, much mustard, much oil and much maize', () => {
    expect(advise({ wheat: 100 }, need('resting')).note).toMatch(/^One grain is not a diet/)
    expect(advise({ safflower: 25, wheat: 75 }, need('racing')).note).toMatch(/oil/)
    expect(advise({ maize: 60, peas: 40 }, need('resting')).note).toMatch(/half maize/)
    expect(advise({ maize: 40, wheat: 40, peas: 20 }, need('resting')).note).toBeUndefined()
  })
  it('makes one remark at a time, the most important first', () => {
    expect(advise({ mustard: 100 }, need('resting')).note).toMatch(/^One grain is not a diet/)
    expect(advise({ mustard: 12, maize: 88 }, need('resting')).note).toMatch(/^Mustard/)
  })
})

describe('days per pack', () => {
  it('divides the pack by what the flock eats', () => {
    expect(daysPerPack(20, 20, 35)).toBe(28)
    expect(daysPerPack(1, 40, 40)).toBe(0)
    expect(daysPerPack(5, 0, 35)).toBe(0)
  })
})

describe('the recipe in the address', () => {
  it('survives the way there and back', () => {
    for (const { mix } of Object.values(MIXES)) expect(readMix(writeMix(mix))).toEqual(mix)
  })
  it('gives every grain a letter of its own', () => {
    expect(new Set(GRAINS.map((g) => g.letter)).size).toBe(GRAINS.length)
  })
  it('repairs broken links', () => {
    expect(readMix(null)).toEqual({})
    expect(readMix('x50?!')).toEqual({})
    expect(readMix('m50w50p100')).toEqual({ maize: 25, wheat: 25, peas: 50 })
    expect(readMix('m999')).toEqual({ maize: 100 })
    expect(readNeed('flying')).toBe('resting')
    expect(readNeed('breeding')).toBe('breeding')
  })
  it('names the biggest share first', () => {
    expect(recipe({ maize: 20, peas: 70, wheat: 10 })).toBe('70% peas, 20% maize, 10% wheat')
  })
})
