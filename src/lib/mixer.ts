import { GRAINS, NEEDS, grain, type GrainId, type Mix, type Need, type NeedId } from '../data/grains'

/** One handful is 50 g. The bowl holds one kilo: when it is full, a new handful pushes the others down. */
export const HANDFUL = 50
export const BOWL = 1000
/** What we ask for mixing and the sack, for each kilo. */
export const MIXING = 8

export type Grams = Partial<Record<GrainId, number>>

/** The grains of a mix, always in the order of the shelf. */
const entries = (record: Partial<Record<GrainId, number>>) =>
  GRAINS.flatMap(({ id }): [GrainId, number][] => (record[id] === undefined ? [] : [[id, record[id]]]))

export const total = (grams: Grams) => entries(grams).reduce((sum, [, g]) => sum + g, 0)

/** Adds a handful. A full bowl keeps its kilo, so all grains shrink a little. */
export function addHandful(grams: Grams, id: GrainId): Grams {
  const next: Grams = { ...grams, [id]: (grams[id] ?? 0) + HANDFUL }
  const all = total(next)
  if (all <= BOWL) return next
  return Object.fromEntries(entries(next).map(([key, g]) => [key, (g * BOWL) / all]))
}

export function takeHandful(grams: Grams, id: GrainId): Grams {
  const { [id]: now = 0, ...rest } = grams
  // Less than half a handful left: take it all.
  return now <= HANDFUL * 1.5 ? rest : { ...rest, [id]: now - HANDFUL }
}

/** Gives one grain an exact share. The others keep their proportions and share what is left. */
export function setShare(grams: Grams, id: GrainId, percent: number): Grams {
  const share = Math.min(100, Math.max(0, percent)) / 100
  const size = total(grams) || BOWL
  const { [id]: _, ...others } = grams
  const rest = total(others)
  if (rest === 0) return share > 0 ? { [id]: size } : {}
  const next: Grams = Object.fromEntries(entries(others).map(([key, g]) => [key, (g / rest) * size * (1 - share)]))
  if (share > 0) next[id] = size * share
  return Object.fromEntries(entries(next).filter(([, g]) => g > 0.01))
}

/** Whole percentages that always add up to 100 (largest remainder). An empty bowl gives an empty mix. */
export function toMix(grams: Grams): Mix {
  const all = total(grams)
  if (all === 0) return {}
  const exact = entries(grams).map(([id, g]) => ({ id, exact: (g / all) * 100 }))
  const mix = exact.map(({ id, exact: e }) => ({ id, percent: Math.floor(e), rest: e - Math.floor(e) }))
  let missing = 100 - mix.reduce((sum, m) => sum + m.percent, 0)
  for (const part of [...mix].sort((a, b) => b.rest - a.rest)) {
    if (missing <= 0) break
    part.percent += 1
    missing -= 1
  }
  return Object.fromEntries(mix.filter((m) => m.percent > 0).map((m) => [m.id, m.percent]))
}

/** A mix from the shelf or from a link opens as a full bowl. */
export const toGrams = (mix: Mix): Grams => Object.fromEntries(entries(mix).map(([id, percent]) => [id, (percent / 100) * BOWL]))

const weighted = (mix: Mix, key: 'protein' | 'price') => {
  const parts = entries(mix)
  const all = parts.reduce((sum, [, percent]) => sum + percent, 0)
  return all === 0 ? 0 : parts.reduce((sum, [id, percent]) => sum + percent * grain(id)[key], 0) / all
}

/** Percent protein, with one decimal. */
export const protein = (mix: Mix) => Math.round(weighted(mix, 'protein') * 10) / 10
/** BDT for one kilo, mixed and packed. An empty bowl costs nothing. */
export const pricePerKilo = (mix: Mix) => (entries(mix).length === 0 ? 0 : Math.round(weighted(mix, 'price')) + MIXING)

export const PACKS = [1, 5, 20] as const
export type Pack = (typeof PACKS)[number]
/** Big packs are a little cheaper for each kilo, small ones a little dearer. */
export function packPrice(mix: Mix, kg: Pack): number {
  const kilo = pricePerKilo(mix)
  if (kg === 1) return Math.round(kilo * 1.08)
  return kg === 5 ? kilo * 5 : Math.round((kilo * 20 * 0.96) / 10) * 10
}

/** How long a pack lasts. Zero birds means there is no answer. */
export const daysPerPack = (kg: number, birds: number, gramsPerBird: number) =>
  birds > 0 && gramsPerBird > 0 ? Math.floor((kg * 1000) / (birds * gramsPerBird)) : 0

export type Verdict = 'empty' | 'light' | 'right' | 'rich'
export interface Advice {
  verdict: Verdict
  text: string
  /** One more thing worth knowing about this mix. */
  note?: string
}

const WHO: Record<NeedId, string> = { resting: 'resting birds', racing: 'race weeks', breeding: 'young birds', moulting: 'new feathers' }
const step = (share: number) => Math.max(5, Math.ceil((share * 100) / 5) * 5)

/** The most important remark comes first, and only one is shown. */
function remark(mix: Mix) {
  if (entries(mix).length === 1) return 'One grain is not a diet. Mix three or four.'
  if ((mix.mustard ?? 0) > 10) return 'Mustard is sharp. Keep it under 10%.'
  if ((mix.safflower ?? 0) > 20) return 'So much safflower is oily. Stay under 20%.'
  if ((mix.maize ?? 0) > 50) return 'More than half maize fills, but does not feed.'
}

/** Says in words what to change, so that the mix suits what the birds do now. */
export function advise(mix: Mix, need: Need): Advice {
  if (entries(mix).length === 0) return { verdict: 'empty', text: 'Throw in some wheat, or start from a mix.' }
  const [low, high] = need.protein
  const now = protein(mix)
  const note = remark(mix)
  if (now < low) {
    // Share of peas in the new mix that lifts it into the window.
    const peas = grain('peas').protein
    return { verdict: 'light', text: `Too light for ${WHO[need.id]}: add about ${step((low + 0.2 - now) / (peas - now))}% peas.`, note }
  }
  if (now > high) {
    const maize = grain('maize').protein
    return { verdict: 'rich', text: `Too rich for ${WHO[need.id]}: add about ${step((now - high + 0.2) / (now - maize))}% maize.`, note }
  }
  return { verdict: 'right', text: `Good for ${WHO[need.id]}. Leave it as it is.`, note }
}

/** The recipe in the address bar: "m30w25s15". */
export const writeMix = (mix: Mix) => entries(mix).map(([id, percent]) => grain(id).letter + percent).join('')

/** Reads a recipe. Unknown letters are skipped and wrong totals are brought back to 100. */
export function readMix(code: string | null): Mix {
  const grams: Grams = {}
  for (const [, letter, amount] of (code ?? '').matchAll(/([a-z])(\d{1,3})/g)) {
    const found = GRAINS.find((g) => g.letter === letter)
    const percent = Math.min(100, Number(amount))
    if (found && percent > 0) grams[found.id] = percent
  }
  return toMix(grams)
}

/** "30% maize, 25% wheat", the biggest share first. */
export const recipe = (mix: Mix) =>
  entries(mix)
    .sort((a, b) => b[1] - a[1])
    .map(([id, percent]) => `${percent}% ${grain(id).name.toLowerCase()}`)
    .join(', ')

export const readNeed = (value: string | null): NeedId => NEEDS.find((n) => n.id === value)?.id ?? 'resting'
export const mixParts = entries
