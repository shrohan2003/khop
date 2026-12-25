/** Place of a door in the wall: column, row, how many columns wide. */
type Place = [column: number, row: number, span: number]

export interface Door {
  to: string
  name: string
  bangla: string
  /** Every word is set to the width of its door: 75 is the narrowest letter, 125 the widest. */
  stretch: number
  phone: Place
  wide: Place
}

/** The loft has two shapes: three holes wide on a phone, five on a laptop. */
export const DOORS: Door[] = [
  { to: '/shop?hole=feed', name: 'Feed', bangla: 'খাবার', stretch: 125, phone: [0, 0, 2], wide: [0, 0, 2] },
  { to: '/shop?hole=water', name: 'Water', bangla: 'পানি', stretch: 125, phone: [2, 0, 1], wide: [2, 0, 1] },
  { to: '/shop?hole=nest', name: 'Nest', bangla: 'বাসা', stretch: 125, phone: [0, 1, 1], wide: [3, 0, 1] },
  { to: '/shop?hole=rings', name: 'Rings', bangla: 'রিং', stretch: 125, phone: [1, 1, 1], wide: [4, 0, 1] },
  { to: '/shop?hole=race', name: 'Race day', bangla: 'রেস', stretch: 92, phone: [2, 1, 1], wide: [1, 1, 1] },
  { to: '/shop?hole=perch', name: 'Perches and doors', bangla: 'দাঁড়', stretch: 75, phone: [0, 2, 1], wide: [0, 1, 1] },
  { to: '/shop?hole=clean', name: 'Cleaning', bangla: 'সাফাই', stretch: 75, phone: [1, 2, 1], wide: [2, 1, 1] },
  { to: '/#tools', name: 'Tools', bangla: 'হিসাব', stretch: 118, phone: [2, 2, 1], wide: [3, 1, 2] },
]

/** Two birds sit on eggs. They stay when the others fly. */
export const STAY = ['Nest', 'Perches and doors']
