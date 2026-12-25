import { describe, expect, it } from 'vitest'
import { cleanLetters, lastNumber, readRing, ringPrice, ringProblem, ringText, roomFor, runPrice, writeRing, type RingOrder } from '../lib/rings'

const order: RingOrder = { size: 8, colour: 'silver', year: '26', letters: 'KHOP', from: 1, count: 10 }

describe('ring text', () => {
  it('writes country, year, letters and a number with three digits', () => {
    expect(ringText(order)).toBe('BD 26 KHOP 001')
    expect(ringText(order, 9)).toBe('BD 26 KHOP 010')
    expect(lastNumber(order)).toBe(10)
  })
  it('keeps capitals and digits only', () => {
    expect(cleanLetters('kh-op 7')).toBe('KHOP7')
    expect(cleanLetters('খোপ')).toBe('')
    expect(cleanLetters('abcdefghij')).toBe('ABCDEF')
  })
})

describe('rules', () => {
  it('accepts a normal run', () => expect(ringProblem(order)).toBeUndefined())
  it('knows how many characters fit around a ring', () => {
    expect(roomFor(8)).toBe(16)
    expect(roomFor(7)).toBe(14)
    expect(ringProblem({ ...order, letters: 'ROOF77' })).toBeUndefined()
    expect(ringProblem({ ...order, size: 7, letters: 'ROOFS' })).toBe('A 7 mm ring has room for 14 characters, yours has 15.')
  })
  it('names each mistake', () => {
    expect(ringProblem({ ...order, letters: 'K' })).toMatch(/2 to 6 letters/)
    expect(ringProblem({ ...order, from: 0 })).toMatch(/1 or higher/)
    expect(ringProblem({ ...order, from: Number.NaN })).toMatch(/1 or higher/)
    expect(ringProblem({ ...order, count: 4 })).toMatch(/smallest run is 5/)
    expect(ringProblem({ ...order, count: 51 })).toMatch(/longest run is 50/)
    expect(ringProblem({ ...order, from: 995 })).toMatch(/end at 999/)
    expect(ringProblem({ ...order, from: 990 })).toBeUndefined()
  })
})

describe('price and code', () => {
  it('asks a little more for colour', () => {
    expect(ringPrice(order)).toBe(24)
    expect(runPrice({ ...order, colour: 'neck' })).toBe(320)
  })
  it('goes through the address and back', () => {
    expect(readRing(writeRing({ ...order, colour: 'neck', letters: 'DHK7' }))).toEqual({ ...order, colour: 'neck', letters: 'DHK7' })
  })
  it('refuses broken codes', () => {
    for (const code of [null, undefined, '', 'x', '8-neck-26--1-10', '20-silver-26-KHOP-1-10', '8-silver-26-KHOP-1-500']) expect(readRing(code)).toBeUndefined()
    expect(readRing('8-gold-2-khop-1-10')).toEqual(order)
  })
})
