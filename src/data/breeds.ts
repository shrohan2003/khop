export const KINDS = { roof: 'Everyday', fly: 'Flyers', show: 'For the eye', heavy: 'Heavy' } as const
export type Kind = keyof typeof KINDS

export interface Breed {
  slug: string
  name: string
  /** The name keepers in Bangladesh use, where there is one. */
  bangla?: string
  kind: Kind
  from: string
  weight: string
  /** Inside size of a closed ring in millimetres. */
  ring: number
  keptFor: string
  text: string
  care: string
  products: string[]
}

export const BREEDS: Breed[] = [
  {
    slug: 'gola', name: 'Gola', bangla: 'গোলা', kind: 'roof', from: 'Every roof in Bangladesh', weight: '260 to 300 g', ring: 8, keptFor: 'company, and squabs',
    text: 'The common pigeon, and by far the most kept bird in the country. It finds half of its food itself, raises its young without advice and knows your roof better than you do.',
    care: 'Hardy, but not immortal. Clean water twice a day in summer and grit beside the grain are enough.', products: ['daily-mix', 'clay-bowl', 'drinker-2'],
  },
  {
    slug: 'homer', name: 'Racing Homer', bangla: 'হোমার', kind: 'fly', from: 'Belgium and England', weight: 'about 500 g', ring: 8, keptFor: 'racing',
    text: 'Bred to come home, from hundreds of kilometres away and usually before you have finished your tea. Clear eyes, a deep chest and no interest in beauty contests.',
    care: 'Feed by weight, 30 to 35 g a day in the race season. A trap with bobs saves the seconds at the door.', products: ['race-mix', 'trap', 'basket'],
  },
  {
    slug: 'tippler', name: 'Tippler', kind: 'fly', from: 'North-west England', weight: 'about 280 g', ring: 7, keptFor: 'flying for hours',
    text: 'What the Giribaz is to Dhaka, the Tippler is to the north of England: a small bird that goes up in the morning and forgets to come down. The longest flights on record last more than twenty hours.',
    care: 'Fly them light and hungry, and rattle the tin when it is time to land. Leave a lamp on if they are still up at dusk.', products: ['small-seed', 'scale', 'v-perch'],
  },
  {
    slug: 'lakkha', name: 'Lakkha', bangla: 'লক্ষা', kind: 'show', from: 'India', weight: 'about 415 g', ring: 10, keptFor: 'the tail',
    text: 'The Indian fantail. Other pigeons have twelve tail feathers, this one has thirty and more, and carries them like a peacock. The court of Akbar already knew it around 1590.',
    care: 'Give it a wide hole, so that the tail does not rub on the walls. The feathers on its feet need a dry floor.', products: ['box-perches', 'straw', 'lime'],
  },
  {
    slug: 'siraji', name: 'Siraji', bangla: 'সিরাজী', kind: 'show', from: 'Lahore, and Iran', weight: 'about 480 g', ring: 11, keptFor: 'colour and calm',
    text: 'Known as Lahore in the rest of the world. A large, quiet bird with a white front and a coloured cloak that begins at the beak. It looks at everything as if it had paid for it.',
    care: 'Low, wide perches for the big feathered feet, and clean straw. It is gentle, so do not put it in with fighters.', products: ['nest-tray', 'straw', 'daily-mix'],
  },
  {
    slug: 'king', name: 'King', bangla: 'কিং', kind: 'heavy', from: 'United States, 1890s', weight: 'about 730 g', ring: 10, keptFor: 'size',
    text: 'Four breeds went into it: Duchess for grace, Homer for a quick mind, Maltese for the short body and Runt for the weight. The result walks more than it flies.',
    care: 'Everything one size larger: half again as much floor, about 45 g of feed a day, and perches low enough for a heavy landing.', products: ['wood-bowl', 'trough', 'drinker-5'],
  },
  {
    slug: 'jacobin', name: 'Jacobin', bangla: 'জ্যাকোবিন', kind: 'show', from: 'India', weight: 'about 435 g', ring: 8, keptFor: 'the hood',
    text: 'A ruff of feathers closes around the head like the hood of a monk, and that is where the name comes from. It came to Europe in the sixteenth century and has not seen anything to its left or right since.',
    care: 'It sees only straight ahead, so keep everything in its old place. A narrow drinker keeps the collar dry. Not a bird for beginners.', products: ['drinker-2', 'hopper', 'nest-front'],
  },
  {
    slug: 'mukkhi', name: 'Mukkhi', bangla: 'মুক্ষি', kind: 'show', from: 'India', weight: 'about 335 g', ring: 7, keptFor: 'the dance',
    text: 'Mookee in English books. A dark bird with a white cap, and a neck that trembles all day, as if it were listening to a very fast tabla. That is healthy. It has always been like this.',
    care: 'Small and lively. It holds its own among other show birds and likes a high box.', products: ['daily-mix', 'box-perches', 'numbered-rings'],
  },
  {
    slug: 'frillback', name: 'Frillback', kind: 'show', from: 'Unknown, probably the Middle East', weight: 'a little above average', ring: 9, keptFor: 'the curls',
    text: 'Every feather on the wing ends in a curl. Nobody knows for sure where the breed comes from, but books of the seventeenth century already mention it, and nobody has found the hairdresser.',
    care: 'A bath each week keeps the curls soft, a wet floor ruins them. A broken curl comes back only with the next moult.', products: ['bath', 'moulting-mix', 'scraper'],
  },
  {
    slug: 'modena', name: 'Modena', kind: 'show', from: 'Modena, Italy', weight: 'about 350 g', ring: 9, keptFor: 'its round shape',
    text: 'In the old town of Modena men flew these birds against each other from the roofs. English breeders later turned the flyer into a ball with a tail, and there is no colour in which it does not exist.',
    care: 'Compact, clever and tidy. A good first show bird, because it raises its young without help.', products: ['peas', 'clay-bowl', 'colour-rings'],
  },
  {
    slug: 'pouter', name: 'Pouter', kind: 'show', from: 'England', weight: 'about 520 g', ring: 10, keptFor: 'posture',
    text: 'Long legs, a thin waist and a crop that it blows up like a balloon when somebody it likes comes in. Darwin called it perhaps the most distinct of all domestic pigeons.',
    care: 'Measure the feed and never let it fill up after a hungry day. Handle it often: it loves people more than other pigeons.', products: ['scale', 'v-perch', 'breeding-mix'],
  },
  {
    slug: 'bokhara', name: 'Bokhara', bangla: 'বোখারা', kind: 'show', from: 'Named after Bukhara in Central Asia', weight: 'about 470 g', ring: 12, keptFor: 'the voice',
    text: 'A trumpeter. It does not coo, it drums, softly and for minutes. The feathers over its eyes and the wings on its feet make it look like a cloud that has sat down.',
    care: 'Those feet need a floor that is dry every day and a low, wide perch. It sees little, so move slowly.', products: ['lime', 'broom', 'box-perches'],
  },
]
export const findBreed = (slug: string | null | undefined) => BREEDS.find((b) => b.slug === slug)
/** The breed whose name somebody types, in English or Bangla. */
export const breedCalled = (text: string) => {
  const name = text.trim().toLowerCase()
  return name.length > 2 ? BREEDS.find((b) => b.name.toLowerCase().includes(name) || b.bangla?.includes(name)) : undefined
}
