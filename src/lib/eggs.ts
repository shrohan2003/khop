/** Dates are plain "2026-12-25" strings, counted in UTC, so no time zone can move a day. */
const DAY = 86_400_000
export const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value)
export const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10)

export type StepId = 'laid' | 'hatch' | 'ring' | 'leave' | 'next'
export interface Step {
  id: StepId
  name: string
  from: string
  to: string
  text: string
}

/** Days are counted from the second egg. The birds start to sit properly when it is laid. */
export function eggSteps(second: string): Step[] {
  const step = (id: StepId, name: string, from: number, to: number, text: string): Step => ({ id, name, from: addDays(second, from), to: addDays(second, to), text })
  return [
    step('laid', 'Second egg', 0, 0, 'The first came about 44 hours earlier. From now on both parents sit, in shifts.'),
    step('hatch', 'Hatching', 17, 19, 'Do not help. A chick needs up to a day to get out of the shell.'),
    step('ring', 'Rings go on', 23, 26, 'Five to eight days old. Earlier the ring slips off, later it does not go on.'),
    step('next', 'Next eggs', 33, 38, 'Often before the young have left. Have the second bowl ready.'),
    step('leave', 'Young leave the nest', 45, 48, 'About four weeks old, and convinced that they can fly.'),
  ]
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const shortDate = (date: string) => `${Number(date.slice(8))} ${months[Number(date.slice(5, 7)) - 1]}`
export const weekday = (date: string) => days[new Date(`${date}T00:00:00Z`).getUTCDay()]!
/** "11 to 13 Jan", "30 Jan to 2 Feb", "25 Dec" */
export function range(from: string, to: string) {
  if (from === to) return shortDate(from)
  return from.slice(0, 7) === to.slice(0, 7) ? `${Number(from.slice(8))} to ${shortDate(to)}` : `${shortDate(from)} to ${shortDate(to)}`
}

/** A calendar file with one all-day entry for each step. The end date of such an entry is the day after. */
export function calendar(second: string, stamp: string) {
  const plain = (date: string) => date.replaceAll('-', '')
  const events = eggSteps(second)
    .filter((s) => s.id !== 'laid')
    .flatMap((s) => [
      'BEGIN:VEVENT',
      `UID:khop-${plain(second)}-${s.id}@khop`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${plain(s.from)}`,
      `DTEND;VALUE=DATE:${plain(addDays(s.to, 1))}`,
      `SUMMARY:Pigeons: ${s.name.toLowerCase()}`,
      `DESCRIPTION:${s.text.replaceAll(',', '\\,')}`,
      'END:VEVENT',
    ])
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Khop//Egg calendar//EN', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR', ''].join('\r\n')
}
