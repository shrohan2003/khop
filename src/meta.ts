import { PRODUCTS } from './data/products'

const pages: Record<string, [title: string, description: string]> = {
  '/': ['Khop, everything a pigeon needs, except the pigeon', 'A concept shop for people who keep pigeons on a roof in Dhaka: feed, nests, rings and lofts, a feed mixer and a loft planner. By day the flock flies out.'],
  '/shop': ['Shop | Khop', 'Feed, grit, drinkers, nest bowls, leg rings, perches, lofts and baskets for pigeons. Prices in taka, delivery by weight.'],
  '/mixer': ['Feed mixer | Khop', 'Mix pigeon feed from eight grains by the handful. See protein, price per kilo and how long a bag lasts, and get advice in plain words.'],
  '/planner': ['Loft planner | Khop', 'How much floor, how many nest holes, perches, feed and water a pigeon loft needs, with a shopping list.'],
  '/rings': ['Ring workshop | Khop', 'Make closed leg rings with your own letters, year and numbers. The right size for each pigeon breed.'],
  '/eggs': ['Egg calendar | Khop', 'From the date of the second egg to hatching, ringing, the next clutch and the day the young leave the nest.'],
  '/breeds': ['Twelve pigeon breeds | Khop', 'Gola, Racing Homer, Lakkha, Siraji, King, Jacobin and six more: origin, weight, ring size and care.'],
  '/wishlist': ['Wishlist | Khop', 'Things you want to remember.'],
  '/bag': ['Bag | Khop', 'What you are about to carry up to the roof.'],
  '/checkout': ['Checkout | Khop', 'Demo checkout. Nothing is ordered or sent.'],
  '/about': ['About | Khop', 'What Khop is, where its facts come from, and who took the photos.'],
  '/contact': ['Contact | Khop', 'Khop is a concept. Here is how to reach the person who made it.'],
}

/** Search engines show about 155 characters. */
const shorten = (text: string) => (text.length <= 155 ? text : `${text.slice(0, 153).replace(/\s\S*$/, '')} …`)

export function pageMeta(path: string) {
  const product = PRODUCTS.find((p) => path === `/products/${p.slug}`)
  const [title, description] = product ? [`${product.name} | Khop`, shorten(`${product.line} ${product.text}`)] : (pages[path] ?? ['Page not found | Khop', 'This page does not exist.'])
  return { title, description, image: '/look/share.jpg' }
}
export const paths = [...Object.keys(pages), ...PRODUCTS.map((p) => `/products/${p.slug}`), '/404']
