import { Link } from 'react-router'
import { Photo } from '../components/Photo'
import { PORTFOLIO, PORTFOLIO_CONTACT } from '../data/site'

const QUESTIONS = [
  { q: 'Can I order something?', a: 'No. Khop is a demo. You can fill the bag and go through the checkout, but nothing is placed, sent or saved.' },
  { q: 'Do you sell birds?', a: 'No, and a real Khop would not either. Living things do not belong in a parcel.' },
  { q: 'My bird looks ill. What should I feed it?', a: 'Call a vet. Feed does not cure anything, and a shop cannot see your bird.' },
  { q: 'Are the numbers about feed and eggs right?', a: 'They come from the sources on the about page. They are averages, and your birds have not read them.' },
]

export function Contact() {
  return (
    <div className="contact">
      <div className="contact__hole hole"><Photo name="breeds/homer" alt="A racing homer, the pigeon that used to carry letters" first sizes="(min-width: 900px) 40vw, 100vw" /></div>
      <div className="contact__text">
        <h1>By pigeon, or by form</h1>
        <p>Khop has no counter, no phone and no street. It is a concept by Shanjidul Hasan Rohan, a developer in Dhaka. If you want a shop like this one, or found a mistake in it, write to him.</p>
        <p className="contact__ways">
          <a className="button" href={PORTFOLIO_CONTACT} target="_blank" rel="noopener">Write to Rohan</a>
          <a className="button button--quiet" href={PORTFOLIO} target="_blank" rel="noopener">His other work</a>
        </p>
        <dl className="answers">
          {QUESTIONS.map(({ q, a }) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}
        </dl>
        <p>More about the shop, its sources and photos: <Link to="/about">About Khop</Link>.</p>
      </div>
    </div>
  )
}
