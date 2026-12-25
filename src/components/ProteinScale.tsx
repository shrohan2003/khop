import type { CSSProperties } from 'react'
import type { Need } from '../data/grains'
import type { Verdict } from '../lib/mixer'

const LOW = 8
const HIGH = 24
const at = (protein: number) => Math.min(100, Math.max(0, ((protein - LOW) / (HIGH - LOW)) * 100))

/** A ruler from 8 to 24% protein. The painted part is right for what the birds do now. */
export function ProteinScale({ protein, need, verdict }: { protein: number; need: Need; verdict: Verdict }) {
  const [from, to] = need.protein
  const place = { '--from': `${at(from)}%`, '--to': `${at(to)}%`, '--now': `${at(protein)}%` } as CSSProperties
  return (
    <div className={`scale scale--${verdict}`} style={place} aria-hidden="true">
      <span className="scale__good"><span>{from} to {to}%</span></span>
      {[8, 12, 16, 20, 24].map((mark) => <i key={mark} style={{ left: `${at(mark)}%` }}>{mark}</i>)}
      <span className="scale__now" />
    </div>
  )
}
