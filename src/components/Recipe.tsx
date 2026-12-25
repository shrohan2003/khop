import type { CSSProperties } from 'react'
import { grain, type Mix } from '../data/grains'
import { grainPicture } from '../lib/grainPicture'
import { mixParts } from '../lib/mixer'

/** The shares of a mix as bars of real grain. The largest share fills the line. */
export function Recipe({ mix }: { mix: Mix }) {
  const parts = mixParts(mix).sort((a, b) => b[1] - a[1])
  return (
    <ul className="recipe">
      {parts.map(([id, percent]) => (
        <li key={id} style={{ '--share': percent / parts[0]![1], ...grainPicture(id) } as CSSProperties}>
          <span className="recipe__grain" />
          <span><b>{percent}%</b> {grain(id).name}</span>
        </li>
      ))}
    </ul>
  )
}
