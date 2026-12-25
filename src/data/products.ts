import { MIXES, type Mix } from './grains'

/** The holes of the wall. `ring` is the ring colour that marks the products of a hole. */
export const HOLES = [
  { id: 'feed', name: 'Feed', bangla: 'খাবার', ring: 'yellow', about: 'Mixes, single grains, grit, and what to serve them in.' },
  { id: 'water', name: 'Water', bangla: 'পানি', ring: 'blue', about: 'Drinkers that stay clean, and a bath for Friday.' },
  { id: 'nest', name: 'Nest', bangla: 'বাসা', ring: 'green', about: 'Bowls, straw and two eggs that never hatch.' },
  { id: 'rings', name: 'Rings', bangla: 'রিং', ring: 'neck', about: 'So that every bird has a number and every number a bird.' },
  { id: 'race', name: 'Race day', bangla: 'রেস', ring: 'coral', about: 'For the ride out. The birds do the ride back.' },
  { id: 'perch', name: 'Perches and doors', bangla: 'দাঁড়', ring: 'violet', about: 'Perches, trap doors and whole lofts, cut and drilled.' },
  { id: 'clean', name: 'Cleaning', bangla: 'সাফাই', ring: 'silver', about: 'Ten minutes a day, and the neighbours stay friends.' },
] as const
export type HoleId = (typeof HOLES)[number]['id']
export type RingColour = (typeof HOLES)[number]['ring']

export interface Option {
  id: string
  name: string
  price: number
  kg: number
  stock: number
}
export interface Product {
  slug: string
  /** Its place in the shop, stamped on a ring. */
  number: number
  name: string
  bangla: string
  hole: HoleId
  /** A picture that is twice as wide as it is high. */
  wide?: true
  line: string
  text: string
  facts: [label: string, value: string][]
  choose: string
  options: Option[]
  mix?: Mix
  /** What goes with it. */
  with: string[]
  words?: string
}

const packs = (perKilo: number, stock: [number, number, number]): Option[] => [
  { id: '1kg', name: '1 kg', price: Math.round(perKilo * 1.08), kg: 1, stock: stock[0] },
  { id: '5kg', name: '5 kg', price: perKilo * 5, kg: 5, stock: stock[1] },
  { id: '20kg', name: '20 kg', price: Math.round((perKilo * 20 * 0.96) / 10) * 10, kg: 20, stock: stock[2] },
]
const one = (price: number, kg: number, stock: number, name = 'One size'): Option[] => [{ id: 'one', name, price, kg, stock }]

