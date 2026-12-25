import type { CSSProperties } from 'react'

/**
 * A small pigeonhole from the picture sheet public/photos/planner/holes: five holes in a row, three rows.
 * 0 and 1 a bird on the nest, 2 and 3 a bowl with two eggs, 4 to 11 and 13 standing birds, 12 a King asleep on the nest, 14 empty.
 */
export function SmallHole({ tile }: { tile: number }) {
  return <span className="smallhole" style={{ '--x': tile % 5, '--y': Math.floor(tile / 5) } as CSSProperties} />
}
