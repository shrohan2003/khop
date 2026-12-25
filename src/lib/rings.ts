/** Rules for the text on a closed leg ring. */
export const RING_COLOURS = [
  { id: 'silver', name: 'Plain' },
  { id: 'coral', name: 'Coral' },
  { id: 'yellow', name: 'Yellow' },
  { id: 'green', name: 'Green' },
  { id: 'blue', name: 'Blue' },
  { id: 'violet', name: 'Violet' },
  { id: 'neck', name: 'Pigeon neck' },
] as const
export type RingColour = (typeof RING_COLOURS)[number]['id']

/** Sizes on sale, inside, in millimetres. */
export const RING_SIZES = [7, 8, 9, 10, 11, 12] as const
export const LETTERS = { min: 2, max: 6 } as const
export const RUN = { min: 5, max: 50 } as const
const WALL = 0.5 // mm
const LETTER = 1.7 // mm, the narrowest letter that can still be read

export interface RingOrder {
  size: number
  colour: RingColour
  /** Two digits. */
  year: string
  letters: string
  from: number
  count: number
}

/** How many characters fit once around a ring. */
export const roomFor = (size: number) => Math.floor((Math.PI * (size + 2 * WALL)) / LETTER)

/** Capitals and digits only. */
export const cleanLetters = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, LETTERS.max)

export const three = (n: number) => String(n).padStart(3, '0')
export const ringText = (order: RingOrder, index = 0) => `BD ${order.year} ${order.letters} ${three(order.from + index)}`
export const lastNumber = (order: RingOrder) => order.from + order.count - 1

/** The first thing that is wrong with an order, or nothing. */
export function ringProblem(order: RingOrder): string | undefined {
  if (order.letters.length < LETTERS.min) return `Use ${LETTERS.min} to ${LETTERS.max} letters or digits for your loft.`
  if (!Number.isInteger(order.from) || order.from < 1) return 'The first number must be 1 or higher.'
  if (!Number.isInteger(order.count) || order.count < RUN.min) return `The smallest run is ${RUN.min} rings.`
  if (order.count > RUN.max) return `The longest run is ${RUN.max} rings. Order the rest as a second run.`
  if (lastNumber(order) > 999) return 'A ring has room for three digits. The run must end at 999.'
  const length = ringText(order).length
  if (length > roomFor(order.size)) return `A ${order.size} mm ring has room for ${roomFor(order.size)} characters, yours has ${length}.`
  return undefined
}

/** BDT for one ring. The colour of a pigeon's neck needs two baths. */
export const ringPrice = (order: RingOrder) => (order.colour === 'neck' ? 32 : order.colour === 'silver' ? 24 : 26)
export const runPrice = (order: RingOrder) => ringPrice(order) * order.count

/** A ring order as a short code for the bag and the address bar: "8-neck-26-KHOP-1-10". */
export const writeRing = (o: RingOrder) => [o.size, o.colour, o.year, o.letters, o.from, o.count].join('-')

export function readRing(code: string | null | undefined): RingOrder | undefined {
  const [size, colour, year, letters, from, count] = (code ?? '').split('-')
  const order: RingOrder = {
    size: Number(size),
    colour: RING_COLOURS.find((c) => c.id === colour)?.id ?? 'silver',
    year: /^\d\d$/.test(year ?? '') ? year! : '26',
    letters: cleanLetters(letters ?? ''),
    from: Number(from),
    count: Number(count),
  }
  return (RING_SIZES as readonly number[]).includes(order.size) && !ringProblem(order) ? order : undefined
}
