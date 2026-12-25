import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import { PORTFOLIO, TOOLS } from '../data/site'
import { bagStore, countItems, wishStore } from '../lib/bag'
import { repeatEarly } from '../lib/early'
import { pageMeta } from '../meta'
import { Dialog } from './Dialog'
import { Icon } from './Icon'
import { ModeButton } from './ModeButton'
import { RingStamp } from './RingStamp'
import { SmallHole } from './SmallHole'

const MORE = [
  { to: '/wishlist', name: 'Wishlist' },
  { to: '/about', name: 'About this shop' },
  { to: '/contact', name: 'Contact' },
]

/** `over`: on the home page the header lies on the sky of the picture and scrolls away with it. */
function Header({ over }: { over: boolean }) {
  const [open, setOpen] = useState(false)
  const count = countItems(bagStore.use())
  const wishes = wishStore.use().length
  const close = () => setOpen(false)
  return (
    <header className={over ? 'header header--over' : 'header'}>
      <Link to="/" className="logo">
        <span className="logo__plate">Khop</span>
        <span className="logo__bangla" lang="bn">খোপ</span>
        <span className="hidden">home</span>
      </Link>
      <nav className="nav" aria-label="Main">
        <NavLink to="/shop">Shop</NavLink>
        {TOOLS.map(({ to, name }) => <NavLink key={to} to={to} className="nav__tool">{name}</NavLink>)}
      </nav>
      <ModeButton />
      <Link to="/wishlist" className="header__wish" aria-label={`Wishlist, ${wishes} ${wishes === 1 ? 'thing' : 'things'}`}>
        <Icon name="heart" filled={wishes > 0} />
      </Link>
      <Link to="/bag" className="bagring" aria-label={`Bag, ${count} ${count === 1 ? 'thing' : 'things'}`}>
        <RingStamp text={String(count)} colour={count ? 'coral' : 'silver'} />
      </Link>
      <button type="button" className="header__menu" aria-label="Menu" aria-haspopup="dialog" onClick={() => setOpen(true)}><Icon name="menu" size={24} /></button>
      <Dialog open={open} onClose={close} title="Menu" className="dialog--menu">
        <nav aria-label="All pages" className="menu">
          <Link to="/shop" onClick={close}>Shop <span lang="bn">দোকান</span></Link>
          {TOOLS.map(({ to, name, bangla }) => <Link key={to} to={to} onClick={close}>{name} <span lang="bn">{bangla}</span></Link>)}
          <div className="menu__more">
            {MORE.map(({ to, name }) => <Link key={to} to={to} onClick={close}>{name}</Link>)}
          </div>
          <div className="menu__birds">{[12, 5, 8, 1].map((tile) => <SmallHole key={tile} tile={tile} />)}</div>
        </nav>
      </Dialog>
    </header>
  )
}

/** Light and shade for every ring on the page, and the sheen of a pigeon's neck. */
function RingPaint() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="paint">
      <linearGradient id="ring-shade">
        <stop offset="0" stopColor="#04080c" stopOpacity="0.62" />
        <stop offset="0.2" stopColor="#04080c" stopOpacity="0.12" />
        <stop offset="0.34" stopColor="#fff" stopOpacity="0.34" />
        <stop offset="0.48" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.8" stopColor="#04080c" stopOpacity="0.14" />
        <stop offset="1" stopColor="#04080c" stopOpacity="0.66" />
      </linearGradient>
      <linearGradient id="ring-neck">
        <stop offset="0" stopColor="#1d6b52" />
        <stop offset="0.36" stopColor="#2f8f6c" />
        <stop offset="0.62" stopColor="#75569b" />
        <stop offset="1" stopColor="#4b3277" />
      </linearGradient>
    </svg>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <p className="footer__birds">We sell no birds. We do not post living things in boxes.</p>
      <nav aria-label="Footer">
        <Link to="/shop">Shop</Link>
        {MORE.map(({ to, name }) => <Link key={to} to={to}>{name}</Link>)}
      </nav>
      <p className="footer__maker"><a href={PORTFOLIO} target="_blank" rel="noopener">Demo store, designed and built by Shanjidul Hasan Rohan</a></p>
    </footer>
  )
}

export function Layout() {
  const { pathname, hash } = useLocation()
  const navigation = useNavigationType()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  useEffect(() => {
    document.title = pageMeta(pathname).title
    if (first.current) {
      first.current = false
      return
    }
    // Back and forward keep the browser's own scroll position.
    if (navigation !== 'POP' && !hash) window.scrollTo(0, 0)
    // Only a new page moves the focus. A filter changes the address too, but must leave the visitor where they are.
    if (!hash) main.current?.focus({ preventScroll: true })
  }, [pathname])

  // The pages have read their choices from the address, and the bag its number.
  useLayoutEffect(() => document.documentElement.classList.remove('has-choices', 'has-bag'), [])
  useEffect(() => { void repeatEarly() }, [])

  // Links to a part of a page, for example the tools on the home page.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [pathname, hash])

  return (
    <>
      <RingPaint />
      <a className="skip" href="#main">Skip to content</a>
      <Header over={pathname === '/'} />
      <main id="main" ref={main} tabIndex={-1}><Outlet /></main>
      <Footer />
    </>
  )
}
