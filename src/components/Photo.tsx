import { asset } from '../lib/asset'

interface Props {
  /** Folder and name in public/photos, without mode and width: "goods/trough" */
  name: string
  alt: string
  sizes: string
  wide?: boolean
  widths?: readonly [small: number, large: number]
  height?: number
  /** The main picture of a page is loaded first. */
  first?: boolean
}

/**
 * Every picture exists twice: under the bulb at night and in the morning sun. CSS shows one of them, and "lazy" keeps the
 * browser from loading the hidden one. The main picture need not wait for the styles: see "data-first" in index.html.
 */
export function Photo({ name, alt, sizes, wide = false, widths = wide ? [600, 1160] : [440, 880], height = wide ? 580 : widths[1], first = false }: Props) {
  const image = (mode: 'night' | 'day') => {
    const file = (width: number) => asset(`/photos/${name}-${mode}-${width}.avif`)
    return (
      <img
        className={`photo photo--${mode}`}
        src={file(widths[0])}
        srcSet={widths.map((w) => `${file(w)} ${w}w`).join(', ')}
        sizes={sizes}
        width={widths[1]}
        height={height}
        alt={alt}
        loading="lazy"
        data-first={first ? mode : undefined}
        fetchPriority={first ? 'high' : undefined}
        decoding={first ? 'sync' : 'async'}
      />
    )
  }
  return (
    <>
      {image('night')}
      {image('day')}
    </>
  )
}
