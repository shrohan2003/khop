import { toggleWish, wishStore } from '../lib/bag'
import { Icon } from './Icon'

export function WishButton({ slug, name, label = false }: { slug: string; name: string; label?: boolean }) {
  const on = wishStore.use().includes(slug)
  return (
    <button type="button" className={`wish ${on ? 'is-on' : ''}`} aria-pressed={on} aria-label={label ? undefined : `Remember ${name}`} onClick={() => toggleWish(slug)}>
      <Icon name="heart" filled={on} />
      {label && <span>{on ? 'On your wishlist' : 'Add to wishlist'}</span>}
    </button>
  )
}
