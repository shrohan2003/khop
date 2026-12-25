import { Icon } from './Icon'

interface Props {
  value: number
  max: number
  onChange: (value: number) => void
  /** What is counted, for screen readers: "Clay nest bowl" */
  label: string
  min?: number
}

export function Quantity({ value, max, onChange, label, min = 1 }: Props) {
  return (
    <div className="quantity" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="One less"><Icon name="minus" size={18} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more"><Icon name="plus" size={18} /></button>
    </div>
  )
}
