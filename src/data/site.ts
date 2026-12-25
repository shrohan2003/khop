export const SITE_URL = 'https://shrohan2003.github.io/khop'
export const PORTFOLIO = 'https://shanjidul-rohan.netlify.app/'
export const PORTFOLIO_CONTACT = 'https://shanjidul-rohan.netlify.app/#contact'

export const TOOLS = [
  { to: '/mixer', name: 'Feed mixer', bangla: 'খাবার মেশান' },
  { to: '/planner', name: 'Loft planner', bangla: 'খোপের হিসাব' },
  { to: '/rings', name: 'Ring workshop', bangla: 'রিং বানান' },
  { to: '/eggs', name: 'Egg calendar', bangla: 'ডিমের তারিখ' },
  { to: '/breeds', name: 'Breeds', bangla: 'জাত' },
] as const

/** Where the facts of the shop come from. Shown on /about. */
interface Source {
  what: string
  text: string
  links: [name: string, url: string][]
}
export const SOURCES: Source[] = [
  { what: 'Floor and nests', text: 'At least 4 square feet for a breeding pair, two nests of 9 by 9 inches.', links: [['Virginia Cooperative Extension, APSC-186', 'https://www.pubs.ext.vt.edu/2902/2902-1092/2902-1092.html']] },
  { what: 'Feed and water', text: '30 to 50 g of feed and 20 to 50 ml of water for a bird, each day.', links: [['Haith’s, Racing pigeons', 'https://haiths.com/blogs/cage-and-aviary/racing-pigeons']] },
  { what: 'Protein', text: 'Grown pigeons need 12 to 18% protein.', links: [['Sales and Janssens, World’s Poultry Science Journal, 2003', 'https://doi.org/10.1079/WPS20030014']] },
  { what: 'Protein in grains', text: 'Peas 23%, sorghum 10.5%, millet 12%, barley 10.5%, all about, as fed.', links: [['Feedipedia', 'https://www.feedipedia.org/']] },
  { what: 'Eggs and young', text: 'The second egg comes about 44 hours after the first and hatches about 18 days later. Rings go on from the fifth day. New eggs may come when the young are 15 days old.', links: [['National Pigeon Association, care of pigeons', 'https://npausa.com/customer_service/pigeon_information_care.html'], ['Archives Animal Breeding 68, 395, 2025', 'https://aab.copernicus.org/articles/68/395/2025/']] },
  { what: 'Ring sizes', text: 'Inside sizes for each breed.', links: [['List of the European breeders’ association, 2008', 'https://giesecke-world.hier-im-netz.de/miscpic/EE-Verzeichnis%20Rassetauben%202008.pdf']] },
  { what: 'Pigeons in Bangladesh', text: 'Gola is the most common, Giribaz the classic flyer.', links: [['The Business Standard', 'https://www.tbsnews.net/features/panorama/when-passion-pigeon-translates-livelihood-259195']] },
  { what: 'Weights', text: 'Averages of birds weighed on 30 farms in north Bangladesh.', links: [['Bangladesh Journal of Veterinary Medicine 14, 135, 2016', 'https://banglajol.info/index.php/BJVM/article/view/31382/21114']] },
  { what: 'Breeds', text: 'Where they come from and what they are kept for.', links: [['Pigeonpedia, for Tippler, Frillback and Bokhara', 'https://www.pigeonpedia.com/tippler-pigeons/'], ['Wikipedia, for the others', 'https://en.wikipedia.org/wiki/List_of_pigeon_breeds']] },
]