type Draft = Omit<Product, 'number'>
const drafts: Draft[] = [
  // Feed
  {
    slug: 'daily-mix', name: 'Daily mix', bangla: 'রোজকার খাবার', hole: 'feed', line: 'Seven grains for an ordinary Tuesday.',
    text: 'The mix for birds that fly a little, sit a little and argue a lot. Maize and wheat carry it, peas bring the protein, and there is just enough safflower to make them look twice.',
    facts: [['Protein', 'about 12%'], ['For one bird', '30 to 35 g a day'], ['Grains', 'cleaned twice, no dust']],
    choose: 'Pack', options: packs(80, [40, 26, 9]), mix: MIXES.daily.mix, with: ['red-grit', 'trough', 'drinker-2'], words: 'khabar grain resting',
  },
  {
    slug: 'race-mix', name: 'Race mix', bangla: 'রেসের খাবার', hole: 'feed', line: 'Starch and oil for the long way home.',
    text: 'More maize and safflower for the wings, more peas for the muscle. Start it a week before the race and go back to the daily mix when the basket is empty again.',
    facts: [['Protein', 'about 14%'], ['For one bird', '30 to 35 g a day'], ['Best for', 'training and race weeks']],
    choose: 'Pack', options: packs(88, [30, 18, 6]), mix: MIXES.race.mix, with: ['basket', 'scale', 'numbered-rings'], words: 'racing homer grain',
  },
  {
    slug: 'breeding-mix', name: 'Breeding mix', bangla: 'বাচ্চার খাবার', hole: 'feed', line: 'Nearly half peas, because crop milk is work.',
    text: 'Both parents make crop milk, and both need protein for it. Give this from the day the first egg is laid until the young eat alone. Keep grit beside it at all times.',
    facts: [['Protein', 'about 16%'], ['For one bird', '40 g a day, more with young'], ['Best for', 'eggs and young birds']],
    choose: 'Pack', options: packs(87, [30, 20, 5]), mix: MIXES.breeding.mix, with: ['clay-bowl', 'red-grit', 'oyster-shell'], words: 'baby young squab grain',
  },
  {
    slug: 'moulting-mix', name: 'Moulting mix', bangla: 'পালকের খাবার', hole: 'feed', line: 'For the weeks when the roof looks like a pillow fight.',
    text: 'A pigeon changes its feathers once a year, and feathers are made of protein. Oily seeds go in for the shine. If a bird moults and also looks ill, that is not a feed question: a sick bird needs a vet.',
    facts: [['Protein', 'about 15%'], ['For one bird', '35 g a day'], ['Best for', 'late summer and autumn']],
    choose: 'Pack', options: packs(94, [24, 12, 0]), mix: MIXES.moulting.mix, with: ['bath', 'mineral-block', 'broom'], words: 'feather grain',
  },
  {
    slug: 'small-seed', name: 'Small seed', bangla: 'ছোট দানা', hole: 'feed', line: 'Rattle the tin and they come.',
    text: 'Millet, sorghum, a little mustard. Small-beaked breeds eat it gladly, and everybody else comes down from the sky for it. Use it to call the flock, not to fill it.',
    facts: [['Protein', 'about 14%'], ['Use', 'a spoon for ten birds'], ['Good for', 'short beaks, calling in']],
    choose: 'Pack', options: packs(103, [35, 14, 4]), mix: MIXES.small.mix, with: ['trap', 'daily-mix', 'scale'], words: 'millet treat grain',
  },
  {
    slug: 'whole-maize', name: 'Whole maize', bangla: 'ভুট্টা', hole: 'feed', line: 'Orange, hard and gone by evening.',
    text: 'Flint maize with small kernels, so homers and fantails can swallow it whole. It is energy and little else: mix it, do not serve it alone.',
    facts: [['Protein', 'about 9%'], ['Kernel', '8 to 10 mm'], ['In a mix', 'up to about 40%']],
    choose: 'Pack', options: packs(46, [50, 30, 12]), mix: { maize: 100 }, with: ['peas', 'safflower', 'scale'], words: 'corn bhutta grain',
  },
  {
    slug: 'peas', name: 'Dried green peas', bangla: 'মটর', hole: 'feed', line: 'The strongest thing in the bowl.',
    text: 'Dried whole peas, the cheapest honest way to bring protein into a mix. Add them when there are eggs, young birds or new feathers.',
    facts: [['Protein', 'about 23%'], ['Size', '6 to 8 mm'], ['In a mix', '15 to 45%']],
    choose: 'Pack', options: packs(88, [44, 22, 7]), mix: { peas: 100 }, with: ['whole-maize', 'breeding-mix', 'scale'], words: 'motor protein grain',
  },
  {
    slug: 'safflower', name: 'Safflower', bangla: 'কুসুম বীজ', hole: 'feed', line: 'White, oily, and always eaten first.',
    text: 'About a third of this seed is oil. That is good before a long flight and in the moult, and too much of a good thing on a quiet winter day.',
    facts: [['Protein', 'about 14%'], ['Oil', 'about a third'], ['In a mix', '5 to 15%']],
    choose: 'Pack', options: packs(174, [26, 9, 2]), mix: { safflower: 100 }, with: ['race-mix', 'whole-maize', 'scale'], words: 'kusum seed grain',
  },
  {
    slug: 'red-grit', name: 'Red grit', bangla: 'লাল গ্রিট', hole: 'feed', line: 'Pigeons have no teeth. This is what they chew with.',
    text: 'Broken redstone and brick in the size of a mustard seed to a peppercorn. Whole grain is ground in the gizzard, and the gizzard needs stones. Keep a small dish of it out all year.',
    facts: [['Size', '2 to 4 mm'], ['Washed', 'yes, and dried in the sun'], ['Serve', 'dry, in its own dish']],
    choose: 'Pack', options: [{ id: '1kg', name: '1 kg', price: 45, kg: 1, stock: 60 }, { id: '5kg', name: '5 kg', price: 200, kg: 5, stock: 20 }], with: ['oyster-shell', 'mineral-block', 'daily-mix'], words: 'stone gizzard mineral',
  },
  {
    slug: 'oyster-shell', name: 'Oyster shell', bangla: 'ঝিনুকের গুঁড়া', hole: 'feed', line: 'Calcium, before the hen takes it from her own bones.',
    text: 'Crushed shell for hens that lay. Put it next to the red grit and let them choose; they know more about it than we do.',
    facts: [['Size', '2 to 5 mm'], ['For', 'laying hens, growing young'], ['Serve', 'dry, next to the grit']],
    choose: 'Pack', options: [{ id: '1kg', name: '1 kg', price: 60, kg: 1, stock: 34 }, { id: '5kg', name: '5 kg', price: 270, kg: 5, stock: 8 }], with: ['red-grit', 'breeding-mix', 'clay-bowl'], words: 'calcium egg mineral',
  },
  {
    slug: 'mineral-block', name: 'Mineral block', bangla: 'খনিজ ইট', hole: 'feed', line: 'A brick they are allowed to destroy.',
    text: 'Clay, shell, charcoal and salt, pressed hard. One block keeps twenty birds busy for a few weeks. Keep it dry, or it turns into a floor.',
    facts: [['Weight', '1.4 kg'], ['Size', '15 × 8 × 7.5 cm'], ['Made of', 'clay, shell, charcoal, salt']],
    choose: 'Size', options: one(95, 1.4, 27), with: ['red-grit', 'oyster-shell', 'box-perches'], words: 'pick stone salt',
  },
  {
    slug: 'trough', name: 'Trough with a roller bar', bangla: 'খাবারের পাত্র', hole: 'feed', wide: true, line: 'They can eat from it. They cannot stand in it.',
    text: 'A pine trough with a round bar on two nails. A bird that lands on the bar is turned off politely, so the feed stays free of feet.',
    facts: [['Length', '46 cm, room for 16 birds'], ['Wood', 'pine, oiled'], ['Per bird', 'about 2.5 cm of edge']],
    choose: 'Size', options: one(480, 1.6, 11, '46 cm'), with: ['daily-mix', 'hopper', 'scraper'], words: 'feeder wooden',
  },
  {
    slug: 'hopper', name: 'Hopper feeder', bangla: 'ফিডার', hole: 'feed', line: 'For the day you come home late.',
    text: 'Galvanised sheet with a wire grille. It holds feed for twenty birds for three days, and the lid slopes, because everything flat becomes a perch.',
    facts: [['Holds', '2.2 kg'], ['Size', '21 × 18 × 28 cm'], ['Material', 'galvanised steel']],
    choose: 'Size', options: one(720, 1.4, 7), with: ['daily-mix', 'trough', 'drinker-5'], words: 'automatic metal',
  },
  // Water
  {
    slug: 'drinker-2', name: 'Tower drinker, 2 litres', bangla: 'পানির পাত্র', hole: 'water', line: 'The water stays level and the feet stay out.',
    text: 'Fill it, put the dish on, turn it over. It is enough for forty birds on a cool day, and in April you will fill it twice. Fresh water in the morning and in the afternoon is the cheapest thing you can do for a flock.',
    facts: [['Holds', '2 litres'], ['Enough for', '40 birds a day at 50 ml'], ['Cleaning', 'comes apart in two pieces']],
    choose: 'Size', options: one(180, 0.3, 38, '2 litres'), with: ['drinker-5', 'bath', 'loft-wash'], words: 'waterer pani plastic',
  },
  {
    slug: 'drinker-5', name: 'Tower drinker, 5 litres', bangla: 'বড় পানির পাত্র', hole: 'water', line: 'The big one, for a flock that has opinions.',
    text: 'The same drinker with a wide dish and a handle that takes the weight. For fifty birds and more, or for two hot days when you are away.',
    facts: [['Holds', '5 litres'], ['Enough for', '100 birds a day at 50 ml'], ['Dish', '31 cm across']],
    choose: 'Size', options: one(390, 0.7, 16, '5 litres'), with: ['drinker-2', 'bath', 'hopper'], words: 'waterer pani plastic large',
  },
  {
    slug: 'water-dish', name: 'Clay water dish', bangla: 'মাটির পাত্র', hole: 'water', line: 'Unglazed clay sweats, and the water stays cool.',
    text: 'A shallow dish from the wheel. The clay lets a little water through, it dries on the outside, and that keeps the inside cooler than plastic. Good for a nest corner or a small flock.',
    facts: [['Holds', '0.7 litres'], ['Across', '26 cm'], ['Clay', 'unglazed, fired']],
    choose: 'Size', options: one(110, 1.1, 19), with: ['clay-bowl', 'drinker-2', 'red-grit'], words: 'earthen bowl matir pani',
  },
  {
    slug: 'bath', name: 'Friday bath', bangla: 'গোসলের গামলা', hole: 'water', wide: true, line: 'Eleven centimetres of joy, once a week.',
    text: 'A galvanised tub that is deep enough for a proper splash and shallow enough for a fantail. Fill it to a hand’s width, step back, and take your phone away from the edge. Empty it the same day.',
    facts: [['Size', '44 × 24 cm, 11 cm deep'], ['Water', '6 litres is enough'], ['Material', 'galvanised steel']],
    choose: 'Size', options: one(650, 1.5, 9), with: ['drinker-5', 'moulting-mix', 'loft-wash'], words: 'tub wash gosol',
  },
  // Nest
  {
    slug: 'clay-bowl', name: 'Clay nest bowl', bangla: 'মাটির সরা', hole: 'nest', line: 'The bowl that every roof in Dhaka knows.',
    text: 'Unglazed clay, turned on a wheel, heavy enough that it does not tip when both parents change shifts. Eggs roll to the middle by themselves. Two bowls for each pair: the next eggs often come before the young have left.',
    facts: [['Across', '26 cm'], ['Deep', '7 cm'], ['Clay', 'unglazed, fired']],
    choose: 'Pack', options: [{ id: 'one', name: 'One bowl', price: 90, kg: 1.2, stock: 46 }, { id: 'pair', name: 'Pair', price: 170, kg: 2.4, stock: 23 }], with: ['straw', 'dummy-eggs', 'nest-front'], words: 'shora earthen egg',
  },
  {
    slug: 'wood-bowl', name: 'Wooden nest bowl', bangla: 'কাঠের বাটি', hole: 'nest', line: 'Warm in January, quiet at every hour.',
    text: 'Turned from one piece of mango wood. Wood is warmer than clay in the cold months, and it makes no noise when a tail turns round in it. Brush it out between two clutches.',
    facts: [['Across', '26 cm'], ['Deep', '6.5 cm'], ['Wood', 'mango, no varnish']],
    choose: 'Size', options: one(240, 0.6, 8), with: ['straw', 'dummy-eggs', 'breeding-mix'], words: 'egg mango',
  },
  {
    slug: 'nest-tray', name: 'Nest tray, 9 by 9 inches', bangla: 'বাসার ট্রে', hole: 'nest', line: 'The size a pair asks for, with a little room for taste.',
    text: 'A plain square tray for nest boxes without a bowl. Nine inches is the smallest size that breeding guides give for one nest. Straw is not included; the cock wants to bring it himself.',
    facts: [['Inside', '23 × 23 cm'], ['Edge', '5 cm high'], ['Wood', 'pine, untreated']],
    choose: 'Size', options: one(160, 0.7, 14), with: ['straw', 'nest-front', 'dummy-eggs'], words: 'box wooden egg',
  },
  {
    slug: 'straw', name: 'Nest straw', bangla: 'খড়', hole: 'nest', line: 'Cut to the length a cock can carry with dignity.',
    text: 'Clean rice straw, dried, cut to about 28 cm and tied with jute. One bundle builds six nests, or one nest by a very serious bird.',
    facts: [['Length', 'about 28 cm'], ['Bundle', '400 g'], ['Builds', 'about 6 nests']],
    choose: 'Pack', options: [{ id: 'one', name: 'One bundle', price: 40, kg: 0.4, stock: 70 }, { id: 'five', name: 'Five bundles', price: 180, kg: 2, stock: 15 }], with: ['clay-bowl', 'nest-tray', 'wood-bowl'], words: 'khor hay material',
  },
  {
    slug: 'dummy-eggs', name: 'Pair of dummy eggs', bangla: 'কাঠের ডিম', hole: 'nest', line: 'For a pair that needs a rest and does not know it.',
    text: 'Two turned wooden eggs in the size and weight of real ones. The pair sits on them, stays calm, and lays no new clutch while it sits. Swap them early in the morning, when nobody is counting.',
    facts: [['Size', '39 × 29 mm'], ['Wood', 'gamari, smooth'], ['In the pack', 'two']],
    choose: 'Pack', options: one(70, 0.05, 31, 'Pair'), with: ['clay-bowl', 'straw', 'nest-front'], words: 'fake wooden egg dim',
  },
  {
    slug: 'nest-front', name: 'Nest box front', bangla: 'বাসার দরজা', hole: 'nest', line: 'A front door, for couples.',
    text: 'Dowels on one side, a sliding door on the other. Close it for a day and a new pair gets to know each other. Open it and it is a balcony. Made to fit a hole of 36 by 36 cm.',
    facts: [['Fits', '36 × 36 cm'], ['Wood', 'pine, painted door'], ['Mounting', 'four screws, included']],
    choose: 'Size', options: one(340, 0.9, 12), with: ['nest-tray', 'clay-bowl', 'loft-4'], words: 'door cage pair',
  },
  // Rings
  {
    slug: 'numbered-rings', name: 'Numbered rings, set of 10', bangla: 'নম্বর রিং', hole: 'rings', line: 'Closed aluminium, one number for one life.',
    text: 'Ten closed rings with BD, the year and a running number. They go over the foot on day five to eight and then stay on for good, so choose the size of the grown bird, not of the chick.',
    facts: [['Material', 'aluminium, anodised'], ['Height', '8 mm'], ['Text', 'BD 26 KHOP 001 and so on']],
    choose: 'Inside', options: [{ id: '7', name: '7 mm', price: 180, kg: 0.02, stock: 14 }, { id: '8', name: '8 mm', price: 180, kg: 0.02, stock: 40 }, { id: '9', name: '9 mm', price: 190, kg: 0.02, stock: 12 }, { id: '10', name: '10 mm', price: 200, kg: 0.02, stock: 18 }, { id: '11', name: '11 mm', price: 210, kg: 0.02, stock: 6 }, { id: '12', name: '12 mm', price: 220, kg: 0.02, stock: 0 }],
    with: ['colour-rings', 'loft-book', 'race-mix'], words: 'band leg aluminium number',
  },
  {
    slug: 'colour-rings', name: 'Colour rings, set of 20', bangla: 'রঙিন রিং', hole: 'rings', line: 'Know them from the ground, by their socks.',
    text: 'Open plastic rings in five colours. They clip on at any age and come off again. One colour for each year, or for each family, or for each bird that owes you an explanation.',
    facts: [['Material', 'soft plastic'], ['Colours', 'coral, yellow, green, blue, violet'], ['Height', '6 mm']],
    choose: 'Inside', options: [{ id: '8', name: '8 mm', price: 150, kg: 0.02, stock: 33 }, { id: '10', name: '10 mm', price: 160, kg: 0.02, stock: 17 }], with: ['numbered-rings', 'loft-book', 'trap'], words: 'band leg plastic colour',
  },
  {
    slug: 'loft-book', name: 'Loft book', bangla: 'খোপের খাতা', hole: 'rings', line: 'Who is whose grandmother, in writing.',
    text: 'A stitched notebook with one page for each pair: ring numbers, egg dates, colours, and a wide column for remarks. Survives a rain shower and a curious beak.',
    facts: [['Pages', '96, thread-stitched'], ['Size', '10 × 14 cm'], ['Pencil', 'included']],
    choose: 'Size', options: one(160, 0.25, 25), with: ['numbered-rings', 'colour-rings', 'dummy-eggs'], words: 'notebook record pedigree khata',
  },
  // Race day
  {
    slug: 'basket', name: 'Wicker race basket', bangla: 'বেতের ঝুড়ি', hole: 'race', line: 'Air on all sides, dark enough to stay calm.',
    text: 'Woven from cane over a firm frame, with a lid, two leather straps and a handle for one hand. Room for eight homers on the way to the start. On the way back it is light.',
    facts: [['Size', '44 × 26 × 22 cm'], ['Room for', '8 birds'], ['Material', 'cane, leather straps']],
    choose: 'Size', options: one(1450, 1.9, 5), with: ['race-mix', 'numbered-rings', 'carrying-box'], words: 'wicker cane transport bet',
  },
  {
    slug: 'carrying-box', name: 'Carrying box', bangla: 'বহনের বাক্স', hole: 'race', line: 'Two birds, one hand, no feathers on the bus.',
    text: 'A pine box with a sliding door and air holes. For the vet, for a friend’s roof, or for the first training flights from the end of the road.',
    facts: [['Size', '34 × 19 × 24 cm'], ['Room for', '2 birds'], ['Handle', 'jute rope']],
    choose: 'Size', options: one(590, 1.5, 10), with: ['basket', 'straw', 'race-mix'], words: 'transport wooden vet',
  },
  {
    slug: 'scale', name: 'Hand balance', bangla: 'দাঁড়িপাল্লা', hole: 'race', line: 'Thirty-five grams is less than you think.',
    text: 'Two brass pans on an iron beam, with weights of 10, 20 and 50 g. Weigh the feed for one bird once, and you will stop guessing for good.',
    facts: [['Weighs', 'up to 200 g'], ['Weights', '10, 20 and 50 g'], ['Pans', 'brass, 12 cm']],
    choose: 'Size', options: one(780, 0.8, 6), with: ['whole-maize', 'peas', 'race-mix'], words: 'weight feed scale palla',
  },
  // Perches and doors
  {
    slug: 'box-perches', name: 'Box perches, eight holes', bangla: 'আট খোপের দাঁড়', hole: 'perch', wide: true, line: 'Eight flats. The upper ones go first.',
    text: 'Every pigeon wants a place of its own, and the higher the better. Eight boxes with a lip at the front and a flat back, ready for the wall. Plan one box in ten more than you have birds, and the evenings are quiet.',
    facts: [['Size', '128 × 65 × 15 cm'], ['One box', '30 × 30 cm'], ['Wood', 'pine, coral lips']],
    choose: 'Size', options: one(2150, 9.5, 6, '8 holes'), with: ['v-perch', 'scraper', 'loft-12'], words: 'shelf rack boxes',
  },
  {
    slug: 'v-perch', name: 'V perches, set of three', bangla: 'ভি দাঁড়', hole: 'perch', line: 'A small roof to sit on. What falls, falls past the neighbour.',
    text: 'Two boards at an angle, screwed to the wall one by one. The bird sits on the ridge, and droppings slide off instead of landing on the bird below. Leave 25 cm between two perches.',
    facts: [['One perch', '20 cm wide, 11 cm deep'], ['In the pack', 'three, with screws'], ['Wood', 'pine, untreated']],
    choose: 'Pack', options: one(420, 1.8, 13, 'Set of three'), with: ['box-perches', 'scraper', 'broom'], words: 'ridge dar',
  },
  {
    slug: 'trap', name: 'Trap with bobs', bangla: 'ঢোকার দরজা', hole: 'perch', line: 'In is easy. Out is your decision.',
    text: 'Eight light rods hang on a bar and swing inwards only. A bird pushes through with its chest and is home. For racing homers it saves seconds, and for everybody it saves climbing up at dusk to close a door.',
    facts: [['Opening', '37 × 32 cm'], ['Bobs', '8, aluminium'], ['Landing board', '10 cm']],
    choose: 'Size', options: one(1180, 2.6, 7), with: ['small-seed', 'box-perches', 'loft-12'], words: 'door bob entrance',
  },
  {
    slug: 'loft-4', name: 'Loft kit, 4 holes', bangla: 'চার খোপ', hole: 'perch', line: 'Two pairs, one roof, an afternoon with a screwdriver.',
    text: 'Pine boards, cut and drilled, a tin roof and four legs. Four holes of 30 cm are nests for two breeding pairs. Turn the front away from the monsoon wind.',
    facts: [['Size', '65 × 26 cm, 95 cm high'], ['Holes', '4, each 30 × 30 cm'], ['Tools', 'one screwdriver']],
    choose: 'Size', options: one(4800, 15, 4, '4 holes'), with: ['nest-front', 'clay-bowl', 'drinker-2'], words: 'house cage kabutor khop',
  },
  {
    slug: 'loft-12', name: 'Loft kit, 12 holes', bangla: 'বারো খোপ', hole: 'perch', line: 'Six pairs, and the start of a conversation with the landlord.',
    text: 'Three rows of four holes with a landing shelf in front of each row. It comes flat in two parcels and stands after a day with two people. Give it a roof corner with morning sun.',
    facts: [['Size', '128 × 26 cm, 130 cm high'], ['Holes', '12, each 30 × 30 cm'], ['Tools', 'screwdriver, a friend']],
    choose: 'Size', options: one(12500, 44, 2, '12 holes'), with: ['trap', 'box-perches', 'nest-front'], words: 'house cage kabutor khop big',
  },
  // Cleaning
  {
    slug: 'scraper', name: 'Pair of scrapers', bangla: 'খুন্তি', hole: 'clean', line: 'One for the floor, one for the corners.',
    text: 'Hard steel with an edge that you can sharpen on any doorstep, and handles that sit in the hand. Scrape dry, every day, before it becomes geology.',
    facts: [['Blades', '10 cm and 2.3 cm'], ['Handles', 'teak offcuts'], ['Steel', 'can be sharpened']],
    choose: 'Pack', options: one(290, 0.4, 21, 'Pair'), with: ['broom', 'lime', 'loft-wash'], words: 'tool clean khunti',
  },
  {
    slug: 'broom', name: 'Coconut broom', bangla: 'শলার ঝাড়ু', hole: 'clean', line: 'The oldest tool on the roof, and still the best.',
    text: 'The ribs of coconut leaves, tied tight. Stiff enough for dry droppings, thin enough for the gap between two boards.',
    facts: [['Length', '36 cm'], ['Made of', 'coconut leaf ribs'], ['Tied with', 'jute cord']],
    choose: 'Size', options: one(60, 0.35, 52), with: ['scraper', 'lime', 'loft-wash'], words: 'jharu sweep',
  },
  {
    slug: 'lime', name: 'Lime for the floor', bangla: 'চুন', hole: 'clean', line: 'A thin white line between you and the smell.',
    text: 'Slaked lime. Dust it thinly on a scraped, dry floor and sweep it in. It dries the boards out. Keep the birds outside until the dust has settled, and wear gloves: lime burns wet skin.',
    facts: [['Weight', '2 kg'], ['Enough for', 'about 20 square metres'], ['Careful', 'gloves, no wet hands']],
    choose: 'Pack', options: [{ id: '2kg', name: '2 kg', price: 70, kg: 2, stock: 30 }, { id: '10kg', name: '10 kg', price: 310, kg: 10, stock: 6 }], with: ['scraper', 'broom', 'loft-wash'], words: 'chun powder',
  },
  {
    slug: 'loft-wash', name: 'Loft wash', bangla: 'খোপ ধোয়া', hole: 'clean', line: 'For boards, bowls and drinkers. Not for birds.',
    text: 'A cleaner for wood, clay and plastic. One cap in five litres of water, brush, rinse, and let everything dry in the sun before the birds go back in. It cleans; it does not cure. A sick bird needs a vet.',
    facts: [['Bottle', '1 litre'], ['Makes', 'about 150 litres'], ['Rinse', 'always, then sun']],
    choose: 'Size', options: one(260, 1.1, 18, '1 litre'), with: ['scraper', 'broom', 'drinker-2'], words: 'soap disinfectant cleaner',
  },
]

export const PRODUCTS: Product[] = drafts.map((draft, index) => ({ ...draft, number: index + 1 }))

/** Two things are made to order. They are chosen in a tool, not on a product page. */
export const MADE = [
  { slug: 'my-mix', number: PRODUCTS.length + 1, name: 'Your own mix', bangla: 'আমার মিশ্রণ', hole: 'feed', tool: '/mixer', line: 'Eight grains, your shares, one sack.' },
  { slug: 'my-rings', number: PRODUCTS.length + 2, name: 'Your own rings', bangla: 'আমার রিং', hole: 'rings', tool: '/rings', line: 'Your letters, your numbers, your colour.' },
] as const
export type Made = (typeof MADE)[number]

export const findProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug)
export const findMade = (slug: string) => MADE.find((m) => m.slug === slug)
export const hole = (id: HoleId) => HOLES.find((h) => h.id === id)!
export const inStock = (product: Product) => product.options.some((o) => o.stock > 0)
export const priceFrom = (product: Product) => Math.min(...product.options.map((o) => o.price))
/** "KHOP 007", as it is stamped on the ring of a product. */
export const stamp = (number: number) => `KHOP ${String(number).padStart(3, '0')}`
