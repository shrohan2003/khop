# Khop

A demo shop for people who keep pigeons on a roof in Dhaka. *Khop* (খোপ) means pigeonhole. The shop is a loft wall: every hole is a door to a shelf, and in the holes sit pigeons. Press Day, and the doors fall open and the flock flies out over the roofs.

**Live:** https://shrohan2003.github.io/khop/

![The loft at night](docs/home.jpg)

| By day | Feed mixer | Phone |
| --- | --- | --- |
| ![The loft by day](docs/day.jpg) | ![Feed mixer](docs/mixer.jpg) | ![Phone](docs/phone.jpg) |

Khop is a concept project and an invented brand, not a real shop. It sells no birds, not even in the story. Checkout works from start to finish, but the last button shows a message instead of placing an order. Nothing typed into the form is sent or stored.

## What it does

- **Night and day.** Night is the default: one bulb, birds at home. By day most holes are empty and show what they sell, two birds stay on their eggs, and some thirty pigeons with beating wings circle over the roofs twice and leave. At night they come home first, then somebody turns on the bulb.
- **Feed mixer.** Throw eight grains into a bowl by the handful, or set exact shares. It counts protein and price, says in words what to change for resting, racing, breeding or moulting birds, and how many days a sack lasts. The recipe is in the address, so a mix can be shared.
- **Loft planner.** Pairs, breed, breeding or not: the wall grows hole by hole, with floor, nests, perches, feed and water. Every number shows its rule, and the shopping list goes into the bag with one press.
- **Ring workshop.** A closed leg ring turns in front of you with your letters, year and numbers engraved. The breed gives the size.
- **Egg calendar.** The date of the second egg gives hatching, ringing, the next eggs and the day the young leave. The dates go into any calendar app.
- **Twelve breeds** with origin, weight, ring size and care.
- 38 products and two that you make yourself, with search (also in Bangla), filters, a wishlist and a bag that stay in the browser.

## Main decisions

**The wall is a picture, the doors are real.** Wall, products and bowls were built in 3D and rendered with real grain and real pigeons from free photos, once under a bulb and once in the morning sun. The name plates on top are normal links with normal text. `loft.css` measures everything in the width of one hole, so doors and picture fit at every size.

**The flock is small and only works when needed.** `src/flock` draws about thirty birds with WebGL2, without a library. Its two files, 32 KB together, load last, after both pictures of the wall. It starts with a press on the switch, runs a few seconds, and stops. If a phone is too slow, it draws less sharply and then fewer birds, and still comes home in time. Without WebGL, or with reduced motion, day simply comes.

**The ring never holds up the page.** `src/ring` follows a ray for every pixel, also with WebGL2. On a computer without a graphics chip the picture is drawn beside the page and fetched when it is finished, so typing stays quick.

**The bowl has no physics.** `src/bowl` lays down up to 2,600 kernels, loosely after a handful and evenly in a full bowl, and paints them one over the other, each with its own small shadow. A throw only moves finished pictures. Shares are counted by number of kernels, not by weight, because ten grams of millet are many more seeds than ten grams of maize. That is why the bowl looks right.

**Two pictures, one download.** Every product exists at night and by day. CSS hides one of them, and the browser loads only the visible one.

**Slow phones first.** Every page is finished HTML. On the home page a soft copy of the wall, about 700 bytes, is there from the first moment. Then come the pictures for the current mode, and the script last. What somebody presses or chooses before the script is there is kept and done afterwards (`src/lib/early.ts`).

**Tools share one bag.** A mix is saved as `m40w25p20s15` and a ring as `8-neck-26-KHOP-1-10`. The same short text is the link, the option in the bag and the test case.

**The numbers are real, the prices are invented.** Floor, nests, feed, protein, ring sizes and egg days come from sources that are listed on the about page.

## Structure

```
src/data        products, grains, breeds, doors, sources, photo credits
src/lib         mixer, planner, rings, eggs, bag, filters, saved state
src/flock       the birds: flight path, wing beat, mesh, shaders
src/bowl        the grain in the mixer: where kernels lie, how they fall, how both are painted
src/ring        the engraved ring of the workshop
src/components  shared parts, among them the loft and the bowl
src/pages       one file per page
src/test        tests for the logic and for the main journeys
scripts         prerendering, so every page loads as finished HTML
```

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev        # development
npm test           # tests
npm run build      # production build in dist/
npm run preview    # view the build
```

## Credits

Every photo is listed with its source in [PHOTOS.md](PHOTOS.md). Typeface: [Anek](https://github.com/EkType/Anek) in Latin and Bangla, under the SIL Open Font License.

Designed and built by [Shanjidul Hasan Rohan](https://shanjidul-rohan.netlify.app/). Code under the MIT licence.
