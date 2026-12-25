import type { RingColour } from '../data/products'

interface Props {
  text: string
  colour: RingColour
  className?: string
}

/** A leg ring seen a little from above, with a number stamped on it. The small sign of the shop. */
export function RingStamp({ text, colour, className = '' }: Props) {
  return (
    <span className={`stamp stamp--${colour} ${className}`}>
      <svg viewBox="0 0 84 32" aria-hidden="true" preserveAspectRatio="none">
        <path className="stamp__inside" d="M1 7c0-3.3 18.4-6 41-6s41 2.7 41 6-18.4 6-41 6S1 10.3 1 7z" />
        <path className="stamp__band" d="M1 7c0 3.3 18.4 6 41 6s41-2.7 41-6v18c0 3.3-18.4 6-41 6S1 28.3 1 25z" />
        <path className="stamp__shade" d="M1 7c0 3.3 18.4 6 41 6s41-2.7 41-6v18c0 3.3-18.4 6-41 6S1 28.3 1 25z" />
        <path className="stamp__edge" d="M1 7c0 3.3 18.4 6 41 6s41-2.7 41-6" />
      </svg>
      <span className="stamp__text">{text}</span>
    </span>
  )
}
