/** The eight grains of the shop. Protein is a share of the weight as fed; prices are BDT for one kilo. */
export const GRAINS = [
  { id: 'maize', letter: 'm', name: 'Maize', bangla: 'ভুট্টা', protein: 9, price: 42, note: 'Starch for long flights and cold nights.' },
  { id: 'wheat', letter: 'w', name: 'Wheat', bangla: 'গম', protein: 11, price: 52, note: 'The quiet base of nearly every mix.' },
  { id: 'sorghum', letter: 's', name: 'Sorghum', bangla: 'জোয়ার', protein: 10.5, price: 85, note: 'Round, easy to swallow, liked by all sizes.' },
  { id: 'peas', letter: 'p', name: 'Peas', bangla: 'মটর', protein: 23, price: 82, note: 'The protein. Young birds are built from it.' },
  { id: 'safflower', letter: 'f', name: 'Safflower', bangla: 'কুসুম বীজ', protein: 14, price: 165, note: 'A third of it is oil. Birds pick it out first.' },
  { id: 'millet', letter: 'i', name: 'Millet', bangla: 'চিনা', protein: 12, price: 95, note: 'Small seed for small beaks, and for calling birds in.' },
  { id: 'mustard', letter: 'u', name: 'Mustard', bangla: 'সরিষা', protein: 26, price: 110, note: 'Oily and sharp. A pinch, not a meal.' },
  { id: 'barley', letter: 'b', name: 'Barley', bangla: 'যব', protein: 10.5, price: 75, note: 'Light food for birds that rest.' },
] as const

export type GrainId = (typeof GRAINS)[number]['id']
export type Grain = (typeof GRAINS)[number]
/** Whole percentages that add up to 100. A grain that is not in the mix is left out. */
export type Mix = Partial<Record<GrainId, number>>

export const grain = (id: GrainId): Grain => GRAINS.find((g) => g.id === id)!

export const MIXES = {
  daily: { name: 'Daily', mix: { maize: 30, wheat: 25, sorghum: 15, peas: 15, millet: 5, safflower: 5, barley: 5 } },
  race: { name: 'Race', mix: { maize: 34, wheat: 10, sorghum: 10, peas: 28, safflower: 14, millet: 4 } },
  breeding: { name: 'Breeding', mix: { peas: 46, maize: 18, wheat: 16, sorghum: 10, safflower: 6, millet: 4 } },
  moulting: { name: 'Moulting', mix: { peas: 28, wheat: 20, maize: 18, safflower: 12, barley: 10, mustard: 7, millet: 5 } },
  small: { name: 'Small seed', mix: { millet: 55, sorghum: 20, mustard: 15, wheat: 10 } },
} as const satisfies Record<string, { name: string; mix: Mix }>
export type MixId = keyof typeof MIXES

/** What the birds do now, the protein that suits it, and how much one bird eats in a day (grams). */
export const NEEDS = [
  { id: 'resting', name: 'Resting', bangla: 'বিশ্রাম', protein: [12, 14], grams: 30, about: 'Winter, no races, no eggs.' },
  { id: 'racing', name: 'Racing', bangla: 'রেস', protein: [14, 16], grams: 35, about: 'Training and race weeks.' },
  { id: 'breeding', name: 'Breeding', bangla: 'বাচ্চা', protein: [16, 18], grams: 40, about: 'Eggs, crop milk and hungry young.' },
  { id: 'moulting', name: 'Moulting', bangla: 'পালক বদল', protein: [15, 17], grams: 35, about: 'New feathers are made of protein.' },
] as const
export type Need = (typeof NEEDS)[number]
export type NeedId = Need['id']
