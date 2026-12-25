import { Link } from 'react-router'
import { CREDITS } from '../data/photos'
import { PORTFOLIO, SOURCES } from '../data/site'
import { asset } from '../lib/asset'

const outside = { target: '_blank', rel: 'noopener' } as const

export function About() {
  return (
    <div className="about">
      <div className="about__head">
        <h1>A shop shaped like a loft</h1>
        <div>
          <p>Khop (<span lang="bn">খোপ</span>) means pigeonhole. This is a concept shop for people who climb to the roof every evening to look after their birds, designed and built by Shanjidul Hasan Rohan. It does not exist as a company, nothing can be ordered, and no bird was sold.</p>
          <p>The wall, the sacks and the bowls are not photos. They were built in three dimensions, with real grain and real pigeons from photos, and lit twice: once with a bulb and once with the morning sun. That is why every product stands in a hole, and why the page knows night and day.</p>
          <p>When you switch to day, the doors open and the flock leaves. Two birds stay. They have eggs.</p>
        </div>
        <figure className="about__loft">
          <img src={asset('/photos/about/loft-600.avif')} srcSet={`${asset('/photos/about/loft-600.avif')} 600w, ${asset('/photos/about/loft-1200.avif')} 1200w`} sizes="(min-width: 900px) 520px, 100vw" width={1200} height={900} alt="A wooden pigeon house on posts, with a tin roof and three rows of pointed doors, between palms" loading="lazy" decoding="async" />
          <figcaption>A real one: pigeon house in a Santal village in Dinajpur. Photo: Kritzolina.</figcaption>
        </figure>
      </div>
      <section aria-labelledby="facts">
        <h2 id="facts">Where the numbers come from</h2>
        <p className="about__lead">The products and prices are invented, but the numbers about pigeons are not. If your vet says something else, your vet is right. A sick bird needs a vet, not a shop.</p>
        <ul className="sources">
          {SOURCES.map(({ what, text, links }) => (
            <li key={what}>
              <h3>{what}</h3>
              <p>{text}</p>
              {links.map(([name, url]) => <a key={url} href={url} {...outside}>{name}</a>)}
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="photos">
        <h2 id="photos">Photos</h2>
        <p className="about__lead">All photos come from Wikimedia Commons. They were cut out, cropped, lit again and resized for this shop. Changed photos under a ShareAlike licence stay under that licence.</p>
        <ul className="credits">
          {CREDITS.map(({ what, name, page, licence, licenceUrl }) => (
            <li key={page + what}><a href={page} {...outside}>{what}</a>, {name}, <a href={licenceUrl} {...outside}>{licence}</a></li>
          ))}
        </ul>
      </section>
      <p>Questions about the shop, or about having one like it: <Link to="/contact">Contact</Link>. More work: <a href={PORTFOLIO} {...outside}>Shanjidul Hasan Rohan’s portfolio</a>.</p>
    </div>
  )
}
