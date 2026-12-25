import { describe, expect, it } from 'vitest'
import { addDays, calendar, eggSteps, isDate, range, weekday } from '../lib/eggs'

const step = (date: string, id: string) => eggSteps(date).find((s) => s.id === id)!

describe('egg dates', () => {
  it('hatches after 17 to 19 days, over the end of a year', () => {
    expect(step('2026-12-25', 'hatch')).toMatchObject({ from: '2027-01-11', to: '2027-01-13' })
  })
  it('knows February, and leap years', () => {
    expect(step('2026-02-12', 'hatch')).toMatchObject({ from: '2026-03-01', to: '2026-03-03' })
    expect(step('2028-02-12', 'hatch')).toMatchObject({ from: '2028-02-29', to: '2028-03-02' })
  })
  it('puts all steps in the order of their dates', () => {
    const dates = eggSteps('2026-04-30').map((s) => s.from)
    expect(dates).toEqual([...dates].sort())
  })
  it('rings at five to eight days and leaves the nest at about four weeks', () => {
    const hatch = addDays('2026-06-01', 18)
    expect(step('2026-06-01', 'ring')).toMatchObject({ from: addDays(hatch, 5), to: addDays(hatch, 8) })
    expect(step('2026-06-01', 'leave').from).toBe(addDays(hatch, 27))
  })
  it('refuses dates that do not exist', () => {
    expect(isDate('2026-02-30')).toBe(false)
    expect(isDate('')).toBe(false)
    expect(isDate('tomorrow')).toBe(false)
    expect(isDate('2028-02-29')).toBe(true)
  })
})

describe('words', () => {
  it('writes ranges the short way', () => {
    expect(range('2027-01-11', '2027-01-13')).toBe('11 to 13 Jan')
    expect(range('2027-01-30', '2027-02-02')).toBe('30 Jan to 2 Feb')
    expect(range('2026-12-25', '2026-12-25')).toBe('25 Dec')
    expect(weekday('2026-12-25')).toBe('Friday')
  })
  it('makes a calendar file with whole-day entries', () => {
    const file = calendar('2026-12-25', '20261225T060000Z')
    expect(file.match(/BEGIN:VEVENT/g)).toHaveLength(4)
    expect(file).toContain('DTSTART;VALUE=DATE:20270111\r\nDTEND;VALUE=DATE:20270114')
    expect(file.split('\r\n').at(-2)).toBe('END:VCALENDAR')
  })
})
